export const TET_ENABLED_KEY = "cbosc.tet2027.enabled";
export const TET_CHANGE_EVENT = "cbosc:tet2027:change";

export function readTetEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(TET_ENABLED_KEY);
    if (raw === "0") return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

export function setTetEnabled(next: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TET_ENABLED_KEY, next ? "1" : "0");
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(TET_CHANGE_EVENT, { detail: next }));
}

export function subscribeTetEnabled(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === TET_ENABLED_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(TET_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(TET_CHANGE_EVENT, onChange);
  };
}

/** Trang pháp lý giữ giao diện gốc, không áp dụng theme Tết. */
const TET_EXEMPT_PATHS = ["/dieu-khoan", "/chinh-sach-bao-mat"];

export function isTetExemptPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return TET_EXEMPT_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
}
