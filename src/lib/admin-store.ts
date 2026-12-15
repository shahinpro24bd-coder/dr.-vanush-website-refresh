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
  status?: string;
  notes?: string;
  followUp?: string;
};
export const REQUEST_STATUSES = ["new", "contacted", "booked", "came", "cancelled", "done"] as const;
/** Requests saved by the public form carry only `read`; the status is derived until one is chosen. */
export const requestStatus = (r: AppointmentRequest) => r.status ?? (r.read ? "contacted" : "new");
export type Account = { username: string; password: string };

export const KEYS = {
  contact: "site_admin_contact_v1",
  services: "site_admin_services_v1",
  faqs: "site_admin_faqs_v1",
  requests: "site_admin_requests_v1",
  account: "site_admin_account_v1",
  patients: "site_admin_patients_v1",
  operations: "site_admin_operations_v1",
  invoices: "site_admin_invoices_v1",
} as const;

/** Site picture slot shown beside each default procedure in the Services tab. */
export const SERVICE_IMAGE_SLOTS = [
  "service-protez", "service-diz-kalca", "service-artroskopi", "service-omuz-dirsek", "service-ayak-bilek",
  "service-omurga", "service-deformite", "service-boy-uzatma", "service-tumor", "service-cocuk",
];
export const CONTENT_KEY = "site_local_content_v1";
export type LocalContent = { langs: Record<string, Record<string, string>>; images: Record<string, string> };
export function readContent(): LocalContent {
  const parsed = load<Partial<LocalContent> | null>(CONTENT_KEY, null);
  return { langs: parsed?.langs ?? {}, images: parsed?.images ?? {} };
}
export function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });
}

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

const SERVICE_LIST: [string, string][] = [
  ["Breast Augmentation", "Implants chosen by indication — for your anatomy, proportions and the result you want."],
  ["Breast Reduction", "Reduction mammoplasty: less weight and volume, and a breast reshaped in proportion to the body."],
  ["Breast Lift (Mastopexy)", "Lifting and reshaping the breast — with small implants or without them, depending on indications."],
  ["Ballerina Breast", "A natural breast with harmonious contours and moderate volume instead of maximum size."],
  ["Abdominoplasty", "Removes excess abdominal skin and tissue, the skin-fat apron and laxity of the abdominal wall."],
  ["Lower Body Lift", "One operation for the abdomen, flanks, buttocks and back — excess skin removed around the body."],
  ["Liposuction", "Contouring of local fat deposits — performed only for patients without excess weight."],
  ["Lipofilling", "Your own fat used to add volume and refine contours, often combined with another operation."],
  ["Diastasis Repair", "Diastasis of the rectus muscles does not close on its own — it is fully sutured in abdominoplasty."],
  ["Revision Body Surgery", "Correction after previous operations — planned individually around scars and changed anatomy."],
];
export const DEFAULT_SERVICES: Service[] = SERVICE_LIST.map(([name, description], i) => ({ id: `s${i + 1}`, name, description }));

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
