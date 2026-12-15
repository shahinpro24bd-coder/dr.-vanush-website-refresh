/** Shared look of the admin panel: square white panels, bold accent buttons, dark top bar. */
const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-md border font-medium transition-colors disabled:pointer-events-none disabled:opacity-60";
export const btn = `${btnBase} px-3 py-1.5 text-base`;
export const btnSm = `${btnBase} px-2 py-1 text-sm`;
export const primary = "border-admin-accent bg-admin-accent text-admin-accent-foreground hover:opacity-90";
export const light = "border-border bg-card text-foreground hover:bg-muted";
export const outlinePrimary = "border-admin-accent text-admin-accent hover:bg-admin-accent hover:text-admin-accent-foreground";
export const outlineDanger = "border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground";
export const outlineLight =
  "border-admin-bar-foreground text-admin-bar-foreground hover:bg-admin-bar-foreground hover:text-admin-bar";
export const control = "block w-full rounded-md border border-input bg-background px-3 py-1.5 text-base text-foreground";
export const controlSm = "block w-full rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground";
export const label = "mb-2 block text-base text-foreground";
export const panel = "bg-card p-6 shadow-sm";
export const heading = "font-['Teko','Oswald',sans-serif] font-medium leading-tight tracking-wide";
