import { useEffect, useState, type FormEvent } from "react";
import {
  BarChart3, Building2, CalendarCheck, CalendarClock, ExternalLink, HelpCircle, Home, Inbox, Info, KeyRound, LayoutGrid,
  Mail, Pencil, Phone, Plus, ReceiptText, Stethoscope, Trash2, Upload, UserCog, UserPlus, Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  CONTENT_KEY, DEFAULT_ACCOUNT, DEFAULT_CONTACT, DEFAULT_FAQS, DEFAULT_SERVICES, KEYS, REQUEST_STATUSES, SERVICE_IMAGE_SLOTS,
  fileToDataUrl, load, newId, readContent, requestStatus, save,
  type Account, type AppointmentRequest, type ContactInfo, type Faq, type Service,
} from "@/lib/admin-store";
import { Invoices, Operations, Patients, Reports } from "./Business";
import { btn, btnSm, control, controlSm, heading, label, light, outlineDanger, outlineLight, outlinePrimary, panel, primary } from "./ui";

type Tab = "dashboard" | "requests" | "patients" | "operations" | "invoices" | "reports" | "contact" | "services" | "faqs" | "account";

export const EDITABLE_PAGES = [
  { slug: "index", label: "Home", desc: "Hero, about the doctor, videos, procedures, real cases", icon: Home },
  { slug: "about", label: "About", desc: "The doctor's story and approach", icon: Info },
  { slug: "service", label: "Procedures", desc: "All procedures overview", icon: Stethoscope },
  { slug: "appoinment", label: "Appointment", desc: "Booking page and its texts", icon: CalendarCheck },
  { slug: "contact", label: "Contact", desc: "Contact details and form", icon: Mail },
] as const;

const contactFields: [keyof ContactInfo, string][] = [
  ["doctor", "Doctor name"], ["title", "Title"], ["phone", "Phone (shown)"], ["whatsapp", "WhatsApp number"], ["email", "Email"],
  ["address", "Address"], ["hours", "Working hours"], ["instagram", "Instagram link"], ["facebook", "Facebook link"],
];

export function AdminDashboard({ onEditPage, onSignOut }: { onEditPage: (slug: string) => void; onSignOut: () => void }) {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [contact, setContact] = useState<ContactInfo>(DEFAULT_CONTACT);
  const [services, setServices] = useState<Service[]>(DEFAULT_SERVICES);
  const [faqs, setFaqs] = useState<Faq[]>(DEFAULT_FAQS);
  const [requests, setRequests] = useState<AppointmentRequest[]>([]);
  const [images, setImages] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setContact({ ...DEFAULT_CONTACT, ...load(KEYS.contact, {}) });
    setServices(load(KEYS.services, DEFAULT_SERVICES));
    setFaqs(load(KEYS.faqs, DEFAULT_FAQS));
    setRequests(load<AppointmentRequest[]>(KEYS.requests, []).sort((a, b) => b.createdAt - a.createdAt));
    setImages(readContent().images);
  }, []);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const touch = () => setDirty(true);

  const saveAll = () => {
    try {
      save(KEYS.contact, contact);
      save(KEYS.services, services);
      save(KEYS.faqs, faqs.filter((f) => f.question.trim()));
      save(CONTENT_KEY, { ...readContent(), images });
    } catch { toast.error("Could not save: browser storage is full."); return; }
    setDirty(false);
    toast.success("Saved! Changes are stored in this browser.");
  };

  const upload = async (slot: string, file: File) => {
    if (file.size > 1_500_000) { toast.error("Upload failed: the image is larger than 1.5 MB."); return; }
    const url = await fileToDataUrl(file).catch(() => "");
    if (!url) { toast.error("Upload failed: could not read the image."); return; }
    setImages((i) => ({ ...i, [slot]: url }));
    touch();
    toast.success("Image uploaded — click Save to publish.");
  };

  const signOut = () => { if (!dirty || confirm("You have unsaved changes. Sign out anyway?")) onSignOut(); };

  const writeRequests = (next: AppointmentRequest[]) => { setRequests(next); save(KEYS.requests, next); };
  const updateRequest = (id: string, patch: Partial<AppointmentRequest>) => { writeRequests(requests.map((x) => (x.id === id ? { ...x, ...patch } : x))); };
  const savePatient = (r: AppointmentRequest) => {
    save(KEYS.patients, [{ id: newId(), createdAt: new Date().toISOString(), name: r.name, phone: r.phone, notes: r.message ? `From request: ${r.message}` : "" }, ...load<unknown[]>(KEYS.patients, [])]);
    toast.success("Added to patients");
  };
  const deleteRequest = (id: string) => { if (confirm("Delete this request?")) writeRequests(requests.filter((x) => x.id !== id)); };

  const newCount = requests.filter((r) => requestStatus(r) === "new").length;
  const tabs: [Tab, string, typeof Home][] = [
    ["dashboard", "Dashboard", LayoutGrid],
    ["requests", `Appointment Requests${newCount ? ` (${newCount})` : ""}`, Inbox],
    ["patients", "Patients", Users],
    ["operations", "Operations", CalendarClock],
    ["invoices", "Invoices", ReceiptText],
    ["reports", "Reports", BarChart3],
    ["contact", "Contact Info", Building2],
    ["services", "Procedures", Stethoscope],
    ["faqs", "FAQs", HelpCircle],
    ["account", "Account", UserCog],
  ];
  const editService = (i: number, patch: Partial<Service>) => { setServices(services.map((x, j) => (j === i ? { ...x, ...patch } : x))); touch(); };
  const editFaq = (i: number, patch: Partial<Faq>) => { setFaqs(faqs.map((x, j) => (j === i ? { ...x, ...patch } : x))); touch(); };
  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <div lang="en" dir="ltr" className="min-h-dvh bg-admin-canvas text-foreground">
      <header className="sticky top-0 z-50 bg-admin-bar text-admin-bar-foreground">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-4 px-3 py-4">
          <h4 className={`${heading} mr-auto text-2xl`}>Dr. Vanush <span className="text-admin-accent">Admin</span></h4>
          <a href="/" target="_blank" rel="noreferrer" className={`${btnSm} ${outlineLight}`}><ExternalLink className="size-4" />View site</a>
          <button type="button" className={`${btnSm} ${primary} px-4`} onClick={saveAll} disabled={!dirty}>{dirty ? "Save changes •" : "Saved"}</button>
          <button type="button" className={`${btnSm} ${outlineLight}`} onClick={signOut}>Sign out</button>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] px-3 py-6">
        <nav className="mb-6 flex flex-wrap gap-2" aria-label="Admin sections">
          {tabs.map(([k, text, Icon]) => (
            <button key={k} type="button" className={`${btn} ${tab === k ? primary : light}`} aria-current={tab === k ? "page" : undefined} onClick={() => setTab(k)}>
              <Icon className="size-4" />{text}
            </button>
          ))}
        </nav>

        {tab === "dashboard" && (
          <>
            <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {([
                [newCount, "New appointment requests", "requests"],
                [requests.filter((r) => Date.now() - r.createdAt < 7 * 864e5).length, "Requests this week", "requests"],
                [services.length, "Procedures listed", "services"],
                [faqs.length, "FAQ questions", "faqs"],
              ] as [number, string, Tab][]).map(([n, text, t]) => (
                <button key={text} type="button" className="h-full w-full border-l-4 border-admin-accent bg-card p-5 text-left shadow-sm" onClick={() => setTab(t)}>
                  <strong className="block text-[2rem] leading-none">{n}</strong>
                  <span className="text-sm text-muted-foreground">{text}</span>
                </button>
              ))}
            </div>

            <h4 className={`${heading} mb-1 text-2xl`}>Which page do you want to edit?</h4>
            <p className="mb-4 text-muted-foreground">Open a page to change its texts and photos directly on the page.</p>
            <div className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {EDITABLE_PAGES.map((p) => (
                <button key={p.slug} type="button" onClick={() => onEditPage(p.slug)}
                  className="flex h-full flex-col items-start gap-2 border-t-[3px] border-transparent bg-card p-5 text-left shadow-sm transition hover:-translate-y-[3px] hover:border-admin-accent">
                  <span className="grid size-[46px] place-items-center bg-admin-accent-soft text-admin-accent"><p.icon className="size-5" /></span>
                  <h5 className={`${heading} text-xl`}>{p.label}</h5>
                  <small className="text-muted-foreground">{p.desc}</small>
                  <span className="mt-auto inline-flex items-center gap-1.5 font-bold text-admin-accent"><Pencil className="size-4" />Edit page</span>
                </button>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className={`${panel} lg:col-span-2`}>
                <div className="mb-4 flex items-center justify-between">
                  <h5 className={`${heading} text-xl`}>Latest appointment requests</h5>
                  <button type="button" className="text-sm text-admin-accent underline" onClick={() => setTab("requests")}>See all</button>
                </div>
                {requests.length === 0 && <p className="text-muted-foreground">No appointment requests yet.</p>}
                {requests.slice(0, 5).map((r) => (
                  <div key={r.id} className="flex justify-between gap-2 border-b border-border py-2">
                    <span><strong>{r.name}</strong> · {r.phone}</span>
                    <span className="whitespace-nowrap">
                      {requestStatus(r) === "new" && <span className="mr-2 rounded bg-admin-accent px-2 py-0.5 text-xs font-bold text-admin-accent-foreground">New</span>}
                      <small className="text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</small>
                    </span>
                  </div>
                ))}
              </div>
              <div className={panel}>
                <h5 className={`${heading} mb-4 text-xl`}>Quick actions</h5>
                <div className="grid gap-2">
                  <button type="button" className={`${btn} ${primary}`} onClick={() => onEditPage("index")}><Pencil className="size-4" />Edit home page</button>
                  <button type="button" className={`${btn} ${light}`} onClick={() => setTab("contact")}><Phone className="size-4" />Update contact info</button>
                  <button type="button" className={`${btn} ${light}`} onClick={() => setTab("services")}><Stethoscope className="size-4" />Manage procedures</button>
                  <button type="button" className={`${btn} ${light}`} onClick={() => setTab("account")}><KeyRound className="size-4" />Change password</button>
                  <a href="/" target="_blank" rel="noreferrer" className={`${btn} ${light}`}><ExternalLink className="size-4" />Open website</a>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === "account" && <AccountForm />}
        {tab === "patients" && <Patients />}
        {tab === "operations" && <Operations procedures={services.map((s) => s.name).filter(Boolean)} />}
        {tab === "invoices" && <Invoices />}
        {tab === "reports" && <Reports />}

        {tab === "contact" && (
          <div className={panel}>
            <h4 className={`${heading} mb-6 text-2xl`}>Contact information (shown across the website)</h4>
            <div className="grid gap-4 md:grid-cols-2">
              {contactFields.map(([k, text]) => (
                <label key={k}>
                  <span className={label}>{text}</span>
                  <input className={control} value={contact[k]} onChange={(e) => { setContact({ ...contact, [k]: e.target.value }); touch(); }} />
                </label>
              ))}
            </div>
          </div>
        )}

        {tab === "services" && (
          <>
            {services.map((s, i) => {
              const slot = SERVICE_IMAGE_SLOTS[Number(s.id.slice(1)) - 1];
              return (
                <div className={`${panel} mb-6`} key={s.id}>
                  <div className="grid gap-6 md:grid-cols-4">
                    {slot ? (
                      <div>
                        <img src={images[slot] ?? `/img/${slot}.webp`} alt={s.name} className="mb-2 aspect-[4/3] w-full object-cover" />
                        <label className={`${btnSm} ${outlinePrimary} w-full cursor-pointer`}>
                          <Upload className="size-4" />Change image
                          <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void upload(slot, f); }} />
                        </label>
                      </div>
                    ) : <div className="grid aspect-[4/3] place-items-center bg-muted text-sm text-muted-foreground">No picture</div>}
                    <div className="md:col-span-3">
                      <label><span className={label}>Title</span>
                        <input className={`${control} mb-4`} value={s.name} onChange={(e) => editService(i, { name: e.target.value })} /></label>
                      <label><span className={label}>Summary</span>
                        <textarea className={`${control} mb-4`} rows={3} value={s.description} onChange={(e) => editService(i, { description: e.target.value })} /></label>
                      <button type="button" className={`${btnSm} ${outlineDanger}`} onClick={() => { setServices(services.filter((_, j) => j !== i)); touch(); }}><Trash2 className="size-4" />Remove procedure</button>
                    </div>
                  </div>
                </div>
              );
            })}
            <button type="button" className={`${btn} ${outlinePrimary}`} onClick={() => { setServices([...services, { id: newId(), name: "", description: "" }]); touch(); }}><Plus className="size-4" />Add procedure</button>
          </>
        )}

        {tab === "faqs" && (
          <div className={panel}>
            {faqs.map((f, i) => (
              <div className="mb-4 border-b border-border pb-4" key={f.id}>
                <div className="mb-2 flex gap-2">
                  <input className={`${control} font-bold`} placeholder="Question" aria-label="Question" value={f.question} onChange={(e) => editFaq(i, { question: e.target.value })} />
                  <button type="button" className={`${btn} ${outlineDanger}`} onClick={() => { setFaqs(faqs.filter((_, j) => j !== i)); touch(); }} aria-label="Delete question"><Trash2 className="size-4" /></button>
                </div>
                <textarea className={control} rows={2} placeholder="Answer" aria-label="Answer" value={f.answer} onChange={(e) => editFaq(i, { answer: e.target.value })} />
              </div>
            ))}
            <button type="button" className={`${btn} ${outlinePrimary}`} onClick={() => { setFaqs([...faqs, { id: newId(), question: "", answer: "" }]); touch(); }}><Plus className="size-4" />Add question</button>
          </div>
        )}

        {tab === "requests" && (
          <div className={panel}>
            {requests.length === 0 && <p className="text-muted-foreground">No appointment requests yet.</p>}
            {requests.map((r) => {
              const status = requestStatus(r);
              return (
                <div key={r.id} className={`mb-4 border border-border p-4 ${status === "new" ? "border-l-4 border-l-admin-accent" : ""}`}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <h5 className={`${heading} text-xl`}>{r.name}</h5>
                    <small className="text-muted-foreground">{new Date(r.createdAt).toLocaleString()}</small>
                  </div>
                  <p className="mb-1 mt-2"><strong>Preferred date:</strong> {r.date || "not given"}</p>
                  <p className="mb-2">
                    <a className="text-admin-accent underline" href={`tel:${r.phone}`}>{r.phone}</a> ·{" "}
                    <a className="text-admin-accent underline" href={`https://wa.me/${r.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a>
                  </p>
                  <p className="mb-4 whitespace-pre-wrap">{r.message}</p>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <textarea className={`${controlSm} flex-[1_1_260px]`} rows={1} placeholder="Internal notes…" aria-label="Internal notes" defaultValue={r.notes ?? ""}
                      onBlur={(e) => { if (e.target.value !== (r.notes ?? "")) { updateRequest(r.id, { notes: e.target.value }); toast.success("Updated"); } }} />
                    <label className="flex items-center gap-1 text-sm">Follow-up
                      <input type="date" className={controlSm} defaultValue={r.followUp ?? ""} onChange={(e) => { updateRequest(r.id, { followUp: e.target.value }); toast.success("Updated"); }} />
                    </label>
                    {r.followUp && status !== "done" && r.followUp <= todayIso && <span className="rounded bg-destructive px-2 py-0.5 text-xs font-bold text-destructive-foreground">Follow-up due</span>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select className={`${controlSm} w-40 capitalize`} aria-label="Status" value={status} onChange={(e) => updateRequest(r.id, { status: e.target.value, read: e.target.value !== "new" })}>
                      {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button type="button" className={`${btnSm} ${outlinePrimary}`} onClick={() => savePatient(r)}><UserPlus className="size-4" />Save as patient</button>
                    <button type="button" className={`${btnSm} ${outlineDanger}`} onClick={() => deleteRequest(r.id)}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

function AccountForm() {
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const acc = load<Account>(KEYS.account, DEFAULT_ACCOUNT);
    if (pw.length < 6) { toast.error("New password must be at least 6 characters."); return; }
    if (pw !== pw2) { toast.error("Passwords do not match."); return; }
    if (cur !== acc.password) { toast.error("Current password is wrong."); return; }
    save(KEYS.account, { ...acc, password: pw });
    setCur(""); setPw(""); setPw2("");
    toast.success("Password changed.");
  };
  return (
    <form onSubmit={submit} className={`${panel} max-w-[480px]`}>
      <h4 className={`${heading} mb-6 text-2xl`}>Change admin password</h4>
      <label><span className={label}>Current password</span>
        <input type="password" className={`${control} mb-4`} value={cur} onChange={(e) => setCur(e.target.value)} required autoComplete="current-password" /></label>
      <label><span className={label}>New password</span>
        <input type="password" className={`${control} mb-4`} value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="new-password" /></label>
      <label><span className={label}>Repeat new password</span>
        <input type="password" className={`${control} mb-6`} value={pw2} onChange={(e) => setPw2(e.target.value)} required autoComplete="new-password" /></label>
      <button className={`${btn} ${primary} px-6`}>Change password</button>
    </form>
  );
}
