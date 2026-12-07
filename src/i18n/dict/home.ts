import type { Dict } from "@/i18n/config";

const en = {
  hero: {
    eyebrow: "WE ARE DIFFERENT, HERE TO FULFIL YOUR BUSINESS NEEDS",
    title: "Inspection, integrity and engineering services for critical industrial assets.",
    body: "We combine experienced, certified specialists with advanced inspection technology to help asset owners operate safely, reliably and without unplanned downtime. Our services cover every stage of the asset lifecycle, from NDT and condition monitoring to asset integrity management and engineering consultancy, for refineries, petrochemical plants, power stations, fertilizer plants and drilling operations.",
    explore: "Explore our Services",
    quote: "Request a Quote",
    serviceLinesAria: "Service lines",
    serviceLines: "Our service lines",
  },
  statLabels: ["Years of industrial excellence", "Projects Delivered", "Recorded safe man-hours"],
  countWords: ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"],
  serviceGrid: {
    eyebrow: "What we do",
    titleSuffix: "service lines, one integrated inspection and engineering partner",
    body: "Choose a single discipline or combine them: inspection findings feed integrity decisions, and condition monitoring data guides overhaul scope.",
    bannerTitle: "Technical & inspection services",
    bannerBody: "Don't see your requirement? Tell us the scope and we will confirm how we can support it.",
    browse: "Browse all services",
  },
  trackRecord: {
    eyebrow: "Track record",
    title: "17+ years serving the process industries.",
    body: "Our teams support critical assets across refining, petrochemicals and power.",
    hq: "Headquarters",
    hqValue: "Al Jubail, Eastern Province, Saudi Arabia",
    sectors: [
      { title: "Refineries", text: "Turnaround inspection, RBI, asset integrity and rotating equipment reliability." },
      { title: "Petrochemical plants", text: "Pressure equipment and piping inspection with condition monitoring." },
      { title: "Power plants & transmission", text: "Vibration monitoring and aerial inspection of transmission assets." },
      { title: "Mining industries", text: "Inspection, NDT and condition monitoring of process equipment, piping and structures." },
    ],
  },
  safety: {
    eyebrow: "Safety & compliance",
    title: "Safety is how we measure every job",
    body: "Our people work in some of the most demanding process plants in the industry.",
    hours: "Total recorded safe man-hours",
    commitments: [
      { title: "Safety before schedule", text: "Every job starts with a risk review and a clear plan for working safely on live industrial sites." },
      { title: "Qualified people", text: "Inspection and monitoring work is carried out by trained personnel against recognised qualification schemes." },
      { title: "Documented and traceable", text: "Procedures, results and reports are recorded so clients can audit what was done and why." },
      { title: "Lower-exposure methods", text: "Drone and remote techniques reduce time spent at height and in confined or hard-to-reach areas." },
    ],
    codes: "Codes and standards our services are carried out against",
  },
  careers: {
    eyebrow: "Join us",
    title: "Build your career with Saudi K-KEM",
    body: "Explore current openings in inspection, engineering and technical services.",
    cta: "View open positions",
  },
  clients: {
    eyebrow: "Our clients",
    title: "Trusted by leading energy and petrochemical operators",
    body: "We support leading energy, petrochemical, mining and industrial companies across Saudi Arabia.",
    viewAll: "View all clients",
    label: "Selected clients",
  },
};

const ar: typeof en = {
  hero: {
    eyebrow: "نختلف عن غيرنا، ونحن هنا لتلبية احتياجات أعمالكم",
    title: "خدمات الفحص وسلامة الأصول والهندسة للأصول الصناعية الحيوية.",
    body: "نجمع بين متخصصين ذوي خبرة ومعتمدين وتقنيات فحص متقدمة لمساعدة ملاك الأصول على التشغيل بأمان وموثوقية ودون توقفات غير مخططة. وتغطي خدماتنا جميع مراحل دورة حياة الأصل، من الفحص غير الإتلافي (NDT) ومراقبة الحالة إلى إدارة سلامة الأصول والاستشارات الهندسية، لصالح المصافي ومصانع البتروكيماويات ومحطات الطاقة ومصانع الأسمدة وعمليات الحفر.",
    explore: "استكشف خدماتنا",
    quote: "اطلب عرض سعر",
    serviceLinesAria: "مجالات الخدمة",
    serviceLines: "مجالات خدماتنا",
  },
  statLabels: ["سنوات من التميز الصناعي", "مشروعًا منجزًا", "ساعات عمل آمنة مسجلة"],
  countWords: ["صفر", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة"],
  serviceGrid: {
    eyebrow: "ما نقدمه",
    titleSuffix: "مجالات خدمة، وشريك واحد متكامل في الفحص والهندسة",
    body: "اختر تخصصًا واحدًا أو اجمع بين عدة تخصصات: فنتائج الفحص تدعم قرارات سلامة الأصول، وبيانات مراقبة الحالة توجّه نطاق أعمال الصيانة الشاملة.",
    bannerTitle: "الخدمات الفنية وخدمات الفحص",
    bannerBody: "لم تجد ما تحتاجه؟ أخبرنا بنطاق العمل وسنؤكد لك كيف يمكننا دعمك.",
    browse: "تصفح جميع الخدمات",
  },
  trackRecord: {
    eyebrow: "سجل الإنجازات",
    title: "أكثر من 17 عامًا في خدمة الصناعات التحويلية.",
    body: "تدعم فرقنا الأصول الحيوية في قطاعات التكرير والبتروكيماويات والطاقة.",
    hq: "المقر الرئيسي",
    hqValue: "الجبيل، المنطقة الشرقية، المملكة العربية السعودية",
    sectors: [
      { title: "المصافي", text: "فحص أعمال الإيقاف الدوري، والفحص المبني على المخاطر (RBI)، وسلامة الأصول، وموثوقية المعدات الدوارة." },
      { title: "مصانع البتروكيماويات", text: "فحص معدات الضغط والأنابيب مع مراقبة الحالة." },
      { title: "محطات الطاقة والنقل", text: "مراقبة الاهتزازات والفحص الجوي لأصول النقل." },
      { title: "صناعات التعدين", text: "الفحص والفحص غير الإتلافي (NDT) ومراقبة حالة معدات العمليات والأنابيب والمنشآت." },
    ],
  },
  safety: {
    eyebrow: "الصحة والسلامة والامتثال",
    title: "السلامة هي مقياسنا لكل عمل ننجزه",
    body: "يعمل فريقنا في بعض أكثر المصانع الصناعية تطلبًا في القطاع.",
    hours: "إجمالي ساعات العمل الآمنة المسجلة",
    commitments: [
      { title: "السلامة قبل الجدول الزمني", text: "يبدأ كل عمل بمراجعة للمخاطر وخطة واضحة للعمل بأمان في المواقع الصناعية العاملة." },
      { title: "كوادر مؤهلة", text: "تُنفَّذ أعمال الفحص والمراقبة بواسطة كوادر مدرَّبة وفق برامج تأهيل معترف بها." },
      { title: "توثيق وقابلية للتتبع", text: "تُسجَّل الإجراءات والنتائج والتقارير ليتمكن العملاء من تدقيق ما تم تنفيذه وأسبابه." },
      { title: "أساليب أقل تعريضًا للمخاطر", text: "تقلل تقنيات الطائرات المسيّرة والعمل عن بُعد الوقت المقضي في الأماكن المرتفعة والمغلقة أو صعبة الوصول." },
    ],
    codes: "الأكواد والمعايير التي تُنفَّذ خدماتنا وفقًا لها",
  },
  careers: {
    eyebrow: "انضم إلينا",
    title: "ابنِ مسيرتك المهنية مع Saudi K-KEM",
    body: "استكشف الوظائف المتاحة حاليًا في الفحص والهندسة والخدمات الفنية.",
    cta: "عرض الوظائف الشاغرة",
  },
  clients: {
    eyebrow: "عملاؤنا",
    title: "موضع ثقة كبرى شركات الطاقة والبتروكيماويات",
    body: "ندعم كبرى شركات الطاقة والبتروكيماويات والتعدين والصناعة في أنحاء المملكة العربية السعودية.",
    viewAll: "عرض جميع العملاء",
    label: "نخبة من عملائنا",
  },
};

export const home: Dict<typeof en> = { en, ar };
