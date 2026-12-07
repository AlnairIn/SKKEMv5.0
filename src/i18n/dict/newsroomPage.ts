import type { Dict } from "@/i18n/config";

const en = {
  meta: {
    title: "Newsroom & Media Center",
    description:
      "Latest corporate announcements, project milestones, industry exhibitions and technical updates from Saudi K-KEM Engineering.",
  },
  eyebrow: "Newsroom",
  h1: "Newsroom & Media Center",
  intro: "Latest corporate announcements, project milestones, industry exhibitions, and technical updates from Saudi K-KEM",
  mediaTitle: "Media & PR inquiries",
  mediaText: "For press releases, interviews, images or company information, contact our team.",
  browser: {
    filterAria: "Filter news by category",
    all: "All",
    shown: (n: number) => `${n} ${n === 1 ? "article" : "articles"} shown`,
    empty: "No articles in this category yet.",
    readFull: "Read Full Release",
    readMore: "Read More",
  },
  article: {
    breadcrumbAria: "Breadcrumb",
    home: "Home",
    newsroom: "Newsroom",
    imageAlt: "Saudi K-KEM News",
    back: "Back to Newsroom",
    mediaContact: "Media contact:",
    related: "Related news",
  },
  share: {
    group: "Share this article",
    share: "Share",
    linkedin: "Share on LinkedIn",
    x: "Share on X",
    facebook: "Share on Facebook",
    linkCopied: "Link copied",
    copyLink: "Copy link",
    copiedStatus: "Link copied to clipboard",
    promptCopy: "Copy this link:",
  },
};

const ar: typeof en = {
  meta: {
    title: "المركز الإعلامي",
    description: "أحدث الإعلانات المؤسسية وإنجازات المشاريع والمعارض الصناعية والمستجدات الفنية من Saudi K-KEM Engineering.",
  },
  eyebrow: "المركز الإعلامي",
  h1: "المركز الإعلامي",
  intro: "أحدث الإعلانات المؤسسية وإنجازات المشاريع والمعارض الصناعية والمستجدات الفنية من Saudi K-KEM",
  mediaTitle: "الاستفسارات الإعلامية والعلاقات العامة",
  mediaText: "للحصول على البيانات الصحفية أو إجراء المقابلات أو طلب الصور ومعلومات الشركة، تواصل مع فريقنا.",
  browser: {
    filterAria: "تصفية الأخبار حسب الفئة",
    all: "الكل",
    shown: (n: number) => (n === 1 ? "يتم عرض مقال واحد" : n === 2 ? "يتم عرض مقالين" : `يتم عرض ${n} مقالات`),
    empty: "لا توجد مقالات في هذه الفئة حتى الآن.",
    readFull: "اقرأ البيان كاملاً",
    readMore: "اقرأ المزيد",
  },
  article: {
    breadcrumbAria: "مسار التنقل",
    home: "الرئيسية",
    newsroom: "المركز الإعلامي",
    imageAlt: "أخبار Saudi K-KEM",
    back: "العودة إلى المركز الإعلامي",
    mediaContact: "للتواصل الإعلامي:",
    related: "أخبار ذات صلة",
  },
  share: {
    group: "شارك هذا المقال",
    share: "مشاركة",
    linkedin: "المشاركة على LinkedIn",
    x: "المشاركة على X",
    facebook: "المشاركة على Facebook",
    linkCopied: "تم نسخ الرابط",
    copyLink: "نسخ الرابط",
    copiedStatus: "تم نسخ الرابط إلى الحافظة",
    promptCopy: "انسخ هذا الرابط:",
  },
};

export const newsroomPage: Dict<typeof en> = { en, ar };
