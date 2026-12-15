import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Toaster, toast } from "sonner";
import { AdminDashboard, EDITABLE_PAGES } from "@/components/admin/AdminDashboard";
import { btn, btnSm, control, heading, label, outlineLight, primary } from "@/components/admin/ui";
import { CONTENT_KEY, DEFAULT_ACCOUNT, KEYS, fileToDataUrl, load, readContent, save, type Account } from "@/lib/admin-store";

const SESSION_KEY = "site_admin_session_v1";
const LANGS = [["ru", "Русский"], ["en", "English"]] as const;

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    links: [{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Teko:wght@500;600&display=swap" }],
    meta: [
      { title: "Admin Panel | Dr. Vanush Karapetyan" },
      { name: "description", content: "Manage Dr. Vanush Karapetyan website content, procedures and appointment requests." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Admin Panel | Dr. Vanush Karapetyan" },
      { property: "og:description", content: "Manage Dr. Vanush Karapetyan website content, procedures and appointment requests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [checked, setChecked] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    setAuthed(window.localStorage.getItem(SESSION_KEY) === "1");
    setChecked(true);
  }, []);

  const signOut = () => {
    window.localStorage.removeItem(SESSION_KEY);
    setAuthed(false);
    setEditing(null);
  };
  if (!checked) return null;
  return (
    <>
      <Toaster position="top-center" richColors />
      {!authed ? (
        <LoginScreen onSuccess={() => { window.localStorage.setItem(SESSION_KEY, "1"); setAuthed(true); }} />
      ) : editing ? (
        <Editor page={editing} onBack={() => setEditing(null)} />
      ) : (
        <AdminDashboard onEditPage={setEditing} onSignOut={signOut} />
      )}
    </>
  );
}

function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  return (
    <div lang="en" dir="ltr" className="flex min-h-dvh items-center justify-center bg-admin-canvas p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const acc = load<Account>(KEYS.account, DEFAULT_ACCOUNT);
          if (user.trim() === acc.username && password === acc.password) onSuccess();
          else setError("Wrong username or password.");
        }}
        className="w-full max-w-[420px] border-t-4 border-admin-accent bg-card p-12 shadow-lg"
      >
        <h1 className={`${heading} mb-1 text-[2.5rem]`}>Dr. Vanush Admin</h1>
        <p className="mb-6 text-muted-foreground">Sign in to edit your website.</p>
        <label><span className={label}>Username</span>
          <input className={`${control} mb-4 h-[50px]`} value={user} onChange={(e) => setUser(e.target.value)} required autoComplete="username" /></label>
        <label><span className={label}>Password</span>
          <input type="password" className={`${control} mb-4 h-[50px]`} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label>
        {error ? <p className="mb-4 text-destructive">{error}</p> : null}
        <button className={`${btn} ${primary} w-full py-4`}>Sign In</button>
        <a href="/" className="mt-4 block text-center text-admin-accent underline">← Back to website</a>
      </form>
    </div>
  );
}

function Editor({ page, onBack }: { page: string; onBack: () => void }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [lang, setLang] = useState<string>("ru");
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [images, setImages] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [reloads, setReloads] = useState(0);
  const name = EDITABLE_PAGES.find((p) => p.slug === page)?.label ?? page;
  const dirty = Object.keys(texts).length + Object.keys(images).length > 0;

  const pickImage = useCallback(async (slot: string, file: File) => {
    if (file.size > 1_500_000) { toast.error("Upload failed: the image is larger than 1.5 MB."); return; }
    setUploading(true);
    const url = await fileToDataUrl(file).catch(() => "");
    setUploading(false);
    if (!url) { toast.error("Upload failed: could not read the image."); return; }
    setImages((prev) => ({ ...prev, [slot]: url }));
    frameRef.current?.contentWindow?.postMessage({ source: "cms-admin", type: "image-saved", slot, url }, "*");
    toast.success("Image changed — click Save to publish.");
  }, []);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const data = event.data;
      if (!data || data.source !== "cms-editor") return;
      if (data.type === "text") setTexts((prev) => ({ ...prev, [data.key]: data.value }));
      else if (data.type === "image" && data.file instanceof File) void pickImage(data.slot, data.file);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [pickImage]);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const clear = () => { setTexts({}); setImages({}); };
  const leave = (go: () => void) => { if (!dirty || window.confirm("You have unsaved changes. Continue without saving?")) { clear(); go(); } };

  const saveAll = () => {
    try {
      const current = readContent();
      current.langs[lang] = { ...(current.langs[lang] ?? {}), ...texts };
      current.images = { ...current.images, ...images };
      save(CONTENT_KEY, current);
    } catch { toast.error("Could not save: browser storage is full."); return; }
    clear();
    toast.success(`Saved! The ${name} page is updated in this browser.`);
  };

  const discard = () => {
    if (!window.confirm("Discard all unsaved changes?")) return;
    clear();
    setReloads((n) => n + 1);
  };

  return (
    <div lang="en" dir="ltr" className="flex h-dvh min-h-0 flex-col">
      <div className="z-50 flex shrink-0 flex-wrap items-center gap-2.5 bg-admin-bar px-4 py-3 text-admin-bar-foreground shadow-lg">
        <button type="button" className={`${btnSm} ${outlineLight}`} onClick={() => leave(onBack)}><ArrowLeft className="size-4" />Dashboard</button>
        <div className="mr-auto flex min-w-0 flex-col leading-tight">
          <span>Editing: <strong>{name}</strong></span>
          <small className="hidden text-xs opacity-65 md:inline">Click any text to type · click any photo to replace it</small>
        </div>
        {uploading && <span className="text-sm text-admin-accent">Uploading…</span>}
        <div className="flex" role="group" aria-label="Language to edit">
          {LANGS.map(([code, text]) => (
            <button key={code} type="button" aria-pressed={lang === code} onClick={() => lang !== code && leave(() => setLang(code))}
              className={`${btnSm} rounded-none first:rounded-l-md last:rounded-r-md ${lang === code ? primary : outlineLight}`}>{text}</button>
          ))}
        </div>
        <a href={`/${page}.html?lang=${lang}`} target="_blank" rel="noreferrer" className={`${btnSm} ${outlineLight}`}>View live</a>
        <button type="button" className={`${btnSm} ${outlineLight}`} onClick={discard} disabled={!dirty}>Discard</button>
        <button type="button" className={`${btnSm} ${primary} px-6`} onClick={saveAll} disabled={!dirty}>{dirty ? "Save changes •" : "Saved"}</button>
      </div>
      <iframe
        ref={frameRef}
        key={`${page}-${lang}-${reloads}`}
        src={`/${page}.html?edit=1&lang=${lang}`}
        title={`${name} page editor`}
        className="min-h-0 w-full flex-1 border-0 bg-background"
      />
    </div>
  );
}
