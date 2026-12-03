import { unsplash } from "@/lib/images";

/**
 * Content for the visual demo on /services/menu. The restaurants are fictional and every price is a
 * placeholder shown inside a phone mockup: nothing here is a real menu, order or payment.
 */

export type MenuCategory = { id: string; label: string };

export type MenuItem = {
  id: string;
  category: string;
  name: string;
  desc: string;
  /** demo price in EGP */
  price: number;
  image: string;
  tag?: string;
};

export type MenuOption = { id: string; label: string; price: number };

export const demoRestaurant = {
  name: "إمبر جريل",
  nameEn: "EMBER GRILL",
  meta: "برجر وبيتزا على الفحم",
  table: "ترابيزة ١٢",
  cover: unsplash("photo-1709548145082-04d0cde481d4", 700),
};

export const menuCategories: MenuCategory[] = [
  { id: "burgers", label: "برجر" },
  { id: "pizza", label: "بيتزا" },
  { id: "pasta", label: "باستا" },
  { id: "sweets", label: "حلو" },
  { id: "drinks", label: "مشروبات" },
];

const img = (id: string) => unsplash(id, 360);

export const menuItems: MenuItem[] = [
  { id: "smash", category: "burgers", name: "سماش دبل تشيز", desc: "قطعتين لحم، شيدر، صوص البيت", price: 245, image: img("photo-1607013251379-e6eecfffe234"), tag: "الأكثر طلبًا" },
  { id: "classic", category: "burgers", name: "كلاسيك جريل", desc: "لحم مشوي، خس، طماطم، بصل", price: 195, image: img("photo-1571091718767-18b5b1457add") },
  { id: "combo", category: "burgers", name: "كومبو بطاطس", desc: "برجر مع بطاطس مقرمشة", price: 260, image: img("photo-1551782450-a2132b4ba21d") },
  { id: "marg", category: "pizza", name: "مارجريتا", desc: "موتزاريلا وريحان طازة", price: 210, image: img("photo-1621510564330-c87695020b53") },
  { id: "pepper", category: "pizza", name: "بيتزا على الفحم", desc: "عجينة رفيعة وصوص طماطم", price: 235, image: img("photo-1669717879542-65eb286d1b23"), tag: "جديد" },
  { id: "penne", category: "pasta", name: "بيني ألفريدو", desc: "صوص كريمي وفراخ مشوية", price: 185, image: img("photo-1588013273468-315fd88ea34c") },
  { id: "spag", category: "pasta", name: "سباجيتي بولونيز", desc: "لحم مفروم وصوص طماطم", price: 175, image: img("photo-1556761223-4c4282c73f77") },
  { id: "cake", category: "sweets", name: "شوكولاتة كيك", desc: "طبقات شوكولاتة غامقة", price: 120, image: img("photo-1624353365286-3f8d62daad51") },
  { id: "cookie", category: "sweets", name: "كوكيز آيس كريم", desc: "كوكيز سخنة وآيس كريم فانيليا", price: 110, image: img("photo-1551024506-0bccd828d307") },
  { id: "latte", category: "drinks", name: "آيس لاتيه", desc: "إسبريسو ولبن على تلج", price: 85, image: img("photo-1517701550927-30cf4ba1dba5") },
  { id: "spanish", category: "drinks", name: "سبانيش لاتيه", desc: "لبن مكثف وإسبريسو", price: 95, image: img("photo-1461023058943-07fcbe16d735") },
];

export const sizeOptions: MenuOption[] = [
  { id: "single", label: "سينجل", price: 0 },
  { id: "double", label: "دبل", price: 60 },
];

export const extraOptions: MenuOption[] = [
  { id: "cheese", label: "شيدر زيادة", price: 25 },
  { id: "jalapeno", label: "هالابينو", price: 15 },
  { id: "fries", label: "بطاطس جانبية", price: 45 },
];

/** Arabic-Indic digits, as the site's other mockups use */
export const egp = (n: number) => `${n.toLocaleString("ar-EG")} ج.م`;

/* ------------------------------------------------------------------------------------------------
   Brand directions for the customization section: the same service, dressed as three restaurants.
   ------------------------------------------------------------------------------------------------ */

export type MenuTheme = {
  id: string;
  /** decorative Latin label above the phone */
  code: string;
  name: string;
  nameEn: string;
  style: string;
  layout: "list" | "grid" | "feature";
  /** screen colours */
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  radius: string;
  /** font family token for the restaurant name */
  font: "display" | "body" | "latin";
  categories: string[];
  items: { name: string; price: number; image: string }[];
};

export const menuThemes: MenuTheme[] = [
  {
    id: "ember",
    code: "DIR.01 / BOLD",
    name: "إمبر جريل",
    nameEn: "EMBER GRILL",
    style: "جريء وداكن، خط عريض وقائمة سريعة",
    layout: "list",
    bg: "#0f0d0c",
    surface: "#1c1715",
    text: "#fbf3ea",
    muted: "#b8a597",
    accent: "#ff7a2f",
    accentText: "#1a0d05",
    radius: "14px",
    font: "display",
    categories: ["برجر", "بيتزا", "مشروبات"],
    items: [
      { name: "سماش دبل تشيز", price: 245, image: img("photo-1607013251379-e6eecfffe234") },
      { name: "كلاسيك جريل", price: 195, image: img("photo-1571091718767-18b5b1457add") },
      { name: "بيتزا على الفحم", price: 235, image: img("photo-1669717879542-65eb286d1b23") },
    ],
  },
  {
    id: "nour",
    code: "DIR.02 / SOFT",
    name: "كافيه نور",
    nameEn: "NOUR CAFÉ",
    style: "هادي وفاتح، شبكة صور وزوايا ناعمة",
    layout: "grid",
    bg: "#f6f0e6",
    surface: "#ffffff",
    text: "#2b2118",
    muted: "#857463",
    accent: "#5b6b3a",
    accentText: "#ffffff",
    radius: "22px",
    font: "body",
    categories: ["قهوة", "حلو", "فطار"],
    items: [
      { name: "آيس لاتيه", price: 85, image: img("photo-1517701550927-30cf4ba1dba5") },
      { name: "شوكولاتة كيك", price: 120, image: img("photo-1624353365286-3f8d62daad51") },
      { name: "سبانيش لاتيه", price: 95, image: img("photo-1461023058943-07fcbe16d735") },
      { name: "كوكيز آيس كريم", price: 110, image: img("photo-1551024506-0bccd828d307") },
    ],
  },
  {
    id: "azure",
    code: "DIR.03 / PREMIUM",
    name: "أزور",
    nameEn: "AZURE",
    style: "فاخر وسينمائي، صنف بطل وحركة ناعمة",
    layout: "feature",
    bg: "#07090f",
    surface: "#111c33",
    text: "#f4f6fa",
    muted: "#a9b2c3",
    accent: "#66c7ff",
    accentText: "#07090f",
    radius: "18px",
    font: "latin",
    categories: ["Chef", "باستا", "حلو"],
    items: [
      { name: "بيني ألفريدو", price: 185, image: img("photo-1588013273468-315fd88ea34c") },
      { name: "سباجيتي بولونيز", price: 175, image: img("photo-1556761223-4c4282c73f77") },
    ],
  },
];

export const customizationPoints = [
  { title: "لوجو وألوان البراند", body: "كل شاشة بهوية مطعمك، من أول الـ QR لحد تأكيد الطلب." },
  { title: "خطوط وستايل بصري", body: "خط وزوايا وظلال بتعبّر عن شخصية المكان." },
  { title: "تخطيطات مختلفة للمنيو", body: "قائمة سريعة، شبكة صور، أو صنف بطل في الواجهة." },
  { title: "أنيميشن وتفاعلات مخصصة", body: "حركة ناعمة للأقسام والإضافات والسلة." },
  { title: "دومين فرعي أو دومين خاص", body: "المنيو على رابط باسم مطعمك." },
  { title: "تجارب بصرية متقدمة", body: "للمشاريع البريميوم: مشاهد ثلاثية الأبعاد وتجارب أكثر جرأة." },
];
