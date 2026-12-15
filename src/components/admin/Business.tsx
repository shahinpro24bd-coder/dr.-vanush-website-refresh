import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CircleCheck, Coins, Hourglass, Pencil, Plus, Printer, Stethoscope, Trash2, TriangleAlert, Users } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_CONTACT, KEYS, load, newId, save, type ContactInfo } from "@/lib/admin-store";
import { invoiceTotal, isOverdue, money, monthlyIncome } from "@/lib/admin-business";
import { btnSm, control, controlSm, heading, light, outlineDanger, outlinePrimary, panel, primary } from "./ui";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = any;
type Field = { key: string; label: string; type?: "text" | "date" | "number" | "textarea" | "select"; options?: string[]; required?: boolean; wide?: boolean };

export function useTable(key: string, order = "createdAt") {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => setRows(load<Row[]>(key, [])), [key]);
  const sorted = useMemo(() => [...rows].sort((a, b) => String(b[order] ?? "").localeCompare(String(a[order] ?? ""))), [rows, order]);
  const write = (next: Row[]) => {
    try { save(key, next); setRows(next); return true; } catch { toast.error("Browser storage is full. Could not save."); return false; }
  };
  return { rows: sorted, write };
}

function CrudTable({ title, fields, columns, rowClass, extra, defaults = {}, rows, write }: {
  title: string; fields: Field[]; columns: { label: string; render: (r: Row) => ReactNode }[];
  rowClass?: (r: Row) => string | undefined; extra?: (r: Row) => ReactNode; defaults?: Row; rows: Row[]; write: (next: Row[]) => boolean;
}) {
  const [edit, setEdit] = useState<Row | null>(null);
  const [q, setQ] = useState("");
  const shown = rows.filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));

  const saveRow = () => {
    for (const f of fields) if (f.required && !edit?.[f.key]) { toast.error(`${f.label} is required`); return; }
    const next = edit.id ? rows.map((r) => (r.id === edit.id ? edit : r)) : [{ ...edit, id: newId(), createdAt: new Date().toISOString() }, ...rows];
    if (write(next)) { toast.success("Saved"); setEdit(null); }
  };
  const del = (id: string) => { if (confirm("Delete this record?")) write(rows.filter((r) => r.id !== id)); };

  return (
    <div className={panel}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h4 className={`${heading} mr-auto text-2xl`}>{title} <small className="text-base text-muted-foreground">({rows.length})</small></h4>
        <input className={`${controlSm} w-56`} placeholder="Search…" aria-label={`Search ${title}`} value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="button" className={`${btnSm} ${primary}`} onClick={() => setEdit({ ...defaults })}><Plus className="size-4" />Add new</button>
      </div>

      {edit && (
        <div className="mb-6 border border-border bg-muted p-4">
          <div className="grid gap-4 md:grid-cols-3">
            {fields.map((f) => (
              <label className={`text-sm ${f.wide || f.type === "textarea" ? "md:col-span-3" : ""}`} key={f.key}>
                <span className="mb-1 block">{f.label}{f.required ? " *" : ""}</span>
                {f.type === "textarea" ? (
                  <textarea className={control} rows={2} value={edit[f.key] ?? ""} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />
                ) : f.type === "select" ? (
                  <select className={control} value={edit[f.key] ?? ""} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })}>
                    {f.options!.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input className={control} type={f.type ?? "text"} value={edit[f.key] ?? ""} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />
                )}
              </label>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <button type="button" className={`${btnSm} ${primary}`} onClick={saveRow}>Save</button>
            <button type="button" className={`${btnSm} ${light}`} onClick={() => setEdit(null)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b-2 border-foreground">{columns.map((c) => <th className="p-2" key={c.label}>{c.label}</th>)}<th /></tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={columns.length + 1} className="p-2 text-muted-foreground">No records yet.</td></tr>}
            {shown.map((r) => (
              <tr key={r.id} className={`border-b border-border hover:bg-muted ${rowClass?.(r) ?? ""}`}>
                {columns.map((c) => <td className="p-2 align-middle" key={c.label}>{c.render(r)}</td>)}
                <td className="whitespace-nowrap p-2 text-right">
                  <span className="inline-flex gap-1">
                    {extra?.(r)}
                    <button type="button" className={`${btnSm} ${outlinePrimary}`} onClick={() => setEdit({ ...r })} aria-label="Edit"><Pencil className="size-4" /></button>
                    <button type="button" className={`${btnSm} ${outlineDanger}`} onClick={() => del(r.id)} aria-label="Delete"><Trash2 className="size-4" /></button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const tones: Record<string, string> = {
  success: "bg-admin-accent text-admin-accent-foreground",
  warning: "bg-admin-accent-soft text-foreground",
  danger: "bg-destructive text-destructive-foreground",
  muted: "bg-muted text-muted-foreground",
};
const pill = (s: string, map: Record<string, string>) => <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${tones[map[s] ?? "muted"]}`}>{s}</span>;
const sub = (v: ReactNode) => <small className="block text-muted-foreground">{v}</small>;
const today = () => new Date().toISOString().slice(0, 10);

export function Patients() {
  const t = useTable(KEYS.patients);
  return <CrudTable title="Patients" {...t}
    fields={[{ key: "name", label: "Name", required: true }, { key: "phone", label: "Phone" }, { key: "email", label: "Email" }, { key: "procedure", label: "Procedure of interest" }, { key: "address", label: "City / address", wide: true }, { key: "notes", label: "Notes", type: "textarea" }]}
    columns={[{ label: "Name", render: (r) => <strong>{r.name}</strong> }, { label: "Phone", render: (r) => r.phone && <a className="text-admin-accent" href={`tel:${r.phone}`}>{r.phone}</a> }, { label: "Email", render: (r) => r.email }, { label: "Procedure", render: (r) => r.procedure }, { label: "City / address", render: (r) => r.address }]} />;
}

export function Operations({ procedures }: { procedures: string[] }) {
  const t = useTable(KEYS.operations, "scheduled_date");
  return <CrudTable title="Consultations & Operations" {...t} defaults={{ status: "scheduled", kind: "Consultation", scheduled_date: today(), procedure: procedures[0] ?? "" }}
    fields={[{ key: "patient_name", label: "Patient", required: true }, { key: "kind", label: "Type", type: "select", options: ["Consultation", "Operation", "Follow-up visit"] }, { key: "procedure", label: "Procedure", type: "select", options: [...procedures, "Other"] },
      { key: "scheduled_date", label: "Date", type: "date" }, { key: "scheduled_time", label: "Time" }, { key: "status", label: "Status", type: "select", options: ["scheduled", "completed", "cancelled"] }, { key: "notes", label: "Notes", type: "textarea" }]}
    columns={[{ label: "Date", render: (r) => <>{r.scheduled_date}{sub(r.scheduled_time)}</> }, { label: "Patient", render: (r) => <strong>{r.patient_name}</strong> }, { label: "Type", render: (r) => r.kind },
      { label: "Procedure", render: (r) => r.procedure }, { label: "Status", render: (r) => pill(r.status, { scheduled: "warning", completed: "success", cancelled: "muted" }) }]} />;
}

export function Invoices() {
  const t = useTable(KEYS.invoices, "issue_date");
  const next = `INV-${new Date().getFullYear()}-${String(t.rows.length + 1).padStart(4, "0")}`;
  const markPaid = (r: Row) => t.write(t.rows.map((x) => (x.id === r.id ? { ...x, status: "paid", paid_date: today() } : x)));
  return <CrudTable title="Invoices" {...t} defaults={{ invoice_no: next, status: "unpaid", tax_percent: 0, issue_date: today() }}
    fields={[{ key: "invoice_no", label: "Invoice no.", required: true }, { key: "patient_name", label: "Patient", required: true }, { key: "amount", label: "Amount before tax (AMD)", type: "number" },
      { key: "tax_percent", label: "Tax %", type: "number" }, { key: "issue_date", label: "Issue date", type: "date" }, { key: "due_date", label: "Due date", type: "date" },
      { key: "status", label: "Status", type: "select", options: ["unpaid", "paid", "cancelled"] }, { key: "paid_date", label: "Paid date", type: "date" }, { key: "description", label: "Description", type: "textarea" }]}
    rowClass={(r) => (isOverdue(r) ? "bg-destructive/10" : undefined)}
    extra={(r) => <>
      <button type="button" className={`${btnSm} ${light}`} onClick={() => printInvoice(r)} aria-label="Print"><Printer className="size-4" /></button>
      {r.status === "unpaid" && <button type="button" className={`${btnSm} ${outlinePrimary}`} onClick={() => markPaid(r)}>Mark paid</button>}
    </>}
    columns={[{ label: "No.", render: (r) => <strong>{r.invoice_no}</strong> }, { label: "Patient", render: (r) => r.patient_name }, { label: "Issued", render: (r) => r.issue_date },
      { label: "Due", render: (r) => <>{r.due_date}{isOverdue(r) && <small className="block text-destructive">Overdue</small>}</> }, { label: "Total (incl. tax)", render: (r) => money(invoiceTotal(r)) },
      { label: "Status", render: (r) => pill(r.status, { paid: "success", unpaid: "warning", cancelled: "muted" }) }]} />;
}

function printInvoice(r: Row) {
  const w = window.open("", "_blank");
  if (!w) return;
  const c: ContactInfo = { ...DEFAULT_CONTACT, ...load(KEYS.contact, {}) };
  const amt = Number(r.amount) || 0, tax = invoiceTotal(r) - amt;
  const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);
  w.document.write(`<html><head><title>${esc(r.invoice_no)}</title><style>body{font-family:sans-serif;padding:40px;color:#222}table{width:100%;border-collapse:collapse;margin-top:24px}td,th{border:1px solid #ccc;padding:8px;text-align:left}.r{text-align:right}</style></head><body>
  <h2>${esc(c.doctor)}</h2><p>${esc(c.address)} · Tel: ${esc(c.phone)}</p><h3>INVOICE ${esc(r.invoice_no)}</h3>
  <p><b>Bill to:</b> ${esc(r.patient_name)}<br><b>Date:</b> ${esc(r.issue_date)} &nbsp; <b>Due:</b> ${esc(r.due_date)}</p>
  <table><tr><th>Description</th><th class="r">Amount (AMD)</th></tr><tr><td>${esc(r.description)}</td><td class="r">${amt.toFixed(2)}</td></tr>
  <tr><td class="r">Tax ${esc(r.tax_percent)}%</td><td class="r">${tax.toFixed(2)}</td></tr><tr><th class="r">Total</th><th class="r">${invoiceTotal(r).toFixed(2)}</th></tr></table>
  <p>Status: ${esc(r.status).toUpperCase()}</p><script>window.print()</script></body></html>`);
  w.document.close();
}

export function Reports() {
  const inv = useTable(KEYS.invoices, "issue_date").rows;
  const ops = useTable(KEYS.operations).rows;
  const patients = useTable(KEYS.patients).rows;
  const months = useMemo(() => Object.entries(monthlyIncome(inv)).sort().reverse().slice(0, 12), [inv]);
  const sum = (status: string) => inv.filter((i) => i.status === status).reduce((s, i) => s + invoiceTotal(i), 0);
  const max = Math.max(1, ...months.map(([, v]) => v));
  const cards: [string, string, typeof Coins][] = [
    ["Income received", money(sum("paid")), Coins], ["Outstanding", money(sum("unpaid")), Hourglass], ["Overdue invoices", String(inv.filter((i) => isOverdue(i)).length), TriangleAlert],
    ["Patients", String(patients.length), Users],
    ["Upcoming visits & operations", String(ops.filter((j) => j.status === "scheduled").length), Stethoscope],
    ["Visits & operations completed", String(ops.filter((j) => j.status === "completed").length), CircleCheck],
  ];
  return (
    <div>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {cards.map(([l, v, Icon]) => (
          <div className={panel} key={l}><Icon className="mb-2 size-8 text-admin-accent" /><h3 className={`${heading} text-3xl`}>{v}</h3><small className="text-muted-foreground">{l}</small></div>
        ))}
      </div>
      <div className={panel}>
        <h4 className={`${heading} mb-4 text-2xl`}>Monthly income (paid invoices)</h4>
        {months.length === 0 && <p className="text-muted-foreground">No paid invoices yet.</p>}
        {months.map(([m, v]) => (
          <div key={m} className="mb-2 flex items-center gap-4">
            <span className="w-[70px]">{m}</span>
            <div className="h-[22px] grow bg-muted"><div className="h-full bg-admin-accent" style={{ width: `${(v / max) * 100}%` }} /></div>
            <strong className="w-36 text-right">{money(v)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
