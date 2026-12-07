/**
 * Arabic overlay of src/lib/vendor-registration.ts (display text only; payload keys and values stay English).
 * REVIEW: wording to be approved by a native Arabic speaker / Saudi K-KEM Procurement.
 */
export type VendorFieldAr = {
  label?: string;
  hint?: string;
  /** placeholder of the `${key}_Ref` field */
  refPlaceholder?: string;
  companion?: { placeholder?: string; label?: string };
};

export const vendorGroupsAr: Record<string, { title: string; description?: string; fields: Record<string, VendorFieldAr> }> = {
  approvals: {
    title: "الاعتمادات ونطاق العمل",
    fields: {
      ProductsOrServices: { label: "المنتجات / الخدمات التي توردونها" },
      IndustriesSupplied: { label: "القطاعات التي تخدمونها" },
      ApprovedByAramco: { label: "هل أنتم مورّد معتمد لدى Saudi Aramco؟", companion: { placeholder: "رقم المورّد لدى Aramco" } },
      ApprovedBySabic: { label: "هل أنتم مورّد معتمد لدى SABIC؟", companion: { placeholder: "رقم المورّد لدى SABIC" } },
      OtherApproval: { label: "اعتمادات جهات أخرى", hint: "اعتمادات شركات أو جهات حكومية أخرى" },
      ApprovalDetails: { label: "تفاصيل الاعتماد", hint: "الجهة ورقم الاعتماد وفترة السريان" },
    },
  },
  "service-hse": {
    title: "الصحة والسلامة والبيئة: مقدمو الخدمات",
    description: "يُستكمل هذا القسم إذا كنتم تقدمون خدمات أو توفرون عمالة.",
    fields: {
      Service_ISO45001: { label: "حاصل على شهادة ISO 45001" },
      Service_SafetyManual: { label: "دليل السلامة" },
      Service_SafetyPolicy: { label: "سياسة السلامة" },
      Service_SafetyTraining: { label: "برنامج التدريب على السلامة" },
      Service_HSEOfficer: { label: "مسؤول صحة وسلامة وبيئة متفرغ", companion: { placeholder: "في حال نعم، كم عدد الأشخاص؟" } },
    },
  },
  equipment: {
    title: "الصحة والسلامة والبيئة: المعدات والمرافق",
    description: "يُستكمل هذا القسم إذا كنتم تورّدون معدات أو تشغّلون منشأة.",
    fields: {
      Equip_ISO45001: { label: "حاصل على شهادة ISO 45001" },
      Equip_HandlingManual: { label: "دليل مناولة المعدات" },
      Equip_SafetyStandard: { label: "معيار سلامة المعدات" },
      Equip_ServiceCenter: { label: "مركز خدمة", companion: { placeholder: "في حال نعم، يرجى إدخال رقم التواصل" } },
      Equip_ServiceCenter_Loc: { label: "موقع مركز الخدمة" },
    },
  },
  quality: {
    title: "الجودة وأنظمة الإدارة",
    fields: {
      Mgmt_ISO9001: { label: "حاصل على شهادة ISO 9001" },
      Mgmt_QualityManual: { label: "دليل الجودة" },
      Mgmt_QualityPolicy: { label: "سياسة الجودة" },
      Mgmt_OtherCertPolicy: { label: "شهادات أخرى" },
      Mgmt_SOP: { label: "إجراءات التشغيل القياسية" },
    },
  },
  "local-content": {
    title: "المحتوى المحلي",
    fields: {
      LocalContent_Cert: { label: "شهادة المحتوى المحلي" },
      LocalContent_Pct: { label: "نسبة المحتوى المحلي", hint: "مثال: 55", companion: { placeholder: "تاريخ الانتهاء", label: "تاريخ انتهاء شهادة المحتوى المحلي" } },
    },
  },
  saudization: {
    title: "السعودة",
    fields: {
      Saudization_Cert: { label: "شهادة السعودة" },
      Saudization_Pct: { label: "نسبة السعودة", hint: "مثال: 55", companion: { placeholder: "تاريخ الانتهاء", label: "تاريخ انتهاء شهادة السعودة" } },
    },
  },
  commercial: {
    title: "البيانات التجارية والمصرفية",
    description: "جميع الحقول مطلوبة باستثناء رقم الآيبان (IBAN).",
    fields: {
      PaymentTerms: { label: "شروط الدفع", hint: "مثال: صافي 60 يوماً" },
      BenName: { label: "اسم المستفيد" },
      BankName: { label: "اسم البنك" },
      BankIBAN: { label: "رقم الآيبان (IBAN)", hint: "مثال: SA00 0000 0000 0000 0000 0000" },
      BankAcc: { label: "رقم الحساب" },
      BankSwiftCode: { label: "رمز SWIFT" },
      BankAdd: { label: "عنوان البنك" },
    },
  },
  signoff: {
    title: "الاعتماد والتوقيع",
    fields: { PreparedBy_Supplier: { label: "مقدّم النموذج (الاسم والمنصب)" } },
  },
};

export const vendorDocSlotsAr: Record<string, string> = {
  CR: "شهادة السجل التجاري (CR)",
  VAT: "شهادة ضريبة القيمة المضافة (VAT)",
  NationalAddress: "العنوان الوطني",
  IBAN: "شهادة الآيبان البنكية (IBAN)",
  ISO: "شهادات ISO",
  Other: "الملف التعريفي للشركة ومستندات داعمة أخرى",
};

export const businessTypesAr: Record<string, string> = {
  Manufacturer: "مصنّع",
  "Distributor / Trader": "موزّع / تاجر",
  "Service provider": "مقدّم خدمات",
  Contractor: "مقاول",
  Consultant: "استشاري",
  Other: "أخرى",
};

export const certificateLabelsAr: Record<string, string> = {
  "Local content": "المحتوى المحلي",
  Saudization: "السعودة",
};
