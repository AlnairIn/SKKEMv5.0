import type { Dict } from "@/i18n/config";

const en = {
  metaTitle: "Services",
  metaDescription:
    "NDT and inspection, engineering and asset management consultancy, vibration and condition monitoring, drone inspection and rotating equipment support from Saudi K-KEM.",
  eyebrow: "Services",
  title: "Inspection, integrity and reliability services",
  intro: (count: string) =>
    `${count} service lines covering more than 67 technical and inspection services for refineries, petrochemical and power plants.`,
  tenderTitle: "Have a scope of work or tender?",
  tenderBody: "Send it to us and we will respond with a proposal.",
  rfp: "Request RFP / Quote",
  // card + detail
  learnMore: "Learn more",
  breadcrumbAria: "Breadcrumb",
  allServices: "All services",
  overview: "Overview",
  capabilities: "Key capabilities",
  included: "Services included",
  applications: "Typical applications",
  standards: "Codes & standards",
  industries: "Industries served",
  readyTitle: "Ready to discuss your scope?",
  readyBody: "Send us your RFP or requirements and we will respond with a proposal.",
  related: "Related services",
};

const ar: typeof en = {
  metaTitle: "الخدمات",
  metaDescription:
    "الفحص غير الإتلافي (NDT) والفحص، والاستشارات الهندسية وإدارة الأصول، ومراقبة الاهتزازات والحالة، والفحص بالطائرات المسيّرة، ودعم المعدات الدوارة من Saudi K-KEM.",
  eyebrow: "الخدمات",
  title: "خدمات الفحص وسلامة الأصول والموثوقية",
  intro: (count: string) =>
    `${count} مجالات خدمة تغطي أكثر من 67 خدمة فنية وخدمة فحص للمصافي ومصانع البتروكيماويات ومحطات الطاقة.`,
  tenderTitle: "هل لديكم نطاق عمل أو مناقصة؟",
  tenderBody: "أرسلوها إلينا وسنرد عليكم بعرض.",
  rfp: "طلب عرض / عرض سعر (RFP)",
  learnMore: "اعرف المزيد",
  breadcrumbAria: "مسار التنقل",
  allServices: "جميع الخدمات",
  overview: "نظرة عامة",
  capabilities: "القدرات الرئيسية",
  included: "الخدمات المشمولة",
  applications: "التطبيقات المعتادة",
  standards: "الأكواد والمعايير",
  industries: "القطاعات التي نخدمها",
  readyTitle: "هل أنتم مستعدون لمناقشة نطاق عملكم؟",
  readyBody: "أرسلوا إلينا طلب العرض (RFP) أو متطلباتكم وسنرد عليكم بعرض.",
  related: "خدمات ذات صلة",
};

export const servicePages: Dict<typeof en> = { en, ar };
