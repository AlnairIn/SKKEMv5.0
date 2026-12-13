import type { Dict } from "@/i18n/config";

// REVIEW: Arabic company wording should be approved by Saudi K-KEM before launch.
const en = {
  meta: {
    title: "About Us",
    description:
      "Saudi K-KEM Engineering Service Company: a reliable resource for NDT, inspection and asset integrity management, headquartered in Al Jubail, Saudi Arabia.",
  },
  address: "Al Jubail, Eastern Province, Saudi Arabia",
  hero: {
    eyebrow: "WE ARE DIFFERENT, HERE TO FULFIL YOUR BUSINESS NEEDS. ",
    title: "A reliable resource for NDT, inspection and asset integrity management",
    headquarteredIn: "Headquartered in",
    afterAddress: ", we help asset owners inspect, understand and maintain critical plant equipment.",
    contact: "Contact us",
    profile: "Company profile (PDF)",
  },
  overview: {
    title: "Corporate overview",
    p1After:
      "provides non-destructive testing (NDT), inspection and asset integrity management to the oil, gas, petrochemical and power plant industries, mainly in Saudi Arabia, supported by a worldwide network of specialists.",
    p2: "Our qualified personnel, quality standards and up-to-date inspection equipment help clients improve equipment integrity, quality and efficiency, support safe working conditions and reduce the impact of industry on the environment.",
  },
  statLabels: ["Years of industrial excellence", "Projects Delivered", "Recorded safe man-hours"],
  vision: {
    title: "Our vision",
    text: "To be the inspection and engineering partner asset owners trust first, built on integrity, professionalism and teamwork.",
  },
  missionTitle: "Our mission",
  mission: [
    "Bring new and proven inspection techniques to our clients' plants",
    "Ensure client satisfaction through strong commitment and high quality across projects",
    "Maintain a competent, highly skilled workforce",
    "Promote Saudization",
  ],
  whatWeDo: {
    title: "What we do",
    text: "Six service lines span the asset lifecycle, from inspection and integrity management to condition monitoring, engineering and site safety.",
  },
  hseTitle: "HSE policy",
  hse: [
    "Safety is our core value, set from the top down",
    "Regular EHS training: competency is a key to safety",
    "Hazard identification and risk assessment before work, with work permits and job safety analyses",
    "Mandatory adherence to Life Saving Rules",
    "Zero tolerance for unsafe acts and conditions",
    "Ongoing monitoring of EHS KPIs and prompt correction",
  ],
  hseCta: "Read our HSE Policy",
  qualityTitle: "Quality policy",
  quality: [
    { title: "Our people", text: "Equal employment opportunity, employee welfare first, honest communication, training and a safe, secure workplace." },
    { title: "Our customers", text: "Customer needs are paramount: we aim to anticipate them and meet or exceed them without overpromising." },
    { title: "Our communities", text: "Support for the communities where we operate, social responsibility, pollution prevention and compliance with safety, environmental and legal requirements." },
    { title: "Our quality", text: "Meeting customer, statutory and regulatory requirements and continually improving our quality management system across the supply chain." },
  ],
  qualityCta: "Read our Quality Policy",
  clients: {
    eyebrow: "Our clients",
    title: "Major clients",
    text: "We serve leading energy, petrochemical, mining and industrial companies across Saudi Arabia.",
    label: "Major clients",
  },
  partners: { title: "Our partners", label: "Partners" },
};

const ar: typeof en = {
  meta: {
    title: "من نحن",
    description:
      "Saudi K-KEM Engineering Service Company: مرجع موثوق في الفحص غير الإتلافي (NDT) والفحص والتفتيش وإدارة سلامة الأصول، ومقرها الرئيسي في الجبيل بالمملكة العربية السعودية.",
  },
  address: "الجبيل، المنطقة الشرقية، المملكة العربية السعودية",
  hero: {
    eyebrow: "نختلف عن غيرنا، ونحن هنا لتلبية احتياجات أعمالكم.",
    title: "مرجع موثوق في الفحص غير الإتلافي (NDT) والفحص والتفتيش وإدارة سلامة الأصول",
    headquarteredIn: "يقع مقرنا الرئيسي في",
    afterAddress: "، ونساعد ملّاك الأصول على فحص معدات المصانع الحيوية وفهم حالتها والحفاظ عليها.",
    contact: "تواصل معنا",
    profile: "نبذة عن الشركة (PDF)",
  },
  overview: {
    title: "نظرة عامة على الشركة",
    p1After:
      "تقدّم خدمات الفحص غير الإتلافي (NDT) والفحص والتفتيش وإدارة سلامة الأصول لقطاعات النفط والغاز والبتروكيماويات ومحطات الطاقة، وخاصة في المملكة العربية السعودية، بدعم من شبكة عالمية من المتخصصين.",
    p2: "تسهم كوادرنا المؤهلة ومعايير الجودة لدينا ومعدات الفحص الحديثة في مساعدة عملائنا على تحسين سلامة المعدات وجودتها وكفاءتها، ودعم بيئات العمل الآمنة، والحدّ من أثر الأنشطة الصناعية على البيئة.",
  },
  statLabels: ["سنوات من التميز الصناعي", "مشروع منجز", "ساعات عمل آمنة مسجّلة"],
  vision: {
    title: "رؤيتنا",
    text: "أن نكون شريك الفحص والهندسة الذي يضعه ملّاك الأصول في المقام الأول، استنادًا إلى النزاهة والاحترافية وروح الفريق.",
  },
  missionTitle: "مهمتنا",
  mission: [
    "تقديم تقنيات فحص حديثة ومثبتة إلى مصانع عملائنا",
    "تحقيق رضا العملاء من خلال الالتزام الراسخ والجودة العالية في جميع المشاريع",
    "الحفاظ على كوادر كفؤة وعالية المهارة",
    "تمكين الكوادر الوطنية",
  ],
  whatWeDo: {
    title: "ما نقدمه",
    text: "ست خطوط خدمات تغطي دورة حياة الأصول، بدءًا من الفحص وإدارة السلامة، مرورًا بمراقبة الحالة والهندسة، وصولًا إلى السلامة في المواقع.",
  },
  hseTitle: "سياسة الصحة والسلامة والبيئة",
  hse: [
    "السلامة قيمتنا الأساسية، ويبدأ الالتزام بها من أعلى الهرم الإداري",
    "تدريب منتظم على الصحة والسلامة والبيئة: الكفاءة مفتاح السلامة",
    "تحديد المخاطر وتقييمها قبل بدء العمل، مع تصاريح العمل وتحليل سلامة الوظائف",
    "الالتزام الإلزامي بقواعد حماية الأرواح",
    "عدم التسامح مطلقًا مع الأعمال والظروف غير الآمنة",
    "المتابعة المستمرة لمؤشرات الأداء الرئيسية للصحة والسلامة والبيئة والمعالجة الفورية للملاحظات",
  ],
  hseCta: "اطّلع على سياسة الصحة والسلامة والبيئة",
  qualityTitle: "سياسة الجودة",
  quality: [
    { title: "موظفونا", text: "تكافؤ فرص التوظيف، وتقديم رفاهية الموظفين أولًا، والتواصل الصادق، والتدريب، وبيئة عمل آمنة ومحمية." },
    { title: "عملاؤنا", text: "احتياجات العملاء لها الأولوية القصوى: نسعى إلى استباقها وتلبيتها أو تجاوزها دون وعود مبالغ فيها." },
    { title: "مجتمعاتنا", text: "دعم المجتمعات التي نعمل فيها، والمسؤولية الاجتماعية، ومنع التلوث، والامتثال لمتطلبات السلامة والبيئة والمتطلبات النظامية." },
    { title: "جودتنا", text: "الوفاء بمتطلبات العملاء والمتطلبات النظامية والتنظيمية، والتحسين المستمر لنظام إدارة الجودة لدينا عبر سلسلة الإمداد." },
  ],
  qualityCta: "اطّلع على سياسة الجودة",
  clients: {
    eyebrow: "عملاؤنا",
    title: "أبرز عملائنا",
    text: "نخدم شركات رائدة في قطاعات الطاقة والبتروكيماويات والتعدين والصناعة في مختلف أنحاء المملكة العربية السعودية.",
    label: "أبرز العملاء",
  },
  partners: { title: "شركاؤنا", label: "الشركاء" },
};

export const about: Dict<typeof en> = { en, ar };
