import type { Dict } from "@/i18n/config";

// REVIEW: official Arabic wording must be approved by Saudi K-KEM
const hseEn = {
  meta: {
    title: "HSE Policy",
    description:
      "Saudi K-KEM Environment, Health & Safety (HSE) Policy: our commitment to the health and safety of employees, partners, clients and visitors, and to protecting the environment. Safety is our core value.",
  },
  breadcrumbAbout: "About Us",
  breadcrumbCurrent: "HSE Policy",
  eyebrow: "Policy",
  title: "Environment, Health & Safety (HSE) Policy",
  intro: [
    "We at Saudi K-KEM Engineering Service Company are strongly committed to health and safety of our employees, partners, clients and visitors as well as protection of the environment where our work activities are carried out. Commitment starts from top management downward. Safety is our core value.",
    "We comply with environment, health and safety standards of our clients in order to keep a healthy and safe workplace. In general, we perform the following EHS arrangements:",
  ],
  arrangements: [
    "We conduct regular training related to environment, health and safety to upgrade the knowledge and skills of our employees. We believe that competency is a key to safety.",
    "We develop and implement a recognition program to award our employees who work safely and healthily as well as participate in reporting significant observations and incidents.",
    "We always oblige our employees to follow the Life Saving Rules (LSRs) to avoid personal injuries and property damages.",
    "We identify the hazards before the work starts, assess the risks associated with them and recommend control measures. Work Permits, Job Safety Analysis and Standard Maintenance Procedures are strictly followed.",
    "We do not tolerate any unsafe acts and unsafe conditions that will result in incidents. Appropriate disciplinary actions are implemented in case of non-compliance and violations.",
    "We proactively and reactively monitor the Environment, Health and Safety Key Performance Indicators (KPIs) of our employees for continuous improvement. Any shortcomings detected are immediately corrected. Inspection together with correction equals protection.",
    "We periodically review this policy to stay updated and relevant and communicate to all concerned employees.",
  ],
  qualityCta: "Read our Quality Policy",
  contact: "Contact us",
};

const hseAr: typeof hseEn = {
  meta: {
    title: "سياسة الصحة والسلامة والبيئة",
    description:
      "سياسة الصحة والسلامة والبيئة (HSE) في Saudi K-KEM: التزامنا بصحة وسلامة الموظفين والشركاء والعملاء والزوار، وبحماية البيئة. السلامة قيمتنا الأساسية.",
  },
  breadcrumbAbout: "من نحن",
  breadcrumbCurrent: "سياسة الصحة والسلامة والبيئة",
  eyebrow: "السياسات",
  title: "سياسة الصحة والسلامة والبيئة (HSE)",
  intro: [
    "نحن في Saudi K-KEM Engineering Service Company ملتزمون التزامًا راسخًا بصحة وسلامة موظفينا وشركائنا وعملائنا وزوارنا، وبحماية البيئة في المواقع التي تُنفَّذ فيها أعمالنا. ويبدأ هذا الالتزام من الإدارة العليا وصولًا إلى جميع المستويات. السلامة قيمتنا الأساسية.",
    "نلتزم بمعايير الصحة والسلامة والبيئة المعتمدة لدى عملائنا للحفاظ على بيئة عمل صحية وآمنة. وبصفة عامة، نطبّق الترتيبات التالية في مجال الصحة والسلامة والبيئة:",
  ],
  arrangements: [
    "ننفّذ برامج تدريب منتظمة في مجال البيئة والصحة والسلامة لرفع معارف موظفينا ومهاراتهم. ونؤمن بأن الكفاءة مفتاح السلامة.",
    "نضع وننفّذ برنامجًا للتقدير يكافئ الموظفين الذين يعملون بصورة آمنة وصحية، ويشارك في الإبلاغ عن الملاحظات والحوادث المهمة.",
    "نُلزم موظفينا دائمًا باتباع قواعد حماية الأرواح (LSRs) لتجنّب الإصابات الشخصية والأضرار بالممتلكات.",
    "نحدد المخاطر قبل بدء العمل، ونقيّم ما يرتبط بها من مخاطر، ونوصي بإجراءات الضبط والتحكم. ويُلتزم التزامًا صارمًا بتصاريح العمل وتحليل سلامة الوظائف وإجراءات الصيانة القياسية.",
    "لا نتسامح مع أي أعمال أو ظروف غير آمنة قد تؤدي إلى وقوع حوادث. وتُتخذ الإجراءات التأديبية المناسبة في حالات عدم الامتثال والمخالفات.",
    "نراقب بصورة استباقية وتصحيحية مؤشرات الأداء الرئيسية (KPIs) للبيئة والصحة والسلامة الخاصة بموظفينا بهدف التحسين المستمر، ونصحّح فورًا أي قصور يُرصد. فالفحص مقرونًا بالتصحيح يعني الحماية.",
    "نراجع هذه السياسة دوريًا لضمان حداثتها وملاءمتها، ونعمّمها على جميع الموظفين المعنيين.",
  ],
  qualityCta: "اطّلع على سياسة الجودة",
  contact: "تواصل معنا",
};

const qualityEn = {
  meta: {
    title: "Quality Policy",
    description:
      "Saudi K-KEM Quality Policy: openness in communication, integrity in serving customers, fairness and concern for employees, and responsibility to the communities where we operate.",
  },
  breadcrumbAbout: "About Us",
  breadcrumbCurrent: "Quality Policy",
  eyebrow: "Policy",
  title: "Quality Policy",
  intro:
    "Saudi K-KEM is committed to an operating philosophy based on openness in communication, integrity in serving our customers, fairness and concern for our employees, and responsibility to the communities within which we operate. We are dedicated to creating a profitable business culture that is based on the following principles:",
  principles: [
    {
      title: "Our People",
      paragraphs: [
        "Saudi K-KEM is committed to equality in employment opportunity and rewards, embracing wholeheartedly the cultural diversity within the communities we call home. Our employees’ welfare and interests are foremost throughout all aspects of our business and how we conduct our affairs.",
      ],
      listIntro: "These includes:" as string | undefined,
      list: [
        "Creating and nurturing an environment of success based on honesty and integrity;",
        "Empowerment through training and communication;",
        "Designing and providing a safe and secure work environment.",
      ] as string[] | undefined,
    },
    {
      title: "Our Customers",
      paragraphs: [
        "Customer needs are paramount and represent the highest priority within our business. Our obligation is to proactively seek out and define customer needs and expectations while addressing all requests expeditiously while strive to meet or exceed their needs without creating false expectations.",
      ],
      listIntro: undefined,
      list: undefined,
    },
    {
      title: "Our Communities",
      paragraphs: [
        "Saudi K-KEM is committed to supporting the communities within which we operate. We believe in the practice of social responsibility and encourage similar behavior in our employees and suppliers. We support the conservation of the physical environment and the prevention of pollution at our facilities. We proactively comply with all applicable safety, environmental, legal, and regulatory requirements to which we subscribe.",
      ],
      listIntro: undefined,
      list: undefined,
    },
    {
      title: "Our Quality",
      paragraphs: [
        "Saudi K-KEM is committed to achieving competitive excellence and providing and maintaining our customers with Quality of Services to meet or exceed their expectations by:",
      ],
      listIntro: undefined,
      list: [
        "Complying with all customer, statutory, and regulatory requirements;",
        "Enabling employees to achieve business and professional goals;",
        "Continually improving our QMS and process via QMS;",
        "Extending our QMS practices throughout our supply chain.",
      ],
    },
  ],
  hseCta: "Read our HSE Policy",
  contact: "Contact us",
};

const qualityAr: typeof qualityEn = {
  meta: {
    title: "سياسة الجودة",
    description:
      "سياسة الجودة في Saudi K-KEM: الانفتاح في التواصل، والنزاهة في خدمة العملاء، والإنصاف والاهتمام بالموظفين، والمسؤولية تجاه المجتمعات التي نعمل فيها.",
  },
  breadcrumbAbout: "من نحن",
  breadcrumbCurrent: "سياسة الجودة",
  eyebrow: "السياسات",
  title: "سياسة الجودة",
  intro:
    "تلتزم Saudi K-KEM بفلسفة تشغيلية قائمة على الانفتاح في التواصل، والنزاهة في خدمة عملائنا، والإنصاف والاهتمام بموظفينا، والمسؤولية تجاه المجتمعات التي نعمل فيها. ونحرص على بناء ثقافة عمل مربحة تقوم على المبادئ التالية:",
  principles: [
    {
      title: "موظفونا",
      paragraphs: [
        "تلتزم Saudi K-KEM بتكافؤ الفرص في التوظيف والمكافآت، وتحتضن بكل ترحاب التنوع الثقافي في المجتمعات التي نعدّها وطنًا لنا. ويأتي رفاه موظفينا ومصالحهم في مقدمة اهتماماتنا في جميع جوانب أعمالنا وفي أسلوب إدارتنا لشؤوننا.",
      ],
      listIntro: "ويشمل ذلك:",
      list: [
        "إيجاد بيئة نجاح ورعايتها، قائمة على الأمانة والنزاهة؛",
        "التمكين من خلال التدريب والتواصل؛",
        "تصميم بيئة عمل آمنة ومحمية وتوفيرها.",
      ],
    },
    {
      title: "عملاؤنا",
      paragraphs: [
        "احتياجات العملاء لها الأولوية القصوى وتمثّل أعلى أولويات أعمالنا. ويقع على عاتقنا الالتزام باستباق احتياجات العملاء وتوقعاتهم وتحديدها، والاستجابة لجميع الطلبات بسرعة، والسعي إلى تلبية احتياجاتهم أو تجاوزها دون خلق توقعات غير واقعية.",
      ],
      listIntro: undefined,
      list: undefined,
    },
    {
      title: "مجتمعاتنا",
      paragraphs: [
        "تلتزم Saudi K-KEM بدعم المجتمعات التي نعمل فيها. ونؤمن بممارسة المسؤولية الاجتماعية ونشجّع موظفينا وموردينا على السلوك ذاته. وندعم الحفاظ على البيئة الطبيعية ومنع التلوث في منشآتنا. ونمتثل استباقيًا لجميع متطلبات السلامة والبيئة والمتطلبات النظامية والتنظيمية المعمول بها والتي نلتزم بها.",
      ],
      listIntro: undefined,
      list: undefined,
    },
    {
      title: "جودتنا",
      paragraphs: [
        "تلتزم Saudi K-KEM بتحقيق التميز التنافسي وتقديم خدمات عالية الجودة لعملائنا والحفاظ عليها بما يلبّي توقعاتهم أو يتجاوزها، وذلك من خلال:",
      ],
      listIntro: undefined,
      list: [
        "الامتثال لجميع متطلبات العملاء والمتطلبات النظامية والتنظيمية؛",
        "تمكين الموظفين من تحقيق أهدافهم المهنية وأهداف العمل؛",
        "التحسين المستمر لنظام إدارة الجودة (QMS) وعملياته؛",
        "تعميم ممارسات نظام إدارة الجودة (QMS) على امتداد سلسلة الإمداد.",
      ],
    },
  ],
  hseCta: "اطّلع على سياسة الصحة والسلامة والبيئة",
  contact: "تواصل معنا",
};

export const hsePolicy: Dict<typeof hseEn> = { en: hseEn, ar: hseAr };
export const qualityPolicy: Dict<typeof qualityEn> = { en: qualityEn, ar: qualityAr };
