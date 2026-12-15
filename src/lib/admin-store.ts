/** Browser-only storage for the admin panel (no server needed). */

export type ContactInfo = {
  doctor: string;
  title: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  instagram: string;
  facebook: string;
};
export type Service = { id: string; name: string; description: string };
export type Faq = { id: string; question: string; answer: string };
export type AppointmentRequest = {
  id: string;
  name: string;
  phone: string;
  date: string;
  message: string;
  page: string;
  createdAt: number;
  read: boolean;
};
export type Account = { username: string; password: string };

export const KEYS = {
  contact: "site_admin_contact_v1",
  services: "site_admin_services_v1",
  faqs: "site_admin_faqs_v1",
  requests: "site_admin_requests_v1",
  account: "site_admin_account_v1",
} as const;

export const DEFAULT_CONTACT: ContactInfo = {
  doctor: "Dr. Vanush Karapetyan",
  title: "Plastic Surgeon · Yerevan",
  phone: "+374 94 569212",
  whatsapp: "+374 94 569212",
  email: "",
  address: "Innovative Center of Plastic and Reconstructive Surgery, 58 Abovyan St., Yerevan, Armenia",
  hours: "By appointment · clinic hours 09:00 – 18:00",
  instagram: "https://www.instagram.com/dr.vanush/",
  facebook: "",
};

const SERVICE_NAMES = [
  "Breast Augmentation",
  "Breast Reduction",
  "Breast Lift (Mastopexy)",
  "Ballerina Breast",
  "Abdominoplasty",
  "Lower Body Lift",
  "Liposuction",
  "Lipofilling",
  "Diastasis Repair",
  "Revision Body Surgery",
];
export const DEFAULT_SERVICES: Service[] = SERVICE_NAMES.map((name, i) => ({
  id: `s${i + 1}`,
  name,
  description: "",
}));

export const DEFAULT_FAQS: Faq[] = [
  {
    id: "f1",
    question: "How do I book a consultation with Dr. Vanush Karapetyan?",
    answer: "Write in Instagram Direct, call or message on WhatsApp at +374 94 569212, or fill in the appointment form. The consultation is free.",
  },
  {
    id: "f2",
    question: "Can I do sport after breast augmentation?",
    answer: "Yes. Dr. Vanush recommends returning to sport from the fourth month, especially for exercises that load the upper shoulder girdle.",
  },
  {
    id: "f3",
    question: "Why are drains placed after plastic surgery?",
    answer: "Drains remove blood, tissue fluid and lymph from the operated area, lowering the risk of seromas and hematomas. They are not placed after every operation and are not a sign of complications.",
  },
];

export const DEFAULT_ACCOUNT: Account = { username: "admin", password: "admin123" };

export function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}
