import type { Dict } from "@/i18n/config";

const en = {
  metaTitle: "Careers",
  metaDescription: "Join Saudi K-KEM. Explore current job openings in engineering, inspection and technical services.",
  eyebrow: "Careers",
  title: "Join our team",
  intro: "Explore current career opportunities at Saudi K-KEM",
  openings: "Current openings",
  iframeTitle: "Saudi K-KEM job openings",
};

const ar: typeof en = {
  metaTitle: "الوظائف",
  metaDescription: "انضموا إلى Saudi K-KEM. اطلعوا على الوظائف الشاغرة حاليًا في الهندسة والفحص والخدمات الفنية.",
  eyebrow: "الوظائف",
  title: "انضموا إلى فريقنا",
  intro: "اطلعوا على الفرص الوظيفية المتاحة حاليًا في Saudi K-KEM",
  openings: "الوظائف الشاغرة حاليًا",
  iframeTitle: "الوظائف الشاغرة في Saudi K-KEM",
};

export const careers: Dict<typeof en> = { en, ar };
