const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [, m, d] = iso.split("-").map(Number);
  return `${MONTHS_EN[m - 1]} ${d}`;
}

export function fmtDateFull(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS_EN[m - 1]} ${d}, ${y}`;
}

export function todayISO(): string {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}

export const fmtNum = (n: number | string | null | undefined): string =>
  n == null || n === "" ? "—" : Number(n).toLocaleString("en-US");

// share in 0..1 -> color on a red -> gold -> green scale (LH trainer)
export function shareColor(share: number): string {
  const clamped = Math.max(0.35, Math.min(0.65, share));
  const t = (clamped - 0.35) / 0.3; // 0..1
  const hue = 25 + t * 115; // 25 (red) -> 140 (green)
  return `oklch(0.72 0.14 ${hue.toFixed(0)})`;
}
