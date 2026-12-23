import { supabase } from "./lib/supabase.js";
import {
  menuCategories,
  menuProducts,
  menuSeedStats,
} from "./data/menuSeed.js";

export async function seedMenu() {
  let categoryIds = [];

  try {
    // التأكد من أن الجداول فارغة قبل الإدخال
    const tables = ["categories", "products", "product_sizes"];

    const checks = await Promise.all(
      tables.map((table) =>
        supabase.from(table).select("id", { count: "exact", head: true })
      )
    );

    for (let i = 0; i < checks.length; i++) {
      if (checks[i].error) {
        throw new Error(checks[i].error.message);
      }

      if (checks[i].count > 0) {
        throw new Error(
          `جدول ${tables[i]} يحتوي على بيانات بالفعل. أوقفنا الإدخال لتجنب التكرار.`
        );
      }
    }

    // إدخال الأقسام
    const { data: insertedCategories, error: categoryError } =
      await supabase
        .from("categories")
        .insert(menuCategories)
        .select("id, slug");

    if (categoryError) throw categoryError;

    categoryIds = insertedCategories.map((category) => category.id);

    const categoryMap = Object.fromEntries(
      insertedCategories.map((category) => [
        category.slug,
        category.id,
      ])
    );

    // تجهيز المنتجات وربط كل منتج بقسمه
    const productsToInsert = menuProducts.map(
      ({ category_slug, sizes, ...product }) => {
        const categoryId = categoryMap[category_slug];

        if (!categoryId) {
          throw new Error(
            `لم يتم العثور على القسم الخاص بالمنتج: ${product.name}`
          );
        }

        return {
          ...product,
          category_id: categoryId,
        };
      }
    );

    // إدخال المنتجات
    const { data: insertedProducts, error: productsError } =
      await supabase
        .from("products")
        .insert(productsToInsert)
        .select("id, name, category_id");

    if (productsError) throw productsError;

    // ربط الأحجام والأسعار بمعرفات المنتجات
    const categorySlugById = Object.fromEntries(
      insertedCategories.map((category) => [
        category.id,
        category.slug,
      ])
    );

    const sizeRows = [];

    for (const insertedProduct of insertedProducts) {
      const categorySlug =
        categorySlugById[insertedProduct.category_id];

      const sourceProduct = menuProducts.find(
        (product) =>
          product.category_slug === categorySlug &&
          product.name === insertedProduct.name
      );

      if (!sourceProduct) {
        throw new Error(
          `تعذر مطابقة المنتج: ${insertedProduct.name}`
        );
      }

      for (let i = 0; i < sourceProduct.sizes.length; i++) {
        const size = sourceProduct.sizes[i];

        sizeRows.push({
          product_id: insertedProduct.id,
          size_name: size.size_name,
          price: size.price,
          sort_order: i,
          is_active: true,
        });
      }
    }

    // إدخال جميع الأحجام والأسعار
    if (sizeRows.length > 0) {
      const { error: sizesError } = await supabase
        .from("product_sizes")
        .insert(sizeRows);

      if (sizesError) throw sizesError;
    }

    return {
      success: true,
      categories: insertedCategories.length,
      products: insertedProducts.length,
      sizes: sizeRows.length,
      stats: menuSeedStats,
    };
  } catch (error) {
    // محاولة تنظيف الإدخال الجزئي عند حدوث خطأ
    let cleanupMessage = "";

    if (categoryIds.length > 0) {
      const { error: deleteProductsError } = await supabase
        .from("products")
        .delete()
        .in("category_id", categoryIds);

      const { error: deleteCategoriesError } = await supabase
        .from("categories")
        .delete()
        .in("id", categoryIds);

      if (deleteProductsError || deleteCategoriesError) {
        cleanupMessage =
          " وتعذر تنظيف بعض البيانات الجزئية؛ لا تعاود الإدخال قبل مراجعة الجداول.";
      }
    }

    throw new Error(
      (error.message || "حدث خطأ غير معروف") + cleanupMessage
    );
  }
}