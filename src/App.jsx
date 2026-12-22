
import { useEffect, useMemo, useState } from "react";
import "./App.css";

// const WHATSAPP_NUMBER = "966594089708";
const WHATSAPP_NUMBER = "967717340649";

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

const ideaMixNames = [
  "فكرة 1", "فكرة 2", "فكرة 3", "فكرة بلو", "فكرة خفيف",
  "قلب كبير", "عذاب", "أصفهاني", "عدني", "أفوكادو",
  "فرنسي", "رومانسي", "ليلة العمر", "روقان", "ناني",
  "منعش", "جي", "مزاجي", "أفوكادو بالموز", "سبيشل",
  "طبقات", "عرايسي", "لمسات", "العالمي", "عرايسي 1",
  "فكرة جاهزة", "عرايسي ملكي", "عوار قلب", "عسولة", "الزعيم",
  "القاضي", "خلطة دم", "تريكانا", "روقان", "خلطة",
  "الأمير", "مخاوي الليل", "فكرة ثقيل",
];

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

const bottles = [
  "عوار قلب",
  "هفانا",
  "رمان",
  "فكرة بلو",
  "مزاجي",
  "تريكانا",
];

const productImages = {
  "عصير مانجو": "/images/mango.png",
  "برتقال خلاط": "/images/orang.png",
  "مقلقل لحم": "/images/mokkal.png",
  "مطبق": "/images/motabk.png",
};

const makeJuiceProducts = (names, prices, sizes, prefix) =>
  names.map((name, index) => ({
    id: `${prefix}-${index}`,
    name,
    sizes: sizes.slice(0, prices[index].length),
    prices: prices[index],
    image: productImages[name] ?? "",
  }));

const juiceSections = [
  {
    id: "fresh",
    title: "العصائر الطازجة",
    description: "عصائر طازجة بمذاق طبيعي",
    products: makeJuiceProducts(
      freshJuices.map((item) => item[0]),
      freshJuices.map((item) => item[1]),
      ["وسط", "كبير", "لتر", "لتر ونصف", "3 لتر", "5 لتر"],
      "fresh"
    ),
  },
  {
    id: "idea",
    title: "خلطات فكرة جاهزة",
    description: "تشكيلة متنوعة من الخلطات المميزة",
    products: makeJuiceProducts(
      ideaMixNames,
      ideaMixNames.map(() => [6, 8, 15, 20]),
      ["وسط", "كبير", "لتر", "لتر ونصف"],
      "idea"
    ),
  },
  {
    id: "special",
    title: "الخلطات الخاصة",
    description: "خلطات بنكهات مميزة",
    products: makeJuiceProducts(
      specialMixNames,
      specialMixNames.map(() => [5, 7, 8, 15, 20]),
      ["وسط", "كبير", "لتر", "لتر ونصف", "3 لتر"],
      "special"
    ),
  },
  {
    id: "bottles",
    title: "الزجاجات الجاهزة",
    description: "تشكيلة الزجاجات الجاهزة",
    products: bottles.map((name, index) => ({
      id: `bottle-${index}`,
      name,
      sizes: [],
      prices: null,
      price: null,
      image: "",
    })),
  },
];

const foodSections = [
  {
    id: "main-dishes",
    title: "الأطباق الرئيسية",
    products: [
      "مطبق",
      "مقلقل لحم",
      "بازلاء تونة",
      "فول حاوة",
      "لحسة",
    ],
  },
  {
    id: "chapati",
    title: "الشباتي",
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
    id: "pastries",
    title: "المعجنات والمطبق",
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
    id: "sandwiches",
    title: "السندوتشات والبرجر",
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
    id: "popular-meals",
    title: "الأكلات الشعبية والوجبات",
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
].map((section) => ({
  ...section,
  products: section.products.map((name, index) => ({
    id: `${section.id}-${index}`,
    name,
    sizes: [],
    prices: null,
    price: [5, 10, 20][index % 3],
    image:
      productImages[name] ??
      (name.startsWith("مطبق") ? productImages["مطبق"] : ""),
    category: section.title,
  })),
}));

function getCurrentPage() {
  if (window.location.pathname === "/juices") return "juices";
  if (window.location.pathname === "/food") return "food";
  return "home";
}

function ProductCard({ product, onAdd }) {
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.[0] ?? ""
  );

  const selectedIndex = product.sizes?.indexOf(selectedSize) ?? -1;

  const price = product.sizes?.length
    ? selectedIndex >= 0 && product.prices
      ? product.prices[selectedIndex]
      : null
    : product.price ?? null;

  const handleAdd = () => {
    onAdd({
      ...product,
      selectedSize,
      selectedPrice: price,
    });
  };

  return (
    <article className="product-card">
      <div className="product-image">
        {product.image ? (
          <img src={product.image} alt={product.name} />
        ) : (
          <div className="image-placeholder">
            <span className="placeholder-icon">✦</span>
            <span>صورة المنتج</span>
            <small>صحن الديرة</small>
          </div>
        )}
      </div>

      <div className="product-info">
        <h3>{product.name}</h3>

        {product.sizes?.length > 0 && (
          <div className="size-picker">
            <div className="size-picker-heading">
              <span>اختر الحجم المناسب</span>
              <small>مرّر لاكتشاف المزيد</small>
            </div>

            <div
              className="size-options"
              aria-label={`أحجام ${product.name}`}
            >
              {product.sizes.map((size) => (
                <button
                  type="button"
                  key={size}
                  className={`size-option ${
                    selectedSize === size ? "active" : ""
                  }`}
                  onClick={() => setSelectedSize(size)}
                  aria-pressed={selectedSize === size}
                >
                  <svg
                    className="size-glass-icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M6 3h12l-1.4 17H7.4L6 3Z" />
                    <path d="M7 8h10" />
                  </svg>
                  <span>{size}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="selected-price">
          <span>السعر</span>
          <strong>
            {price !== null ? `${price} ريال` : "السعر قيد التأكيد"}
          </strong>
        </div>

        <button className="add-button" onClick={handleAdd}>
          <span>＋</span> أضف إلى الطلب
        </button>
      </div>
    </article>
  );
}

function MenuSection({ section, onAdd }) {
  return (
    <section className="menu-section" id={section.id}>
      <div className="section-heading">
        <span className="section-line" />
        <div>
          <h2>{section.title}</h2>
          {section.description && <p>{section.description}</p>}
        </div>
        <span className="section-line" />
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

function Cart({ items, onClose, onQuantity, onRemove, onSend }) {
  const knownTotal = items.reduce(
    (sum, item) =>
      sum + (item.selectedPrice ?? 0) * item.quantity,
    0
  );

  const hasUnpricedItems = items.some(
    (item) => item.selectedPrice === null
  );

  return (
    <div className="cart-overlay" onClick={onClose}>
      <aside
        className="cart-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cart-header">
          <div>
            <span className="eyebrow">صحن الديرة</span>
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
            <span>🛒</span>
            <h3>سلتك فارغة</h3>
            <p>أضف العصائر والوجبات التي ترغب بها.</p>
            <button className="add-button" onClick={onClose}>
              تصفح المنيو
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item) => (
                <div className="cart-item" key={item.cartId}>
                  <div className="cart-item-details">
                    <strong>{item.name}</strong>

                    {item.selectedSize && (
                      <span>الحجم: {item.selectedSize}</span>
                    )}

                    <b>
                      {item.selectedPrice !== null
                        ? `${item.selectedPrice} ريال`
                        : "السعر يحدد عند التأكيد"}
                    </b>
                  </div>

                  <div className="cart-item-actions">
                    <div className="quantity-control">
                      <button
                        onClick={() => onQuantity(item.cartId, 1)}
                        aria-label="زيادة الكمية"
                      >
                        +
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => onQuantity(item.cartId, -1)}
                        aria-label="إنقاص الكمية"
                      >
                        −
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
              <div className="total-row">
                <span>الإجمالي</span>
                <strong>{knownTotal} ريال</strong>
              </div>

              {hasUnpricedItems && (
                <p className="price-note">
                  توجد أصناف لم تُحدد أسعارها بعد؛ الإجمالي الحالي لا يشملها.
                </p>
              )}

              <button className="whatsapp-button" onClick={onSend}>
                <span>◉</span> إرسال الطلب عبر واتساب
              </button>

              <p className="cart-note">
                ستفتح رسالة الطلب في واتساب، ويمكنك مراجعتها ثم إرسالها.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState(getCurrentPage);
  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const navigate = (path) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }

    setPage(getCurrentPage());
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const handleBack = () => {
      setPage(getCurrentPage());
      window.scrollTo(0, 0);
    };

    window.addEventListener("popstate", handleBack);

    return () => {
      window.removeEventListener("popstate", handleBack);
    };
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const addToCart = (product) => {
    const size = product.selectedSize || "";
    const cartId = `${product.id}-${size}`;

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
        {
          ...product,
          cartId,
          quantity: 1,
        },
      ];
    });

    setCartOpen(true);
  };

  const changeQuantity = (cartId, amount) => {
    setCartItems((current) =>
      current
        .map((item) =>
          item.cartId === cartId
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cartId) => {
    setCartItems((current) =>
      current.filter((item) => item.cartId !== cartId)
    );
  };

  const sendOrder = () => {
    if (cartItems.length === 0) return;

    const knownTotal = cartItems.reduce(
      (sum, item) =>
        sum + (item.selectedPrice ?? 0) * item.quantity,
      0
    );

    const lines = cartItems.map((item, index) => {
      const size = item.selectedSize
        ? ` - الحجم: ${item.selectedSize}`
        : "";

      const price =
        item.selectedPrice !== null
          ? `${item.selectedPrice} ريال`
          : "السعر يحدد عند التأكيد";

      return `${index + 1}. ${item.name}${size}\nالكمية: ${item.quantity}\nالسعر: ${price}`;
    });

    const hasUnpricedItems = cartItems.some(
      (item) => item.selectedPrice === null
    );

    const message = [
      "هلا والله، يعطيكم العافية.",
      "",
      "هذا طلبي:",
      "",
      ...lines,
      "",
      `الإجمالي${hasUnpricedItems ? " المعروف" : ""}: ${knownTotal} ريال`,
      ...(hasUnpricedItems
        ? ["ملاحظة: فيه أصناف أسعارها تحتاج تأكيد."]
        : []),
      "",
      "يعطيكم العافية، وبانتظار تأكيد الطلب.",
    ].join("\n");

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message
    )}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="app" dir="rtl">
      <header className="site-header">
        <a
          className="brand"
          href="/"
          onClick={(event) => {
            event.preventDefault();
            navigate("/");
          }}
        >
          <span className="brand-mark">ص</span>

          <span>
            <strong>صحن الديرة</strong>
            <small>
              للأكلات الشعبية والوجبات السريعة والعصائر الطازجة
            </small>
          </span>
        </a>

        <button
          className="cart-top-button"
          onClick={() => setCartOpen(true)}
        >
          <span>🛒</span>
          طلباتي
          {cartCount > 0 && <b>{cartCount}</b>}
        </button>
      </header>

      <main id="home">
        {page === "home" && (
          <>
            <section className="hero">
              <div className="hero-content">
                <span className="hero-kicker">أهلاً وسهلاً بكم</span>

                <h1>من قلب الديرة.. مذاق يجمعنا!</h1>

                <p>
                  اكتشفوا مذاق الأكلات الشعبية والوجبات السريعة والعصائر الطازجة.
                </p>
              </div>

              <div className="hero-decoration">
                <span>صحن</span>
                <strong>الديرة</strong>
                <small>مذاق أصيل</small>
              </div>
            </section>

            <section className="menu-choice">
              <div className="main-heading">
                <span className="eyebrow">قائمة الطعام</span>
                <h2>اختر قائمتك</h2>
                <p>
                  تصفح الأصناف واختر ما يناسبك، ثم أضفه إلى طلبك.
                </p>
              </div>

              <div className="main-menu-grid">
                <button
                  className="main-menu-card"
                  onClick={() => navigate("/juices")}
                >
                  <span className="menu-card-icon">🥤</span>
                  <strong>قائمة العصائر</strong>
                  <small>العصائر الطازجة والخلطات والزجاجات</small>
                  <span className="menu-card-link">عرض القائمة ←</span>
                </button>

                <button
                  className="main-menu-card"
                  onClick={() => navigate("/food")}
                >
                  <span className="menu-card-icon">🍽️</span>
                  <strong>قائمة المأكولات</strong>
                  <small>الأطباق الرئيسية والوجبات الشعبية</small>
                  <span className="menu-card-link">عرض القائمة ←</span>
                </button>
              </div>
            </section>
          </>
        )}

        {page === "juices" && (
          <div className="full-menu">
            <button
              className="back-home-button"
              onClick={() => navigate("/")}
            >
              ← العودة إلى الصفحة الرئيسية
            </button>

            <div className="menu-title">
              <span className="eyebrow">مشروبات طازجة</span>
              <h2>قائمة العصائر</h2>
              <p>اختر العصير والحجم المناسب لك.</p>
            </div>

            {juiceSections.map((section) => (
              <MenuSection
                key={section.id}
                section={section}
                onAdd={addToCart}
              />
            ))}
          </div>
        )}

        {page === "food" && (
          <div className="full-menu">
            <button
              className="back-home-button"
              onClick={() => navigate("/")}
            >
              ← العودة إلى الصفحة الرئيسية
            </button>

            <div className="menu-title">
              <span className="eyebrow">مذاق من الديرة</span>
              <h2>قائمة المأكولات</h2>
              <p>اختر وجبتك وأضفها إلى طلبك.</p>
            </div>

            {foodSections.map((section) => (
              <MenuSection
                key={section.id}
                section={section}
                onAdd={addToCart}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-brand">صحن الديرة</div>

        <p>من قلب الديرة.. مذاق يجمعنا!</p>

        <span>
          للأكلات الشعبية والوجبات السريعة والعصائر الطازجة
        </span>

        <small>
          جميع الحقوق محفوظة © {new Date().getFullYear()} صحن الديرة
        </small>

        <div className="footer-credit">
          تصميم وبرمجة: عياش المليكي
        </div>
      </footer>

      {cartCount > 0 && (
        <button
          className="floating-cart"
          onClick={() => setCartOpen(true)}
        >
          <span>🛒</span>
          عرض الطلب
          <b>{cartCount}</b>
        </button>
      )}

      {cartOpen && (
        <Cart
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onQuantity={changeQuantity}
          onRemove={removeFromCart}
          onSend={sendOrder}
        />
      )}
    </div>
  );
}

