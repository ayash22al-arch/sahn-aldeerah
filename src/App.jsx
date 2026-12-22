
import { useEffect, useMemo, useState } from "react";
import "./App.css";
import "./heritage.css";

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

const bottleNames = [
  "عوار قلب",
  "هفانا",
  "رمان",
  "فكرة بلو",
  "مزاجي",
  "تريكانا",
];

const freshSizes = ["وسط", "كبير", "لتر", "لتر ونصف", "3 لتر", "5 لتر"];
const ideaSizes = ["وسط", "كبير", "لتر", "لتر ونصف"];
const specialSizes = ["وسط", "كبير", "لتر", "لتر ونصف", "3 لتر"];

const productImages = {
  "عصير مانجو": "/images/mango.webp",
  "برتقال خلاط": "/images/orang.webp",
  "مقلقل لحم": "/images/mokkal.webp",
  "مطبق": "/images/motabk.webp",
};

function makeJuiceProducts(names, prices, sizes, category) {
  return names.map((name, index) => ({
    id: `${category}-${index}-${name}`,
    name,
    prices: Array.isArray(prices[index]) ? prices[index] : prices,
    sizes,
    category,
    image: productImages[name] || "",
  }));
}

const freshProducts = makeJuiceProducts(
  freshJuices.map((item) => item[0]),
  freshJuices.map((item) => item[1]),
  freshSizes,
  "fresh"
);

const ideaProducts = makeJuiceProducts(
  ideaMixNames,
  ideaMixNames.map(() => [6, 8, 15, 20]),
  ideaSizes,
  "idea"
);

const specialProducts = makeJuiceProducts(
  specialMixNames,
  specialMixNames.map(() => [5, 7, 8, 15, 20]),
  specialSizes,
  "special"
);

const bottleProducts = bottleNames.map((name, index) => ({
  id: `bottle-${index}`,
  name,
  prices: [],
  sizes: [],
  category: "bottle",
  image: "",
}));

const juiceSections = [
  { title: "العصائر الطازجة", subtitle: "انتعاش طبيعي بطعم الفاكهة", products: freshProducts },
  { title: "خلطات فكرة جاهزة", subtitle: "خلطات مميزة بمذاق خاص", products: ideaProducts },
  { title: "الخلطات الخاصة", subtitle: "مزيج من النكهات المنعشة", products: specialProducts },
  { title: "الزجاجات الجاهزة", subtitle: "خلطاتنا المميزة في زجاجات", products: bottleProducts },
];

const foodSections = [
  {
    title: "الأطباق الرئيسية",
    products: ["مطبق", "مقلقل لحم", "بازلاء تونة", "فول حاوة", "لحسة"],
  },
  {
    title: "الشباتي",
    products: [
      "شباتي مقلقل لحم", "شباتي كبده", "شباتي بيض", "شباتي دجاج",
      "شباتي جبن", "شباتي تونه", "شباتي بر", "شباتي بيض وجبن",
      "رطب وكريس بالسمن والعسل", "شباتي ساده",
    ],
  },
  {
    title: "المعجنات والمطبق",
    products: [
      "مطبق لحم", "مطبق خضار", "مطبق جبن سائل", "مطبق جبن مالح",
      "مطبق جبن حلو", "مطبق تونه", "مطبق صحن الديرة", "مطبق نوتيلا",
    ],
  },
  {
    title: "السندوتشات والبرجر",
    products: [
      "زنجر برجر", "برجر لحم", "برجر دجاج", "تورتيلا",
      "زنجر شباتي", "زنجر تورتيلا", "كباب لحم", "فلافل",
      "نقانق", "كباب دجاج", "دجاج مكسيكي", "بطاطس",
    ],
  },
  {
    title: "الأكلات الشعبية والوجبات",
    products: [
      "مقلقل لحم", "مقلقل دجاج", "فول طاوه", "شكشوكه عدني",
      "لحسه", "فاصوليا", "بزاليا تونه", "تونه", "سلته",
      "عقدة دجاج", "معصوب", "عريكه", "شباتي", "مرسى",
    ],
  },
].map((section, sectionIndex) => ({
  ...section,
  products: section.products.map((name, index) => ({
    id: `food-${sectionIndex}-${index}-${name}`,
    name,
    price: [5, 10, 20][index % 3],
    image: productImages[name] || "",
    category: "food",
  })),
}));

function getCurrentPage() {
  const path = window.location.pathname;
  if (path === "/juices") return "juices";
  if (path === "/food") return "food";
  return "home";
}

function ProductCard({ product, onAdd }) {
  const [selectedSize, setSelectedSize] = useState(0);

  const isJuice = product.category !== "food";
  const hasPrice = isJuice
    ? product.prices && product.prices.length > 0
    : Number.isFinite(product.price);

  const sizes = product.sizes || [];
  const prices = product.prices || [];
  const selectedPrice = isJuice ? prices[selectedSize] : product.price;

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {product.image ? (
          <img className="product-image" src={product.image} alt={product.name} loading="lazy" />
        ) : (
          <div className="image-placeholder">
            <span>صحن الديرة</span>
            <small>{product.category === "food" ? "مذاق من الديرة" : "عصائر طازجة"}</small>
          </div>
        )}
      </div>

      <div className="product-info">
        <h3>{product.name}</h3>

        {isJuice && sizes.length > 0 && (
          <div className="size-picker">
            <div className="size-picker-heading">اختر الحجم</div>
            <div className="size-options">
              {sizes.slice(0, prices.length).map((size, index) => (
                <button
                  type="button"
                  key={`${size}-${index}`}
                  className={`size-option ${selectedSize === index ? "selected" : ""}`}
                  onClick={() => setSelectedSize(index)}
                >
                  {size}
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
            <div className="selected-price pending-price">السعر عند الطلب</div>
          )}

          <button
            type="button"
            className="add-button"
            disabled={!hasPrice}
            onClick={() =>
              onAdd({
                ...product,
                size: isJuice ? sizes[selectedSize] : "",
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
        <span className="section-count">{section.products.length} صنف</span>
      </div>

      <div className="products-grid">
        {section.products.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={onAdd} />
        ))}
      </div>
    </section>
  );
}

function Cart({ items, onClose, onChangeQuantity, onRemove, onSend }) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="cart-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <aside className="cart-panel" dir="rtl">
        <div className="cart-header">
          <div>
            <span className="section-kicker">طلبك من عندنا</span>
            <h2>سلة الطلبات</h2>
          </div>
          <button className="close-cart" onClick={onClose} aria-label="إغلاق">×</button>
        </div>

        {items.length === 0 ? (
          <div className="empty-cart">
            <span className="empty-cart-icon">🛒</span>
            <h3>سلتك فارغة حالياً</h3>
            <p>اختر ما تشتهيه من قائمة العصائر والمأكولات.</p>
            <button className="add-button" onClick={onClose}>تصفح القائمة</button>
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
                      <button onClick={() => onChangeQuantity(item.cartId, -1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => onChangeQuantity(item.cartId, 1)}>+</button>
                    </div>
                    <button className="remove-item" onClick={() => onRemove(item.cartId)}>حذف</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-total-row">
                <span>عدد القطع</span><strong>{count}</strong>
              </div>
              <div className="cart-total-row total-price">
                <span>الإجمالي</span><strong>{total} ريال</strong>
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

function Header({ page, cartCount, onCart, onNavigate }) {
  return (
    <header className="site-header">
      <button className="brand" onClick={() => onNavigate("home")} aria-label="الرئيسية">
        <span className="brand-mark">ص</span>
        <span className="brand-copy">
          <strong>صحن الديرة</strong>
          <small>للأكلات الشعبية والوجبات السريعة والعصائر الطازجة</small>
        </span>
      </button>

      <nav className="header-links">
        <button className={page === "juices" ? "active" : ""} onClick={() => onNavigate("juices")}>العصائر</button>
        <button className={page === "food" ? "active" : ""} onClick={() => onNavigate("food")}>المأكولات</button>
      </nav>

      <button className="cart-top-button" onClick={onCart}>
        <span className="cart-symbol">🛒</span>
        <span>طلباتي</span>
        <b>{cartCount}</b>
      </button>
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

  useEffect(() => {
    const handlePopState = () => setPage(getCurrentPage());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  function navigate(nextPage) {
    const path = nextPage === "home" ? "/" : `/${nextPage}`;
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }
    setPage(nextPage);
  }

  function addToCart(product) {
    const cartId = `${product.id}-${product.size || "single"}`;
    setCartItems((current) => {
      const existing = current.find((item) => item.cartId === cartId);
      if (existing) {
        return current.map((item) =>
          item.cartId === cartId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...current, { ...product, cartId, quantity: 1 }];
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
    setCartItems((current) => current.filter((item) => item.cartId !== cartId));
  }

  function sendOrder() {
    if (!cartItems.length) return;

    const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const lines = cartItems.map((item, index) => {
      const sizeText = item.size ? ` - الحجم: ${item.size}` : "";
      return `${index + 1}. ${item.name}${sizeText}\nالكمية: ${item.quantity}\nالسعر: ${item.price} ريال\nالإجمالي: ${item.price * item.quantity} ريال`;
    });

    const message = [
      "السلام عليكم ورحمة الله وبركاته",
      "أرغب بطلب من صحن الديرة:",
      "",
      ...lines,
      "",
      `الإجمالي الكلي: ${total} ريال`,
      "يعطيكم العافية.",
    ].join("\n");

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const isHome = page === "home";
  const isJuices = page === "juices";

  return (
    <div className={`app page-${page}`} dir="rtl">
      <Header
        page={page}
        cartCount={cartCount}
        onCart={() => setCartOpen(true)}
        onNavigate={navigate}
      />

      {isHome ? (
        <main>
          <section className="hero">
            <div className="hero-content">
              <span className="hero-eyebrow">أهلاً وسهلاً بكم في</span>
              <h1>صحن <em>الديرة</em></h1>
              <h2>من قلب الديرة.. مذاق يجمعنا!</h2>
              <p>
                نرحب بكم لتعيشوا تجربة تجمع أصالة المذاق الشعبي،
                وروعة الوجبات السريعة، وانتعاش العصائر الطازجة.
              </p>
              <div className="hero-actions">
                <button className="hero-main-button" onClick={() => navigate("food")}>اكتشف المأكولات</button>
                <button className="hero-outline-button" onClick={() => navigate("juices")}>تصفح العصائر</button>
              </div>
              <div className="hero-note">
                <span>✦</span> جودة نعتز بها.. ومذاق يجمعنا
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-image-main">
                <img src="/images/mokkal.webp" alt="مقلقل لحم" />
              </div>
              <div className="hero-image-juice">
                <img src="/images/orang.webp" alt="عصير برتقال طازج" />
              </div>
              <div className="hero-image-small">
                <img src="/images/motabk.webp" alt="مطبق" />
              </div>
              <span className="hero-stamp">طازج<br />ولذيذ</span>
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
              <button className="main-menu-card food-choice" onClick={() => navigate("food")}>
                <div className="menu-card-image">
                  <img src="/images/mokkal.webp" alt="المأكولات" />
                </div>
                <div className="menu-card-content">
                  <span>مذاق من الديرة</span>
                  <h3>قائمة المأكولات</h3>
                  <p>أكلات شعبية ووجبات سريعة بنكهات ترضي ذوقكم.</p>
                  <strong>تصفح المأكولات <b>←</b></strong>
                </div>
              </button>

              <button className="main-menu-card juice-choice" onClick={() => navigate("juices")}>
                <div className="menu-card-image">
                  <img src="/images/orang.webp" alt="العصائر" />
                </div>
                <div className="menu-card-content">
                  <span>انتعاش كل يوم</span>
                  <h3>قائمة العصائر</h3>
                  <p>عصائر طازجة وخلطات مميزة أُعدّت بعناية.</p>
                  <strong>تصفح العصائر <b>←</b></strong>
                </div>
              </button>
            </div>
          </section>
        </main>
      ) : (
        <main className="full-menu">
          <section className="menu-hero">
            <div className="menu-hero-content">
              <button className="back-home-button" onClick={() => navigate("home")}>← العودة للرئيسية</button>
              <span className="menu-hero-label">{isJuices ? "مشروبات طازجة" : "مذاق من الديرة"}</span>
              <h1>{isJuices ? "قائمة العصائر" : "قائمة المأكولات"}</h1>
              <p>
                {isJuices
                  ? "اكتشفوا تشكيلتنا من العصائر الطازجة والخلطات المميزة."
                  : "تذوقوا أصالة الأكلات الشعبية وتنوع الوجبات المحضرة لكم."}
              </p>
              <span className="menu-hero-line" />
            </div>
            <div className="menu-hero-image">
              <img
                src={isJuices ? "/images/orang.webp" : "/images/mokkal.webp"}
                alt={isJuices ? "عصير طازج" : "وجبة من صحن الديرة"}
              />
            </div>
          </section>

          <div className="menu-sections-wrap">
            {(isJuices ? juiceSections : foodSections).map((section) => (
              <MenuSection key={section.title} section={section} onAdd={addToCart} />
            ))}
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

