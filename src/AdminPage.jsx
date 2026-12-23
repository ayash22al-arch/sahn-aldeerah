
import { useCallback, useEffect, useMemo, useState } from "react";
import { upload } from "@imagekit/javascript";
import { supabase } from "./lib/supabase";
import "./AdminPage.css";

const EMPTY_CATEGORY = {
  name: "",
  slug: "",
  subtitle: "",
  product_type: "juice",
  sort_order: 1,
  is_active: true,
};

const EMPTY_PRODUCT = {
  name: "",
  description: "",
  category_id: "",
  product_type: "juice",
  price: "",
  price_on_request: false,
  image_url: "",
  sort_order: 1,
  is_active: true,
  sizes: [{ size_name: "صغير", price: "", sort_order: 1, is_active: true }],
};

const NAV_ITEMS = [
  { id: "overview", label: "الرئيسية" },
  { id: "categories", label: "إدارة الأقسام" },
  { id: "products", label: "إدارة المنتجات" },
];

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FFa-z0-9-]/g, "");
}

function formatPrice(value) {
  if (value === null || value === undefined || value === "") {
    return "حسب الطلب";
  }

  return `${Number(value).toLocaleString("en-US")} ر.ي`;
}

function ErrorMessage({ children }) {
  if (!children) return null;
  return <div className="admin-alert admin-alert-error">{children}</div>;
}

function SuccessMessage({ children }) {
  if (!children) return null;
  return <div className="admin-alert admin-alert-success">{children}</div>;
}

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [activePage, setActivePage] = useState("overview");
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");

  const [categoryModal, setCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);
  const [savingCategory, setSavingCategory] = useState(false);

  const [productModal, setProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [savingProduct, setSavingProduct] = useState(false);
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [localImagePreview, setLocalImagePreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imageUploadError, setImageUploadError] = useState("");
  const [imageUploadSuccess, setImageUploadSuccess] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [productTypeFilter, setProductTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isAdmin = session?.user?.app_metadata?.role === "admin";

  const loadDashboard = useCallback(async () => {
    if (!session?.user) return;

    setLoadingData(true);
    setPageError("");

    try {
      const [categoryResult, productResult, sizeResult] = await Promise.all([
        supabase
          .from("categories")
          .select("*")
          .order("sort_order", { ascending: true }),

        supabase
          .from("products")
          .select("*")
          .order("sort_order", { ascending: true }),

        supabase
          .from("product_sizes")
          .select("*")
          .order("sort_order", { ascending: true }),
      ]);

      if (categoryResult.error) throw categoryResult.error;
      if (productResult.error) throw productResult.error;
      if (sizeResult.error) throw sizeResult.error;

      const sizesByProduct = {};

      (sizeResult.data || []).forEach((size) => {
        if (!sizesByProduct[size.product_id]) {
          sizesByProduct[size.product_id] = [];
        }

        sizesByProduct[size.product_id].push(size);
      });

      const preparedProducts = (productResult.data || []).map((product) => ({
        ...product,
        sizes: sizesByProduct[product.id] || [],
      }));

      setCategories(categoryResult.data || []);
      setProducts(preparedProducts);
    } catch (error) {
      setPageError(error.message || "تعذر تحميل بيانات لوحة الإدارة.");
    } finally {
      setLoadingData(false);
    }
  }, [session]);

  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        setAuthError(error.message);
      }

      setSession(data?.session || null);
      setCheckingAuth(false);
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthError("");
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session && !isAdmin) {
      setAuthError("هذا الحساب لا يمتلك صلاحية إدارة الموقع.");
      supabase.auth.signOut();
    }
  }, [session, isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadDashboard();
    }
  }, [isAdmin, loadDashboard]);

  const statistics = useMemo(() => {
    const activeCategories = categories.filter(
      (item) => item.is_active
    ).length;

    const activeProducts = products.filter(
      (item) => item.is_active
    ).length;

    const juices = products.filter(
      (item) => item.product_type === "juice"
    ).length;

    const foods = products.filter(
      (item) => item.product_type === "food"
    ).length;

    const bottles = products.filter(
      (item) => item.product_type === "bottle"
    ).length;

    return {
      categories: categories.length,
      activeCategories,
      products: products.length,
      activeProducts,
      juices,
      foods,
      bottles,
    };
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const search = productSearch.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !search ||
        product.name?.toLowerCase().includes(search) ||
        product.description?.toLowerCase().includes(search);

      const matchesType =
        productTypeFilter === "all" ||
        product.product_type === productTypeFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        product.category_id === categoryFilter;

      return matchesSearch && matchesType && matchesCategory;
    });
  }, [products, productSearch, productTypeFilter, categoryFilter]);

  const closeNotice = () => {
    setNotice("");
    setPageError("");
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginLoading(true);
    setAuthError("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (error) throw error;

      if (data.user?.app_metadata?.role !== "admin") {
        await supabase.auth.signOut();
        throw new Error("الحساب لا يمتلك صلاحية المدير.");
      }

      setSession(data.session);
      setLoginPassword("");
    } catch (error) {
      setAuthError(error.message || "تعذر تسجيل الدخول.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setActivePage("overview");
  };

  const openNewCategory = () => {
    setEditingCategory(null);

    setCategoryForm({
      ...EMPTY_CATEGORY,
      sort_order: categories.length + 1,
    });

    setCategoryModal(true);
  };

  const openEditCategory = (category) => {
    setEditingCategory(category);

    setCategoryForm({
      name: category.name || "",
      slug: category.slug || "",
      subtitle: category.subtitle || "",
      product_type: category.product_type || "juice",
      sort_order: category.sort_order ?? 1,
      is_active: category.is_active ?? true,
    });

    setCategoryModal(true);
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    setSavingCategory(true);
    setPageError("");
    setNotice("");

    const payload = {
      name: categoryForm.name.trim(),
      slug: categoryForm.slug.trim() || slugify(categoryForm.name),
      subtitle: categoryForm.subtitle.trim() || null,
      product_type: categoryForm.product_type,
      sort_order: Number(categoryForm.sort_order) || 1,
      is_active: categoryForm.is_active,
      updated_at: new Date().toISOString(),
    };

    try {
      if (!payload.name || !payload.slug) {
        throw new Error("يرجى إدخال اسم القسم.");
      }

      if (!["juice", "food"].includes(payload.product_type)) {
        throw new Error("نوع القسم غير صحيح.");
      }

      const query = editingCategory
        ? supabase
            .from("categories")
            .update(payload)
            .eq("id", editingCategory.id)
        : supabase.from("categories").insert(payload);

      const { error } = await query;

      if (error) throw error;

      setCategoryModal(false);

      setNotice(
        editingCategory
          ? "تم تحديث القسم بنجاح."
          : "تمت إضافة القسم بنجاح."
      );

      await loadDashboard();
    } catch (error) {
      setPageError(error.message || "تعذر حفظ القسم.");
    } finally {
      setSavingCategory(false);
    }
  };

  const toggleCategory = async (category) => {
    setPageError("");
    setNotice("");

    const { error } = await supabase
      .from("categories")
      .update({
        is_active: !category.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", category.id);

    if (error) {
      setPageError(error.message);
      return;
    }

    setNotice(category.is_active ? "تم إخفاء القسم." : "تم إظهار القسم.");

    await loadDashboard();
  };

  const deleteCategory = async (category) => {
    const hasProducts = products.some(
      (product) => product.category_id === category.id
    );

    if (hasProducts) {
      setPageError(
        "لا يمكن حذف هذا القسم لأنه يحتوي على منتجات. انقل المنتجات إلى قسم آخر أولاً."
      );
      return;
    }

    if (!window.confirm(`هل تريد حذف قسم «${category.name}»؟`)) {
      return;
    }

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", category.id);

    if (error) {
      setPageError(error.message);
      return;
    }

    setNotice("تم حذف القسم.");

    await loadDashboard();
  };

  const moveCategory = async (category, direction) => {
    const sorted = [...categories].sort(
      (a, b) => Number(a.sort_order) - Number(b.sort_order)
    );

    const index = sorted.findIndex(
      (item) => item.id === category.id
    );

    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= sorted.length) {
      return;
    }

    const current = sorted[index];
    const target = sorted[targetIndex];

    const firstUpdate = await supabase
      .from("categories")
      .update({ sort_order: target.sort_order })
      .eq("id", current.id);

    if (firstUpdate.error) {
      setPageError(firstUpdate.error.message);
      return;
    }

    const secondUpdate = await supabase
      .from("categories")
      .update({ sort_order: current.sort_order })
      .eq("id", target.id);

    if (secondUpdate.error) {
      setPageError(secondUpdate.error.message);
      return;
    }

    await loadDashboard();
  };

  const openNewProduct = () => {
    if (localImagePreview) {
      URL.revokeObjectURL(localImagePreview);
    }
    setSelectedImageFile(null);
    setLocalImagePreview("");
    setImageUploadError("");
    setImageUploadSuccess(false);
    setUploadProgress(0);

    const firstCategory = categories.find(
      (category) => category.is_active
    );

    setEditingProduct(null);

    setProductForm({
      ...EMPTY_PRODUCT,
      category_id: firstCategory?.id || "",
      sort_order: products.length + 1,
      sizes: [
        {
          size_name: "صغير",
          price: "",
          sort_order: 1,
          is_active: true,
        },
      ],
    });

    setProductModal(true);
  };

  const openEditProduct = (product) => {
    if (localImagePreview) {
      URL.revokeObjectURL(localImagePreview);
    }
    setSelectedImageFile(null);
    setLocalImagePreview("");
    setImageUploadError("");
    setImageUploadSuccess(false);
    setUploadProgress(0);
    setEditingProduct(product);

    setProductForm({
      name: product.name || "",
      description: product.description || "",
      category_id: product.category_id || "",
      product_type: product.product_type || "juice",
      price: product.price ?? "",
      price_on_request: product.price_on_request ?? false,
      image_url: product.image_url || "",
      sort_order: product.sort_order ?? 1,
      is_active: product.is_active ?? true,

      sizes:
        product.sizes?.length > 0
          ? product.sizes.map((size, index) => ({
              id: size.id,
              size_name: size.size_name || "",
              price: size.price ?? "",
              sort_order: size.sort_order ?? index + 1,
              is_active: size.is_active ?? true,
            }))
          : [
              {
                size_name: "صغير",
                price: "",
                sort_order: 1,
                is_active: true,
              },
            ],
    });

    setProductModal(true);
  };

  const updateSize = (index, field, value) => {
    setProductForm((current) => ({
      ...current,
      sizes: current.sizes.map((size, sizeIndex) =>
        sizeIndex === index
          ? { ...size, [field]: value }
          : size
      ),
    }));
  };

  const addSize = () => {
    setProductForm((current) => ({
      ...current,
      sizes: [
        ...current.sizes,
        {
          size_name: "",
          price: "",
          sort_order: current.sizes.length + 1,
          is_active: true,
        },
      ],
    }));
  };

  const removeSize = (index) => {
    setProductForm((current) => ({
      ...current,
      sizes: current.sizes.filter(
        (_, sizeIndex) => sizeIndex !== index
      ),
    }));
  };

  const handleImageSelection = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    setImageUploadError("");
    setImageUploadSuccess(false);
    setUploadProgress(0);

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setImageUploadError("الصيغ المسموحة هي JPG وPNG وWebP فقط.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setImageUploadError("حجم الصورة يتجاوز 8 ميجابايت.");
      return;
    }

    if (localImagePreview) {
      URL.revokeObjectURL(localImagePreview);
    }

    setSelectedImageFile(file);
    setLocalImagePreview(URL.createObjectURL(file));

    // يبدأ الرفع تلقائيًا بمجرد اختيار الصورة.
    void handleImageUpload(file);
  };

  const handleImageUpload = async (fileToUpload = selectedImageFile) => {
    if (!fileToUpload || uploadingImage) return;

    setUploadingImage(true);
    setImageUploadError("");
    setUploadProgress(0);

    try {
      let imageFile = fileToUpload;

      // تحويل الصور إلى WebP قبل رفعها.
      if (fileToUpload.type !== "image/webp") {
        const bitmap = await createImageBitmap(fileToUpload);
        const canvas = document.createElement("canvas");

        canvas.width = bitmap.width;
        canvas.height = bitmap.height;

        const context = canvas.getContext("2d");

        if (!context) {
          bitmap.close();
          throw new Error("تعذر معالجة الصورة.");
        }

        context.drawImage(bitmap, 0, 0);
        bitmap.close();

        const webpBlob = await new Promise((resolve) => {
          canvas.toBlob(resolve, "image/webp", 0.82);
        });

        if (!webpBlob) {
          throw new Error("تعذر تحويل الصورة إلى WebP.");
        }

        imageFile = new File(
          [webpBlob],
          `sahn-aldeerah-${Date.now()}.webp`,
          {
            type: "image/webp",
            lastModified: Date.now(),
          }
        );
      }

      // طلب بيانات المصادقة المؤقتة من Supabase.
      const { data: authData, error: authError } =
        await supabase.functions.invoke("swift-worker", {
          method: "GET",
        });

      if (authError) throw authError;

      if (
        !authData?.token ||
        !authData?.signature ||
        !authData?.expire ||
        !authData?.publicKey
      ) {
        throw new Error("تعذر الحصول على بيانات مصادقة ImageKit.");
      }

      // تحديد مجلد التخزين حسب نوع المنتج.
      const folder =
        productForm.product_type === "food"
          ? "/Sahn-Al-Deerah/Food"
          : "/Sahn-Al-Deerah/Juices";

      const response = await upload({
        file: imageFile,
        fileName: `sahn-aldeerah-${Date.now()}.webp`,
        token: authData.token,
        signature: authData.signature,
        expire: authData.expire,
        publicKey: authData.publicKey,
        folder,
        useUniqueFileName: true,
        onProgress: (event) => {
          if (event.total > 0) {
            setUploadProgress(
              Math.round((event.loaded / event.total) * 100)
            );
          }
        },
      });

      if (!response?.url) {
        throw new Error("لم يرجع ImageKit رابط الصورة.");
      }

      // لا يتم اعتماد الرابط إلا بعد نجاح الرفع.
      setProductForm((current) => ({
        ...current,
        image_url: response.url,
      }));

      if (localImagePreview) {
        URL.revokeObjectURL(localImagePreview);
      }

      setLocalImagePreview("");
      setSelectedImageFile(null);
      setUploadProgress(100);
      setImageUploadSuccess(true);
    } catch (error) {
      console.error("Image upload error:", error);
      setImageUploadError(
        error.message || "تعذر رفع الصورة، حاول مرة أخرى."
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setSavingProduct(true);
    setPageError("");
    setNotice("");

    try {
      const selectedCategory = categories.find(
        (category) => category.id === productForm.category_id
      );

      if (!productForm.name.trim()) {
        throw new Error("يرجى إدخال اسم المنتج.");
      }

      if (!selectedCategory) {
        throw new Error("يرجى اختيار القسم.");
      }

      // التحقق من توافق نوع المنتج مع نوع القسم.
      // العصائر والزجاجات تتبع أقسام العصائر.
      // المأكولات تتبع أقسام المأكولات.
      const requiredCategoryType =
        productForm.product_type === "food" ? "food" : "juice";

      if (selectedCategory.product_type !== requiredCategoryType) {
        throw new Error(
          productForm.product_type === "food"
            ? "لا يمكن إضافة مأكولات داخل قسم العصائر. اختر قسم مأكولات."
            : "لا يمكن إضافة عصير أو زجاجة داخل قسم المأكولات. اختر قسم عصائر."
        );
      }

      if (!["juice", "food", "bottle"].includes(productForm.product_type)) {
        throw new Error("نوع المنتج غير صحيح.");
      }

      let price = null;
      let priceOnRequest = false;

      if (productForm.product_type === "food") {
        if (
          productForm.price === "" ||
          !Number.isFinite(Number(productForm.price)) ||
          Number(productForm.price) < 0
        ) {
          throw new Error("يرجى إدخال سعر صحيح للوجبة.");
        }

        price = Number(productForm.price);
      } else if (productForm.product_type === "juice") {
        if (!productForm.sizes.length) {
          throw new Error("أضف حجمًا واحدًا على الأقل للعصير.");
        }

        const invalidSize = productForm.sizes.some(
          (size) =>
            !size.size_name.trim() ||
            size.price === "" ||
            !Number.isFinite(Number(size.price)) ||
            Number(size.price) < 0
        );

        if (invalidSize) {
          throw new Error("أكمل اسم وسعر كل حجم بقيم صحيحة.");
        }

        price = Number(productForm.sizes[0].price);
      } else {
        price = null;
        priceOnRequest = true;
      }

      const payload = {
        name: productForm.name.trim(),
        description: productForm.description.trim() || null,
        category_id: productForm.category_id,
        product_type: productForm.product_type,
        price,
        price_on_request: priceOnRequest,
        image_url: productForm.image_url.trim() || null,
        sort_order: Number(productForm.sort_order) || 1,
        is_active: productForm.is_active,
        updated_at: new Date().toISOString(),
      };

      let productId = editingProduct?.id;

      if (editingProduct) {
        const { error } = await supabase
          .from("products")
          .update(payload)
          .eq("id", editingProduct.id);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("products")
          .insert(payload)
          .select("id")
          .single();

        if (error) throw error;

        productId = data.id;
      }

      // حفظ أحجام العصائر.
      if (productForm.product_type === "juice") {
        const { error: deleteSizesError } = await supabase
          .from("product_sizes")
          .delete()
          .eq("product_id", productId);

        if (deleteSizesError) throw deleteSizesError;

        const sizesPayload = productForm.sizes.map((size, index) => ({
          product_id: productId,
          size_name: size.size_name.trim(),
          price: Number(size.price),
          sort_order: index + 1,
          is_active: size.is_active ?? true,
        }));

        const { error: insertSizesError } = await supabase
          .from("product_sizes")
          .insert(sizesPayload);

        if (insertSizesError) throw insertSizesError;
      } else {
        // حذف الأحجام السابقة عند تحويل المنتج إلى مأكولات أو زجاجة.
        const { error: deleteSizesError } = await supabase
          .from("product_sizes")
          .delete()
          .eq("product_id", productId);

        if (deleteSizesError) throw deleteSizesError;
      }

      setProductModal(false);

      setNotice(
        editingProduct
          ? "تم تحديث المنتج بنجاح."
          : "تمت إضافة المنتج بنجاح."
      );

      await loadDashboard();
    } catch (error) {
      setPageError(error.message || "تعذر حفظ المنتج.");
    } finally {
      setSavingProduct(false);
    }
  };

  const toggleProduct = async (product) => {
    const { error } = await supabase
      .from("products")
      .update({
        is_active: !product.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", product.id);

    if (error) {
      setPageError(error.message);
      return;
    }

    setNotice(product.is_active ? "تم إخفاء المنتج." : "تم إظهار المنتج.");

    await loadDashboard();
  };

  const deleteProduct = async (product) => {
    if (!window.confirm(`هل تريد حذف المنتج «${product.name}»؟`)) {
      return;
    }

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) {
      setPageError(error.message);
      return;
    }

    setNotice("تم حذف المنتج.");

    await loadDashboard();
  };

  const getCategoryName = (categoryId) =>
    categories.find((category) => category.id === categoryId)?.name ||
    "بدون قسم";

  if (checkingAuth) {
    return (
      <main className="admin-loading-screen" dir="rtl">
        <div className="admin-loading-mark">صحن الديرة</div>
        <p>جارٍ التحقق من بيانات الدخول...</p>
      </main>
    );
  }

  if (!session || !isAdmin) {
    return (
      <main className="admin-login-page" dir="rtl">
        <section className="admin-login-card">
          <div className="admin-login-brand">
            <div className="admin-brand-name">صحن الديرة</div>
            <span>نظام إدارة الموقع</span>
          </div>

          <div className="admin-login-heading">
            <h1>تسجيل دخول المدير</h1>
            <p>أدخل بيانات حساب الإدارة للوصول إلى لوحة التحكم.</p>
          </div>

          <ErrorMessage>{authError}</ErrorMessage>

          <form onSubmit={handleLogin} className="admin-login-form">
            <label htmlFor="admin-email">البريد الإلكتروني</label>

            <input
              id="admin-email"
              type="email"
              value={loginEmail}
              onChange={(event) => setLoginEmail(event.target.value)}
              placeholder="البريد الإلكتروني"
              autoComplete="username"
              required
            />

            <label htmlFor="admin-password">كلمة المرور</label>

            <input
              id="admin-password"
              type="password"
              value={loginPassword}
              onChange={(event) => setLoginPassword(event.target.value)}
              placeholder="كلمة المرور"
              autoComplete="current-password"
              required
            />

            <button
              className="admin-button admin-button-primary admin-login-submit"
              type="submit"
              disabled={loginLoading}
            >
              {loginLoading ? "جارٍ تسجيل الدخول..." : "دخول لوحة الإدارة"}
            </button>
          </form>

          <div className="admin-login-footer">
            صحن الديرة — إدارة المحتوى والمنتجات
          </div>
        </section>
      </main>
    );
  }

  return (
    <div className="admin-layout" dir="rtl">
      {mobileNavOpen && (
        <button
          className="admin-mobile-overlay"
          aria-label="إغلاق القائمة"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${mobileNavOpen ? "is-open" : ""}`}>
        <div className="admin-sidebar-brand">
          <div className="admin-brand-name">صحن الديرة</div>
          <span>نظام إدارة الموقع</span>
        </div>

        <div className="admin-sidebar-caption">القائمة الرئيسية</div>

        <nav className="admin-navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`admin-nav-link ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => {
                setActivePage(item.id);
                setMobileNavOpen(false);
                closeNotice();
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-user-card">
            <span className="admin-user-label">الحساب الحالي</span>
            <strong>{session.user.email}</strong>
            <span className="admin-role-label">مدير النظام</span>
          </div>

          <button className="admin-logout-button" onClick={handleLogout}>
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-menu-toggle"
            onClick={() => setMobileNavOpen(true)}
            aria-label="فتح القائمة"
          >
            القائمة
          </button>

          <div className="admin-topbar-title">
            <span>لوحة التحكم</span>
            <strong>
              {NAV_ITEMS.find((item) => item.id === activePage)?.label}
            </strong>
          </div>

          <button
            className="admin-refresh-button"
            onClick={loadDashboard}
            disabled={loadingData}
          >
            {loadingData ? "جارٍ التحديث..." : "تحديث البيانات"}
          </button>
        </header>

        <div className="admin-content">
          <div className="admin-welcome-row">
            <div>
              <p className="admin-eyebrow">إدارة صحن الديرة</p>

              <h1>
                {activePage === "overview" &&
                  "مرحباً بك في إدارة صحن الديرة"}

                {activePage === "categories" && "إدارة أقسام القائمة"}

                {activePage === "products" && "إدارة المنتجات"}
              </h1>

              <p className="admin-page-description">
                {activePage === "overview" &&
                  "تابع محتوى الموقع وأدر الأقسام والمنتجات من مكان واحد."}

                {activePage === "categories" &&
                  "أضف الأقسام وعدّل بياناتها وتحكم في ظهورها وترتيبها."}

                {activePage === "products" &&
                  "أدر المنتجات والأسعار والأحجام وحالة ظهورها في الموقع."}
              </p>
            </div>
          </div>

          <ErrorMessage>{pageError}</ErrorMessage>
          <SuccessMessage>{notice}</SuccessMessage>

          {loadingData && (
            <div className="admin-inline-loading">
              جارٍ تحميل البيانات...
            </div>
          )}

          {activePage === "overview" && (
            <>
              <section className="admin-stats-grid">
                <article className="admin-stat-card">
                  <span>إجمالي الأقسام</span>
                  <strong>{statistics.categories}</strong>
                  <small>{statistics.activeCategories} أقسام ظاهرة</small>
                </article>

                <article className="admin-stat-card">
                  <span>إجمالي المنتجات</span>
                  <strong>{statistics.products}</strong>
                  <small>{statistics.activeProducts} منتجات ظاهرة</small>
                </article>

                <article className="admin-stat-card">
                  <span>العصائر</span>
                  <strong>{statistics.juices}</strong>
                  <small>منتجات العصائر</small>
                </article>

                <article className="admin-stat-card">
                  <span>المأكولات</span>
                  <strong>{statistics.foods}</strong>
                  <small>منتجات المأكولات</small>
                </article>
              </section>

              <section className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h2>إدارة محتوى الموقع</h2>
                    <p>انتقل مباشرة إلى القسم الذي تريد إدارته.</p>
                  </div>
                </div>

                <div className="admin-shortcuts">
                  <button
                    className="admin-shortcut-card"
                    onClick={() => setActivePage("categories")}
                  >
                    <strong>الأقسام</strong>
                    <span>إضافة الأقسام وتعديلها وترتيبها</span>
                    <b>فتح إدارة الأقسام</b>
                  </button>

                  <button
                    className="admin-shortcut-card"
                    onClick={() => setActivePage("products")}
                  >
                    <strong>المنتجات</strong>
                    <span>إضافة المنتجات والأسعار والأحجام</span>
                    <b>فتح إدارة المنتجات</b>
                  </button>
                </div>
              </section>

              <section className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h2>الأقسام المسجلة</h2>
                    <p>ملخص الأقسام الموجودة في قاعدة البيانات.</p>
                  </div>

                  <button
                    className="admin-button admin-button-primary"
                    onClick={() => setActivePage("categories")}
                  >
                    إدارة الأقسام
                  </button>
                </div>

                <div className="admin-category-overview">
                  {categories.slice(0, 6).map((category) => (
                    <div
                      className="admin-category-overview-item"
                      key={category.id}
                    >
                      <div>
                        <strong>{category.name}</strong>
                        <span>
                          {category.product_type === "juice"
                            ? "قسم عصائر"
                            : "قسم مأكولات"}
                        </span>
                      </div>

                      <span
                        className={`admin-status ${
                          category.is_active
                            ? "status-active"
                            : "status-hidden"
                        }`}
                      >
                        {category.is_active ? "ظاهر" : "مخفي"}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activePage === "categories" && (
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>الأقسام</h2>
                  <p>عدد الأقسام: {categories.length}</p>
                </div>

                <button
                  className="admin-button admin-button-primary"
                  onClick={openNewCategory}
                >
                  إضافة قسم جديد
                </button>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>اسم القسم</th>
                      <th>النوع</th>
                      <th>الترتيب</th>
                      <th>الحالة</th>
                      <th>الإجراءات</th>
                    </tr>
                  </thead>

                  <tbody>
                    {categories.map((category) => (
                      <tr key={category.id}>
                        <td>
                          <div className="admin-table-primary">
                            <strong>{category.name}</strong>
                            <span>{category.slug}</span>
                          </div>
                        </td>

                        <td>
                          {category.product_type === "juice"
                            ? "عصائر"
                            : "مأكولات"}
                        </td>

                        <td>{category.sort_order}</td>

                        <td>
                          <span
                            className={`admin-status ${
                              category.is_active
                                ? "status-active"
                                : "status-hidden"
                            }`}
                          >
                            {category.is_active ? "ظاهر" : "مخفي"}
                          </span>
                        </td>

                        <td>
                          <div className="admin-actions">
                            <button
                              className="admin-action-button"
                              onClick={() => openEditCategory(category)}
                            >
                              تعديل
                            </button>

                            <button
                              className="admin-action-button"
                              onClick={() => toggleCategory(category)}
                            >
                              {category.is_active ? "إخفاء" : "إظهار"}
                            </button>

                            <button
                              className="admin-action-button"
                              onClick={() => moveCategory(category, -1)}
                              aria-label="تحريك للأعلى"
                            >
                              للأعلى
                            </button>

                            <button
                              className="admin-action-button"
                              onClick={() => moveCategory(category, 1)}
                              aria-label="تحريك للأسفل"
                            >
                              للأسفل
                            </button>

                            <button
                              className="admin-action-button danger"
                              onClick={() => deleteCategory(category)}
                            >
                              حذف
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {categories.length === 0 && (
                      <tr>
                        <td colSpan="5" className="admin-empty-cell">
                          لا توجد أقسام مسجلة.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activePage === "products" && (
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>المنتجات</h2>
                  <p>عدد المنتجات: {products.length}</p>
                </div>

                <button
                  className="admin-button admin-button-primary"
                  onClick={openNewProduct}
                  disabled={categories.length === 0}
                >
                  إضافة منتج جديد
                </button>
              </div>

              <div className="admin-product-filters">
                <input
                  type="search"
                  value={productSearch}
                  onChange={(event) =>
                    setProductSearch(event.target.value)
                  }
                  placeholder="ابحث عن منتج..."
                  aria-label="البحث عن منتج"
                />

                <select
                  value={productTypeFilter}
                  onChange={(event) =>
                    setProductTypeFilter(event.target.value)
                  }
                  aria-label="تصفية حسب النوع"
                >
                  <option value="all">كل الأنواع</option>
                  <option value="juice">العصائر</option>
                  <option value="food">المأكولات</option>
                  <option value="bottle">الزجاجات</option>
                </select>

                <select
                  value={categoryFilter}
                  onChange={(event) =>
                    setCategoryFilter(event.target.value)
                  }
                  aria-label="تصفية حسب القسم"
                >
                  <option value="all">كل الأقسام</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-product-grid">
                {filteredProducts.map((product) => (
                  <article
                    className="admin-product-card"
                    key={product.id}
                  >
                    <div className="admin-product-image">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                        />
                      ) : (
                        <span>لا توجد صورة</span>
                      )}
                    </div>

                    <div className="admin-product-info">
                      <div className="admin-product-title-row">
                        <h3>{product.name}</h3>

                        <span
                          className={`admin-status ${
                            product.is_active
                              ? "status-active"
                              : "status-hidden"
                          }`}
                        >
                          {product.is_active ? "ظاهر" : "مخفي"}
                        </span>
                      </div>

                      <p>{getCategoryName(product.category_id)}</p>

                      <strong className="admin-product-price">
                        {product.product_type === "juice" &&
                        product.sizes.length
                          ? `يبدأ من ${formatPrice(
                              product.sizes[0].price
                            )}`
                          : formatPrice(product.price)}
                      </strong>

                      {product.product_type === "juice" &&
                        product.sizes.length > 0 && (
                          <div className="admin-product-sizes">
                            {product.sizes.map((size) => (
                              <span key={size.id}>
                                {size.size_name}: {formatPrice(size.price)}
                              </span>
                            ))}
                          </div>
                        )}

                      <div className="admin-product-actions">
                        <button
                          className="admin-action-button"
                          onClick={() => openEditProduct(product)}
                        >
                          تعديل
                        </button>

                        <button
                          className="admin-action-button"
                          onClick={() => toggleProduct(product)}
                        >
                          {product.is_active ? "إخفاء" : "إظهار"}
                        </button>

                        <button
                          className="admin-action-button danger"
                          onClick={() => deleteProduct(product)}
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  </article>
                ))}

                {filteredProducts.length === 0 && (
                  <div className="admin-empty-products">
                    لا توجد منتجات تطابق البحث.
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </main>

      {categoryModal && (
        <div
          className="admin-modal-backdrop"
          onMouseDown={() => setCategoryModal(false)}
        >
          <section
            className="admin-modal"
            onMouseDown={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
          >
            <div className="admin-modal-heading">
              <div>
                <h2 id="category-modal-title">
                  {editingCategory
                    ? "تعديل القسم"
                    : "إضافة قسم جديد"}
                </h2>

                <p>أدخل بيانات القسم كما تريد ظهورها في القائمة.</p>
              </div>

              <button
                className="admin-modal-close"
                onClick={() => setCategoryModal(false)}
                aria-label="إغلاق"
              >
                إغلاق
              </button>
            </div>

            <form onSubmit={saveCategory} className="admin-form">
              <label>
                اسم القسم

                <input
                  value={categoryForm.name}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      name: event.target.value,
                    })
                  }
                  placeholder="مثال: العصائر الطازجة"
                  required
                />
              </label>

              <label>
                رابط القسم (Slug)

                <input
                  value={categoryForm.slug}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      slug: event.target.value,
                    })
                  }
                  placeholder="يُنشأ تلقائياً من الاسم إذا تركته فارغاً"
                />
              </label>

              <label>
                وصف مختصر

                <input
                  value={categoryForm.subtitle}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      subtitle: event.target.value,
                    })
                  }
                  placeholder="وصف اختياري للقسم"
                />
              </label>

              <label>
                نوع القسم

                <select
                  value={categoryForm.product_type}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      product_type: event.target.value,
                    })
                  }
                >
                  <option value="juice">عصائر</option>
                  <option value="food">مأكولات</option>
                </select>
              </label>

              <label>
                ترتيب القسم

                <input
                  type="number"
                  min="1"
                  value={categoryForm.sort_order}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      sort_order: event.target.value,
                    })
                  }
                />
              </label>

              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={categoryForm.is_active}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      is_active: event.target.checked,
                    })
                  }
                />

                إظهار القسم في الموقع
              </label>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-button admin-button-secondary"
                  onClick={() => setCategoryModal(false)}
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  className="admin-button admin-button-primary"
                  disabled={savingCategory}
                >
                  {savingCategory ? "جارٍ الحفظ..." : "حفظ القسم"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {productModal && (
        <div
          className="admin-modal-backdrop"
          onMouseDown={() => setProductModal(false)}
        >
          <section
            className="admin-modal admin-product-modal"
            onMouseDown={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <div className="admin-modal-heading">
              <div>
                <h2 id="product-modal-title">
                  {editingProduct
                    ? "تعديل المنتج"
                    : "إضافة منتج جديد"}
                </h2>

                <p>أدخل بيانات المنتج وسعره والقسم التابع له.</p>
              </div>

              <button
                className="admin-modal-close"
                onClick={() => setProductModal(false)}
                aria-label="إغلاق"
              >
                إغلاق
              </button>
            </div>

            <form onSubmit={saveProduct} className="admin-form">
              <label>
                اسم المنتج

                <input
                  value={productForm.name}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      name: event.target.value,
                    })
                  }
                  placeholder="اسم المنتج"
                  required
                />
              </label>

              <label>
                وصف المنتج

                <textarea
                  value={productForm.description}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      description: event.target.value,
                    })
                  }
                  placeholder="وصف مختصر للمنتج"
                  rows="3"
                />
              </label>

              <label>
                القسم

                <select
                  value={productForm.category_id}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      category_id: event.target.value,
                    })
                  }
                  required
                >
                  <option value="">اختر القسم</option>

                  {categories
                    .filter((category) => category.is_active)
                    .map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    ))}
                </select>
              </label>

              <label>
                نوع المنتج

                <select
                  value={productForm.product_type}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      product_type: event.target.value,
                    })
                  }
                >
                  <option value="juice">
                    عصير بأحجام وأسعار
                  </option>

                  <option value="food">
                    مأكولات بسعر مباشر
                  </option>

                  <option value="bottle">
                    زجاجة جاهزة حسب الطلب
                  </option>
                </select>
              </label>

              {productForm.product_type === "food" && (
                <label>
                  سعر المنتج

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={productForm.price}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        price: event.target.value,
                      })
                    }
                    placeholder="السعر"
                    required
                  />
                </label>
              )}

              {productForm.product_type === "juice" && (
                <div className="admin-sizes-editor">
                  <div className="admin-sizes-heading">
                    <div>
                      <strong>أحجام العصير وأسعارها</strong>
                      <span>
                        أضف الأحجام المتاحة لهذا العصير.
                      </span>
                    </div>

                    <button
                      type="button"
                      className="admin-button admin-button-secondary"
                      onClick={addSize}
                    >
                      إضافة حجم
                    </button>
                  </div>

                  {productForm.sizes.map((size, index) => (
                    <div className="admin-size-row" key={index}>
                      <label>
                        اسم الحجم

                        <input
                          value={size.size_name}
                          onChange={(event) =>
                            updateSize(
                              index,
                              "size_name",
                              event.target.value
                            )
                          }
                          placeholder="صغير، وسط، كبير"
                          required
                        />
                      </label>

                      <label>
                        السعر

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={size.price}
                          onChange={(event) =>
                            updateSize(
                              index,
                              "price",
                              event.target.value
                            )
                          }
                          placeholder="السعر"
                          required
                        />
                      </label>

                      <button
                        type="button"
                        className="admin-remove-size"
                        onClick={() => removeSize(index)}
                        disabled={productForm.sizes.length === 1}
                      >
                        حذف الحجم
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {productForm.product_type === "bottle" && (
                <div className="admin-info-note">
                  سيتم تسجيل هذا المنتج كزجاجة جاهزة بسعر «حسب الطلب»،
                  دون أحجام.
                </div>
              )}

              <div className="admin-image-upload">
                <label>
                  اختيار صورة من الجهاز

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageSelection}
                    disabled={uploadingImage || savingProduct}
                  />
                </label>

                <p className="admin-info-note">
                  الصيغ المدعومة: JPG وPNG وWebP. الحد الأقصى 8 ميجابايت.
                  سيتم تحويل الصور إلى WebP قبل رفعها.
                </p>

                {selectedImageFile && (
                  <div className="admin-upload-meta">
                    <span>{selectedImageFile.name}</span>
                    <span>
                      {(selectedImageFile.size / (1024 * 1024)).toFixed(2)} MB
                    </span>
                  </div>
                )}

                {selectedImageFile && imageUploadError && !uploadingImage && (
                  <button
                    type="button"
                    className="admin-button admin-button-secondary"
                    onClick={() => handleImageUpload(selectedImageFile)}
                  >
                    إعادة محاولة رفع الصورة
                  </button>
                )}

                {uploadingImage && (
                  <>
                    <div
                    className="admin-upload-progress"
                    aria-live="polite"
                    style={{
                      position: "relative",
                      height: "10px",
                      overflow: "hidden",
                      borderRadius: "20px",
                      background: "#e8e2d5",
                      marginTop: "10px",
                    }}
                  >
                    <div
                      className="admin-upload-progress-bar"
                      style={{
                        width: `${uploadProgress}%`,
                        height: "100%",
                        borderRadius: "20px",
                        background: "#303010",
                        transition: "width 180ms ease",
                      }}
                    />
                    </div>
                    <span style={{ display: "block", marginTop: "6px" }}>
                      {uploadProgress}% مكتمل
                    </span>
                  </>
                )}

                {imageUploadSuccess && !uploadingImage && (
                  <p className="admin-info-note" role="status" style={{ color: "#287346" }}>
                    تم رفع الصورة إلى ImageKit بنجاح. يمكنك الآن حفظ المنتج.
                  </p>
                )}

                <ErrorMessage>{imageUploadError}</ErrorMessage>

                <label>
                  أو أدخل رابط صورة مباشرة

                  <input
                    type="url"
                    value={productForm.image_url}
                    onChange={(event) => {
                      if (localImagePreview) {
                        URL.revokeObjectURL(localImagePreview);
                      }
                      setLocalImagePreview("");
                      setSelectedImageFile(null);
                      setImageUploadError("");
                      setImageUploadSuccess(false);
                      setUploadProgress(0);
                      setProductForm({
                        ...productForm,
                        image_url: event.target.value,
                      });
                    }}
                    placeholder="https://..."
                  />
                </label>

                {(localImagePreview || productForm.image_url) && (
                  <div className="admin-image-preview">
                    <img
                      src={localImagePreview || productForm.image_url}
                      alt="معاينة صورة المنتج"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>

              <label>
                ترتيب المنتج

                <input
                  type="number"
                  min="1"
                  value={productForm.sort_order}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      sort_order: event.target.value,
                    })
                  }
                />
              </label>

              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={productForm.is_active}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      is_active: event.target.checked,
                    })
                  }
                />

                إظهار المنتج في الموقع
              </label>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-button admin-button-secondary"
                  onClick={() => setProductModal(false)}
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  className="admin-button admin-button-primary"
                  disabled={savingProduct || uploadingImage || Boolean(selectedImageFile)}
                >
                  {uploadingImage
                    ? "انتظر اكتمال رفع الصورة..."
                    : selectedImageFile
                      ? "ارفع الصورة أولاً"
                      : savingProduct
                        ? "جارٍ الحفظ..."
                        : "حفظ المنتج"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
