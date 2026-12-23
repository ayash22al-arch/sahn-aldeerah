
import { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";
import AdminPage from "./AdminPage.jsx";
import "./App.css";
import "./heritage.css";

const WHATSAPP_NUMBER = "967717340649";

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");
const assetPath = (path) => `${BASE_PATH}${path}`;

const productImages = {
  "عصير مانجو": assetPath("/images/mango.webp"),
  "برتقال خلاط": assetPath("/images/orang.webp"),
  "مقلقل لحم": assetPath("/images/mokkal.webp"),
  "مطبق": assetPath("/images/motabk.webp"),
};

function getCurrentPage() {
  let path = window.location.pathname;

  if (BASE_PATH && path.startsWith(BASE_PATH)) {
    path = path.slice(BASE_PATH.length) || "/";
  }

  if (path === "/admin") return "admin";
  if (path === "/juices") return "juices";
  if (path === "/food") return "food";

  return "home";
}

function ProductCard({ product, onAdd }) {
  const [selectedSize, setSelectedSize] = useState(0);

  const isJuice = product.product_type !== "food";
  const sizes = product.sizes || [];

  const hasPrice = product.price_on_request
    ? false
    : isJuice
      ? sizes.length > 0
      : Number.isFinite(Number(product.price));

  const selectedSizeData = sizes[selectedSize];

  const selectedPrice = isJuice
    ? selectedSizeData?.price
    : Number(product.price);

  const image = product.image_url || productImages[product.name] || "";

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {image ? (
          <img
            className="product-image"
            src={image}
            alt={product.name}
            loading="lazy"
          />
        ) : (
          <div className="image-placeholder">
            <span>صحن الديرة</span>
            <small>
              {product.product_type === "food"
                ? "مذاق من الديرة"
                : "عصائر طازجة"}
            </small>
          </div>
        )}
      </div>

      <div className="product-info">
        <h3>{product.name}</h3>

        {isJuice && sizes.length > 0 && (
          <div className="size-picker">
            <div className="size-picker-heading">اختر الحجم</div>

            <div className="size-options">
              {sizes.map((size, index) => (
                <button
                  type="button"
                  key={size.id || `${size.size_name}-${index}`}
                  className={`size-option ${
                    selectedSize === index ? "selected" : ""
                  }`}
                  onClick={() => setSelectedSize(index)}
                >
                  {size.size_name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="product-bottom">
          {hasPrice ? (
            <div className="selected-price">
              <strong>{selectedPrice}</strong>
              <span>ريال</span>
            </div>
          ) : (
            <div className="selected-price pending-price">
              السعر عند الطلب
            </div>
          )}

          <button
            type="button"
            className="add-button"
            disabled={!hasPrice}
            onClick={() =>
              onAdd({
                ...product,
                size: isJuice ? selectedSizeData.size_name : "",
                price: selectedPrice,
              })
            }
          >
            {hasPrice ? "أضف للطلب +" : "قريباً"}
          </button>
        </div>
      </div>
    </article>
  );
}

function MenuSection({ section, onAdd }) {
  return (
    <section className="menu-section">
      <div className="section-heading">
        <div>
          <span className="section-kicker">من قائمة صحن الديرة</span>
          <h2>{section.title}</h2>
          {section.subtitle && <p>{section.subtitle}</p>}
        </div>

        <span className="section-count">
          {section.products.length} صنف
        </span>
      </div>

      <div className="products-grid">
        {section.products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAdd={onAdd}
          />
        ))}
      </div>
    </section>
  );
}

function Cart({ items, onClose, onChangeQuantity, onRemove, onSend }) {
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const count = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div
      className="cart-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="cart-panel" dir="rtl">
        <div className="cart-header">
          <div>
            <span className="section-kicker">طلبك من عندنا</span>
            <h2>سلة الطلبات</h2>
          </div>

          <button
            className="close-cart"
            onClick={onClose}
            aria-label="إغلاق"
          >
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="empty-cart">
            <span className="empty-cart-icon">🛒</span>
            <h3>سلتك فارغة حالياً</h3>
            <p>اختر ما تشتهيه من قائمة العصائر والمأكولات.</p>

            <button className="add-button" onClick={onClose}>
              تصفح القائمة
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item) => (
                <div className="cart-item" key={item.cartId}>
                  <div className="cart-item-details">
                    <strong>{item.name}</strong>
                    {item.size && <span>الحجم: {item.size}</span>}
                    <span>{item.price} ريال</span>
                  </div>

                  <div className="cart-item-actions">
                    <div className="quantity-control">
                      <button
                        onClick={() =>
                          onChangeQuantity(item.cartId, -1)
                        }
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          onChangeQuantity(item.cartId, 1)
                        }
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="remove-item"
                      onClick={() => onRemove(item.cartId)}
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-total-row">
                <span>عدد القطع</span>
                <strong>{count}</strong>
              </div>

              <div className="cart-total-row total-price">
                <span>الإجمالي</span>
                <strong>{total} ريال</strong>
              </div>

              <button className="whatsapp-button" onClick={onSend}>
                <span>إرسال الطلب عبر واتساب</span>
                <span>↗</span>
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function Header({ page, cartCount, onCart, onNavigate, isHome }) {
  return (
    <header className="site-header">
      <button
        className="brand"
        onClick={() => onNavigate("home")}
        aria-label="الرئيسية"
      >
        <span className="brand-mark">ص</span>

        <span className="brand-copy">
          <strong>صحن الديرة</strong>
          <small>
            للأكلات الشعبية والوجبات السريعة والعصائر الطازجة
          </small>
        </span>
      </button>

      <nav className="header-links">
        <button
          className={page === "juices" ? "active" : ""}
          onClick={() => onNavigate("juices")}
        >
          العصائر
        </button>

        <button
          className={page === "food" ? "active" : ""}
          onClick={() => onNavigate("food")}
        >
          المأكولات
        </button>
      </nav>

      <div className="header-actions">
        <button className="cart-top-button" onClick={onCart}>
          <span className="cart-symbol">🛒</span>
          <span>طلباتي</span>
          <b>{cartCount}</b>
        </button>

        {isHome && (
          <button
            type="button"
            className="cart-top-button admin-login-top-button"
            onClick={() => onNavigate("admin")}
          >
            دخول
          </button>
        )}
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <span className="brand-mark">ص</span>
        <strong>صحن الديرة</strong>
      </div>

      <p>من قلب الديرة.. مذاق يجمعنا!</p>

      <small>تصميم وبرمجة: عياش المليكي</small>
    </footer>
  );
}

export default function App() {
  const [page, setPage] = useState(getCurrentPage);

  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuError, setMenuError] = useState("");

  async function loadMenu() {
    const { data: categories, error: categoriesError } = await supabase
      .from("categories")
      .select("id, name, slug, subtitle, product_type, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (categoriesError) throw categoriesError;

    const { data: products, error: productsError } = await supabase
      .from("products")
      .select(`
        id,
        category_id,
        name,
        description,
        product_type,
        price,
        price_on_request,
        image_url,
        sort_order,
        product_sizes (
          id,
          size_name,
          price,
          sort_order,
          is_active
        )
      `)
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (productsError) throw productsError;

    const activeProducts = (products || []).map((product) => ({
      ...product,
      sizes: (product.product_sizes || [])
        .filter((size) => size.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    }));

    const nextSections = (categories || []).map((category) => ({
      id: category.id,
      title: category.name,
      subtitle: category.subtitle || "",
      product_type: category.product_type,
      slug: category.slug,
      products: activeProducts.filter(
        (product) => product.category_id === category.id
      ),
    }));

    setSections(nextSections);
    setMenuError("");
  }

  useEffect(() => {
    if (page === "admin") {
      setLoading(false);
      return;
    }

    let active = true;

    async function initializeMenu() {
      try {
        setLoading(true);
        await loadMenu();
      } catch (error) {
        if (active) {
          setMenuError(
            error.message || "تعذر تحميل قائمة المنتجات."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initializeMenu();

    const channel = supabase
      .channel("public-menu-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "categories" },
        () => initializeMenu()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => initializeMenu()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "product_sizes" },
        () => initializeMenu()
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [page]);

  useEffect(() => {
    const handlePopState = () => setPage(getCurrentPage());

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const juiceSections = useMemo(
    () =>
      sections.filter(
        (section) => section.product_type === "juice"
      ),
    [sections]
  );

  const foodSections = useMemo(
    () =>
      sections.filter(
        (section) => section.product_type === "food"
      ),
    [sections]
  );

  const cartCount = useMemo(
    () =>
      cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  function navigate(nextPage) {
    const path =
      BASE_PATH +
      (nextPage === "home" ? "/" : `/${nextPage}`);

    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }

    setPage(nextPage);
  }

  function addToCart(product) {
    const cartId = `${product.id}-${product.size || "single"}`;

    setCartItems((current) => {
      const existing = current.find(
        (item) => item.cartId === cartId
      );

      if (existing) {
        return current.map((item) =>
          item.cartId === cartId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...current,
        { ...product, cartId, quantity: 1 },
      ];
    });

    setCartOpen(true);
  }

  function changeQuantity(cartId, change) {
    setCartItems((current) =>
      current
        .map((item) =>
          item.cartId === cartId
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(cartId) {
    setCartItems((current) =>
      current.filter((item) => item.cartId !== cartId)
    );
  }

  function sendOrder() {
    if (!cartItems.length) return;

    const total = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const lines = cartItems.map((item, index) => {
      const sizeText = item.size
        ? ` - الحجم: ${item.size}`
        : "";

      return `${index + 1}. ${item.name}${sizeText}\nالكمية: ${item.quantity}\nالسعر: ${item.price} ريال\nالإجمالي: ${item.price * item.quantity} ريال`;
    });

    // const message = [
    //   "السلام عليكم ورحمة الله وبركاته",
    //   "أرغب بطلب من صحن الديرة:",
    //   "",
    //   ...lines,
    //   "",
    //   `الإجمالي الكلي: ${total} ريال`,
    //   "يعطيكم العافية.",
    // ].join("\n");

    const message = [
  "هلا والله يعطيكم العافية",
  "",
  "طلبي",
  "",
  ...lines,
  "",
  `الإجمالي الكلي: ${total} ريال`,
  "بانتظار التأكيد",
].join("\n");

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message
    )}`;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  if (page === "admin") {
    return <AdminPage />;
  }

  const isHome = page === "home";
  const isJuices = page === "juices";

  const currentSections = isJuices
    ? juiceSections
    : foodSections;

  return (
    <div className={`app page-${page}`} dir="rtl">
      <Header
        page={page}
        cartCount={cartCount}
        onCart={() => setCartOpen(true)}
        onNavigate={navigate}
        isHome={isHome}
      />

      {isHome ? (
        <main>
          <section className="hero">
            <div className="hero-content">
              <span className="hero-eyebrow">
                أهلاً وسهلاً بكم في
              </span>

              <h1>
                صحن <em>الديرة</em>
              </h1>

              <h2>من قلب الديرة.. مذاق يجمعنا!</h2>

              <p>
                نرحب بكم لتعيشوا تجربة تجمع أصالة المذاق الشعبي،
                وروعة الوجبات السريعة، وانتعاش العصائر الطازجة.
              </p>

              <div className="hero-actions">
                <button
                  className="hero-main-button"
                  onClick={() => navigate("food")}
                >
                  اكتشف المأكولات
                </button>

                <button
                  className="hero-outline-button"
                  onClick={() => navigate("juices")}
                >
                  تصفح العصائر
                </button>
              </div>

              <div className="hero-note">
                <span>✦</span> جودة نعتز بها.. ومذاق يجمعنا
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-image-main">
                <img
                  src={assetPath("/images/mokkal.webp")}
                  alt="مقلقل لحم"
                />
              </div>

              <div className="hero-image-juice">
                <img
                  src={assetPath("/images/orang.webp")}
                  alt="عصير برتقال طازج"
                />
              </div>

              <div className="hero-image-small">
                <img
                  src={assetPath("/images/motabk.webp")}
                  alt="مطبق"
                />
              </div>

              <span className="hero-stamp">
                طازج
                <br />
                ولذيذ
              </span>

              <span className="hero-decoration">✦</span>
            </div>
          </section>

          <section className="home-menu-section">
            <div className="main-heading">
              <span className="section-kicker">اختر ما تشتهي</span>
              <h2>قوائم صحن الديرة</h2>
              <p>أصناف متنوعة أعددناها لكم بكل حب.</p>
            </div>

            <div className="main-menu-grid">
              <button
                className="main-menu-card food-choice"
                onClick={() => navigate("food")}
              >
                <div className="menu-card-image">
                  <img
                    src={assetPath("/images/mokkal.webp")}
                    alt="المأكولات"
                  />
                </div>

                <div className="menu-card-content">
                  <span>مذاق من الديرة</span>
                  <h3>قائمة المأكولات</h3>

                  <p>
                    أكلات شعبية ووجبات سريعة بنكهات ترضي ذوقكم.
                  </p>

                  <strong>
                    تصفح المأكولات <b>←</b>
                  </strong>
                </div>
              </button>

              <button
                className="main-menu-card juice-choice"
                onClick={() => navigate("juices")}
              >
                <div className="menu-card-image">
                  <img
                    src={assetPath("/images/orang.webp")}
                    alt="العصائر"
                  />
                </div>

                <div className="menu-card-content">
                  <span>انتعاش كل يوم</span>
                  <h3>قائمة العصائر</h3>

                  <p>
                    عصائر طازجة وخلطات مميزة أُعدّت بعناية.
                  </p>

                  <strong>
                    تصفح العصائر <b>←</b>
                  </strong>
                </div>
              </button>
            </div>
          </section>
        </main>
      ) : (
        <main className="full-menu">
          <section className="menu-hero">
            <div className="menu-hero-content">
              <button
                className="back-home-button"
                onClick={() => navigate("home")}
              >
                ← العودة للرئيسية
              </button>

              <span className="menu-hero-label">
                {isJuices ? "مشروبات طازجة" : "مذاق من الديرة"}
              </span>

              <h1>
                {isJuices ? "قائمة العصائر" : "قائمة المأكولات"}
              </h1>

              <p>
                {isJuices
                  ? "اكتشفوا تشكيلتنا من العصائر الطازجة والخلطات المميزة."
                  : "تذوقوا أصالة الأكلات الشعبية وتنوع الوجبات المحضرة لكم."}
              </p>

              <span className="menu-hero-line" />
            </div>

            <div className="menu-hero-image">
              <img
                src={
                  isJuices
                    ? assetPath("/images/orang.webp")
                    : assetPath("/images/mokkal.webp")
                }
                alt={
                  isJuices
                    ? "عصير طازج"
                    : "وجبة من صحن الديرة"
                }
              />
            </div>
          </section>

          <div className="menu-sections-wrap">
            {loading ? (
              <p className="menu-status">
                جارٍ تحميل قائمة صحن الديرة...
              </p>
            ) : menuError ? (
              <div className="menu-status menu-error">
                تعذر تحميل القائمة: {menuError}

                <button
                  className="add-button"
                  onClick={() => {
                    setLoading(true);

                    loadMenu()
                      .catch((error) =>
                        setMenuError(error.message)
                      )
                      .finally(() => setLoading(false));
                  }}
                >
                  إعادة المحاولة
                </button>
              </div>
            ) : currentSections.length === 0 ? (
              <p className="menu-status">
                لا توجد أقسام متاحة حاليًا.
              </p>
            ) : (
              currentSections.map((section) => (
                <MenuSection
                  key={section.id}
                  section={section}
                  onAdd={addToCart}
                />
              ))
            )}
          </div>
        </main>
      )}

      <Footer />

      {cartOpen && (
        <Cart
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onChangeQuantity={changeQuantity}
          onRemove={removeFromCart}
          onSend={sendOrder}
        />
      )}
    </div>
  );
}
