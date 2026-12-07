import type { Dict } from "@/i18n/config";

const en = {
  meta: {
    title: "Products",
    description:
      "Spring supports, expansion joints and snubbers (PT&P), online condition monitoring devices (Smart Plant Solutions), and NDT equipment and accessories from Saudi K-KEM.",
  },
  listSchemaName: "Saudi K-KEM product lines",
  eyebrow: "Products",
  h1: "Products for inspection, integrity and reliability",
  intro: "Piping supports, online monitoring devices and NDT equipment for industrial plants.",
  requestQuoteCap: "Request a Quote",
  requestQuote: "Request a quote",
  viewDetails: "View details",
  needSpecific: "Need something specific?",
  needSpecificText: "Send us your specification, drawings or data sheet and our team will respond with a quotation.",
  detail: {
    breadcrumbAria: "Breadcrumb",
    products: "Products",
    allProducts: "All products",
    productRange: "Product range",
    completeRange: "Complete piping range",
    completeRangeText: "Every product family available through PT&P, with quotes by family.",
    quoteFamily: "Request a quote for this family",
    readyTitle: "Ready to request a quotation?",
    readyText: "Tell us the items, sizes and quantities and our team will respond with a quotation.",
    otherLines: "Other product lines",
  },
};

// REVIEW: Arabic marketing wording to be approved by Saudi K-KEM
const ar: typeof en = {
  meta: {
    title: "المنتجات",
    description:
      "دعامات نابضية ووصلات تمدد ومثبطات صدمات (PT&P)، وأجهزة مراقبة الحالة عبر الإنترنت (Smart Plant Solutions)، ومعدات وملحقات الفحص غير الإتلافي (NDT) من Saudi K-KEM.",
  },
  listSchemaName: "خطوط منتجات Saudi K-KEM",
  eyebrow: "المنتجات",
  h1: "منتجات للفحص وسلامة الأصول والموثوقية",
  intro: "دعامات للأنابيب وأجهزة مراقبة عبر الإنترنت ومعدات الفحص غير الإتلافي (NDT) للمنشآت الصناعية.",
  requestQuoteCap: "اطلب عرض سعر",
  requestQuote: "اطلب عرض سعر",
  viewDetails: "عرض التفاصيل",
  needSpecific: "تحتاج إلى منتج محدد؟",
  needSpecificText: "أرسل إلينا المواصفات أو المخططات أو ورقة البيانات وسيرد عليك فريقنا بعرض سعر.",
  detail: {
    breadcrumbAria: "مسار التنقل",
    products: "المنتجات",
    allProducts: "جميع المنتجات",
    productRange: "نطاق المنتجات",
    completeRange: "نطاق الأنابيب الكامل",
    completeRangeText: "جميع عائلات المنتجات المتوفرة عبر PT&P مع إمكانية طلب عرض سعر لكل عائلة.",
    quoteFamily: "اطلب عرض سعر لهذه العائلة",
    readyTitle: "هل أنت مستعد لطلب عرض سعر؟",
    readyText: "أخبرنا بالأصناف والمقاسات والكميات وسيرد عليك فريقنا بعرض سعر.",
    otherLines: "خطوط منتجات أخرى",
  },
};

export const productsPage: Dict<typeof en> = { en, ar };
