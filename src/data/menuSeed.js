
const productImages = {
  "عصير مانجو": "/images/mango.webp",
  "برتقال خلاط": "/images/orang.webp",
  "مقلقل لحم": "/images/mokkal.webp",
  "مطبق": "/images/motabk.webp",
};

// =====================================================
// الأقسام
// =====================================================

export const menuCategories = [
  {
    name: "العصائر الطازجة",
    slug: "fresh-juices",
    product_type: "juice",
    subtitle: "انتعاش طبيعي بطعم الفاكهة",
    sort_order: 1,
  },
  {
    name: "خلطات فكرة جاهزة",
    slug: "idea-mixes",
    product_type: "juice",
    subtitle: "خلطات مميزة بمذاق خاص",
    sort_order: 2,
  },
  {
    name: "الخلطات الخاصة",
    slug: "special-mixes",
    product_type: "juice",
    subtitle: "مزيج من النكهات المنعشة",
    sort_order: 3,
  },
  {
    name: "الزجاجات الجاهزة",
    slug: "ready-bottles",
    product_type: "juice",
    subtitle: "خلطاتنا المميزة في زجاجات",
    sort_order: 4,
  },
  {
    name: "الأطباق الرئيسية",
    slug: "main-dishes",
    product_type: "food",
    subtitle: "",
    sort_order: 5,
  },
  {
    name: "الشباتي",
    slug: "chapati",
    product_type: "food",
    subtitle: "",
    sort_order: 6,
  },
  {
    name: "المعجنات والمطبق",
    slug: "pastries-mutabbaq",
    product_type: "food",
    subtitle: "",
    sort_order: 7,
  },
  {
    name: "السندوتشات والبرجر",
    slug: "sandwiches-burgers",
    product_type: "food",
    subtitle: "",
    sort_order: 8,
  },
  {
    name: "الأكلات الشعبية والوجبات",
    slug: "traditional-meals",
    product_type: "food",
    subtitle: "",
    sort_order: 9,
  },
];

// =====================================================
// أحجام المنتجات
// =====================================================

const freshSizes = ["وسط", "كبير", "لتر", "لتر ونصف", "3 لتر", "5 لتر"];
const ideaSizes = ["وسط", "كبير", "لتر", "لتر ونصف"];
const specialSizes = ["وسط", "كبير", "لتر", "لتر ونصف", "3 لتر"];

// =====================================================
// العصائر الطازجة
// =====================================================

const freshJuices = [
  ["برتقال كيس", [6, 8, 15, 20, 25, 10]],
  ["برتقال خلاط", [6, 8, 15, 20]],
  ["عصير مانجو", [6, 8, 15, 20]],
  ["مانجو شفاف", [6, 8, 15, 20]],
  ["عصير جوافة", [6, 8, 15, 20]],
  ["عصير أناناس", [6, 8, 15, 20]],
  ["عصير فراولة", [6, 7, 9, 15, 20]],
  ["عصير رمان", [6, 8, 15, 20, 25]],
  ["شمنددر", [6, 8, 15, 20]],
  ["عصير بطيخ", [6, 8, 15, 20]],
  ["عصير شمام", [6, 7, 9, 15, 20]],
  ["موز بالحليب", [6, 7, 9, 15, 20]],
  ["ليمون نعناع", [6, 8, 15, 20]],
  ["عصير عنب", [6, 7, 9, 15, 20, 25]],
  ["عصير كيوي", [6, 8, 15, 20]],
  ["عصير جزر", [6, 8, 15, 20]],
  ["توت", [6, 8, 15, 20]],
];

// =====================================================
// خلطات فكرة جاهزة
// =====================================================

const ideaMixNames = [
  "فكرة 1",
  "فكرة 2",
  "فكرة 3",
  "فكرة بلو",
  "فكرة خفيف",
  "قلب كبير",
  "عذاب",
  "أصفهاني",
  "عدني",
  "أفوكادو",
  "فرنسي",
  "رومانسي",
  "ليلة العمر",
  "روقان",
  "ناني",
  "منعش",
  "جي",
  "مزاجي",
  "أفوكادو بالموز",
  "سبيشل",
  "طبقات",
  "عرايسي",
  "لمسات",
  "العالمي",
  "عرايسي 1",
  "فكرة جاهزة",
  "عرايسي ملكي",
  "عوار قلب",
  "عسولة",
  "الزعيم",
  "القاضي",
  "خلطة دم",
  "تريكانا",
  "روقان",
  "خلطة",
  "الأمير",
  "مخاوي الليل",
  "فكرة ثقيل",
];

// =====================================================
// الخلطات الخاصة
// =====================================================

const specialMixNames = [
  "شمنددر فراولة",
  "شمنددر عنب رمان",
  "كيوي ليمون نعناع",
  "برتقال ليمون زنجبيل",
  "برتقال كيوي أناناس",
  "فراولة رمان عنب",
  "توت رمان عنب",
  "كرز رمان عنب",
];

// =====================================================
// الزجاجات الجاهزة
// =====================================================

const bottleNames = [
  "عوار قلب",
  "هفانا",
  "رمان",
  "فكرة بلو",
  "مزاجي",
  "تريكانا",
];

// =====================================================
// المأكولات
// =====================================================

const foodSections = [
  {
    slug: "main-dishes",
    products: [
      "مطبق",
      "مقلقل لحم",
      "بازلاء تونة",
      "فول حاوة",
      "لحسة",
    ],
  },
  {
    slug: "chapati",
    products: [
      "شباتي مقلقل لحم",
      "شباتي كبده",
      "شباتي بيض",
      "شباتي دجاج",
      "شباتي جبن",
      "شباتي تونه",
      "شباتي بر",
      "شباتي بيض وجبن",
      "رطب وكريس بالسمن والعسل",
      "شباتي ساده",
    ],
  },
  {
    slug: "pastries-mutabbaq",
    products: [
      "مطبق لحم",
      "مطبق خضار",
      "مطبق جبن سائل",
      "مطبق جبن مالح",
      "مطبق جبن حلو",
      "مطبق تونه",
      "مطبق صحن الديرة",
      "مطبق نوتيلا",
    ],
  },
  {
    slug: "sandwiches-burgers",
    products: [
      "زنجر برجر",
      "برجر لحم",
      "برجر دجاج",
      "تورتيلا",
      "زنجر شباتي",
      "زنجر تورتيلا",
      "كباب لحم",
      "فلافل",
      "نقانق",
      "كباب دجاج",
      "دجاج مكسيكي",
      "بطاطس",
    ],
  },
  {
    slug: "traditional-meals",
    products: [
      "مقلقل لحم",
      "مقلقل دجاج",
      "فول طاوه",
      "شكشوكه عدني",
      "لحسه",
      "فاصوليا",
      "بزاليا تونه",
      "تونه",
      "سلته",
      "عقدة دجاج",
      "معصوب",
      "عريكه",
      "شباتي",
      "مرسى",
    ],
  },
];

// =====================================================
// تجهيز المنتجات بصيغة قاعدة البيانات
// =====================================================

const juiceProducts = [];

// العصائر الطازجة
freshJuices.forEach(([name, prices], index) => {
  const sizes = freshSizes.slice(0, prices.length);

  juiceProducts.push({
    category_slug: "fresh-juices",
    name,
    product_type: "juice",
    description: "",
    price: prices[0],
    price_on_request: false,
    image_url: productImages[name] || "",
    sort_order: index + 1,
    sizes: sizes.map((size, sizeIndex) => ({
      size_name: size,
      price: prices[sizeIndex],
      sort_order: sizeIndex + 1,
    })),
  });
});

// خلطات فكرة جاهزة
ideaMixNames.forEach((name, index) => {
  const prices = [6, 8, 15, 20];

  juiceProducts.push({
    category_slug: "idea-mixes",
    name,
    product_type: "juice",
    description: "",
    price: prices[0],
    price_on_request: false,
    image_url: productImages[name] || "",
    sort_order: index + 1,
    sizes: ideaSizes.map((size, sizeIndex) => ({
      size_name: size,
      price: prices[sizeIndex],
      sort_order: sizeIndex + 1,
    })),
  });
});

// الخلطات الخاصة
specialMixNames.forEach((name, index) => {
  const prices = [5, 7, 8, 15, 20];

  juiceProducts.push({
    category_slug: "special-mixes",
    name,
    product_type: "juice",
    description: "",
    price: prices[0],
    price_on_request: false,
    image_url: productImages[name] || "",
    sort_order: index + 1,
    sizes: specialSizes.map((size, sizeIndex) => ({
      size_name: size,
      price: prices[sizeIndex],
      sort_order: sizeIndex + 1,
    })),
  });
});

// الزجاجات الجاهزة
bottleNames.forEach((name, index) => {
  juiceProducts.push({
    category_slug: "ready-bottles",
    name,
    product_type: "bottle",
    description: "",
    price: null,
    price_on_request: true,
    image_url: productImages[name] || "",
    sort_order: index + 1,
    sizes: [],
  });
});

// المأكولات
const foodProducts = [];

foodSections.forEach((section) => {
  section.products.forEach((name, index) => {
    const price = [5, 10, 20][index % 3];

    foodProducts.push({
      category_slug: section.slug,
      name,
      product_type: "food",
      description: "",
      price,
      price_on_request: false,
      image_url: productImages[name] || "",
      sort_order: index + 1,
      sizes: [],
    });
  });
});

// =====================================================
// القائمة النهائية
// =====================================================

export const menuProducts = [
  ...juiceProducts,
  ...foodProducts,
];

// =====================================================
// معلومات إحصائية للتحقق من البيانات
// =====================================================

export const menuSeedStats = {
  categories: menuCategories.length,
  juiceProducts: juiceProducts.length,
  foodProducts: foodProducts.length,
  bottleProducts: bottleNames.length,
  totalProducts: menuProducts.length,
  totalSizes: menuProducts.reduce(
    (total, product) => total + product.sizes.length,
    0
  ),
};
