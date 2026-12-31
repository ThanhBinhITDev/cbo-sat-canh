import QRCode from "qrcode";
import { CARD_MM, CARD_SIZES, type CardView } from "./model";
import { DEFAULT_SITE_NAME } from "@/lib/site";

/* ------------------------------------------------------------------ *
 * Thẻ nhân viên dọc — 2 cỡ (54×86 mm và 72×102 mm), 2 kiểu
 * (ban điều hành/trưởng ban và thành viên).
 * ------------------------------------------------------------------ */

export const CARD_SCALE = 2;

export type CardTheme = {
  primary: string;
  dark: string;
  accent: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  fontFamily: string;
};

export const DEFAULT_CARD_THEME: CardTheme = {
  primary: "#279CD7",
  dark: "#1C4592",
  accent: "#FFB020",
  surface: "#FFFFFF",
  ink: "#454C56",
  muted: "#F5F8FA",
  line: "#E3EAF0",
  fontFamily: '"Be Vietnam Pro", ui-sans-serif, system-ui, sans-serif',
};

/** Đọc hệ màu đang áp dụng cho site để thẻ luôn khớp giao diện. */
export function readCardTheme(): CardTheme {
  if (typeof window === "undefined") return DEFAULT_CARD_THEME;
  const root = getComputedStyle(document.documentElement);
  const body = getComputedStyle(document.body);
  const pick = (name: string, fallback: string) =>
    root.getPropertyValue(name).trim() || fallback;

  return {
    primary: pick("--brand-primary", DEFAULT_CARD_THEME.primary),
    dark: pick("--brand-dark", DEFAULT_CARD_THEME.dark),
    accent: pick("--brand-accent", DEFAULT_CARD_THEME.accent),
    surface: pick("--brand-surface", DEFAULT_CARD_THEME.surface),
    ink: pick("--brand-ink", DEFAULT_CARD_THEME.ink),
    muted: pick("--brand-muted", DEFAULT_CARD_THEME.muted),
    line: pick("--brand-line", DEFAULT_CARD_THEME.line),
    fontFamily: body.fontFamily || DEFAULT_CARD_THEME.fontFamily,
  };
}

/* ------------------------------------------------------------------ *
 * Nạp ảnh (avatar / logo) — lỗi thì trả null để vẽ chữ cái thay thế.
 * ------------------------------------------------------------------ */

export async function loadImage(url: string | null): Promise<HTMLImageElement | null> {
  if (!url) return null;
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/* ------------------------------------------------------------------ *
 * Tiện ích vẽ
 * ------------------------------------------------------------------ */

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function setLetterSpacing(ctx: CanvasRenderingContext2D, value: string) {
  try {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = value;
  } catch {
    /* Trình duyệt cũ không hỗ trợ — bỏ qua. */
  }
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);

  if (lines.length === maxLines && words.length > 0) {
    const joined = lines.join(" ");
    if (joined.length < text.length) {
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1);
      }
      lines[maxLines - 1] = `${last.trimEnd()}…`;
    }
  }
  return lines;
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  start: number,
  min: number,
  weight: string,
  family: string,
): number {
  let size = start;
  while (size > min) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  return size;
}

/** Tên tổ chức admin đặt trong /admin/giao-dien (layout gắn data-site-name). */
export function readCardOrgName(): string {
  if (typeof document === "undefined") return DEFAULT_SITE_NAME;
  const dom = document.documentElement.dataset.siteName;
  return (dom || "").trim() || DEFAULT_SITE_NAME;
}

/** Chữ viết tắt hiển thị khi chưa có ảnh logo (ưu tiên từ viết hoa trong tên, vd "CBO"). */
function orgMark(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  const caps = words.filter((w) => w.length >= 2 && w === w.toUpperCase() && w !== w.toLowerCase());
  if (caps.length) return caps.join(" ").slice(0, 12);
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/** Chọn cỡ chữ + ngắt dòng tên tổ chức (thường 1–2 dòng) cho vừa bề rộng thẻ. */
function layoutOrgLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  start: number,
  min: number,
  weight: string,
  family: string,
  maxLines: number,
): { lines: string[]; size: number } {
  let size = start;
  ctx.font = `${weight} ${size}px ${family}`;
  let lines = wrapLines(ctx, text, maxWidth, maxLines);
  while (size > min && lines.join(" ") !== text) {
    size -= 1;
    ctx.font = `${weight} ${size}px ${family}`;
    lines = wrapLines(ctx, text, maxWidth, maxLines);
  }
  return { lines, size };
}

/** Vẽ các dòng tên tổ chức căn giữa; trả về toạ độ y dưới cùng đã dùng. */
function drawOrgLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  size: number,
  cx: number,
  startY: number,
  color: string,
): number {
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  let y = startY;
  for (const line of lines) {
    const m = ctx.measureText(line);
    const asc = m.actualBoundingBoxAscent || size * 0.8;
    const desc = m.actualBoundingBoxDescent || size * 0.2;
    y += asc;
    ctx.fillText(line, cx, y);
    y += desc + Math.round(size * 0.16);
  }
  return y - Math.round(size * 0.16);
}

/** Cắt ảnh theo khung (cover) — không méo tỉ lệ. */
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (iw - sw) / 2;
  const sy = (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

type Palette = {
  bg: string;
  bgAlt: string;
  band: string;
  name: string;
  position: string;
  muted: string;
  chip: string;
  chipBorder: string;
  ring: string;
  accentBar: string;
  /** Chữ dòng phụ ở đầu thẻ (tên tổ chức). */
  headerLabel: string;
  /** Chữ tên tổ chức (đậm). */
  headerBrand: string;
};

/** Làm tối/sáng một màu hex để dựng gradient cùng tông. */
function shadeHex(hex: string, amount: number): string {
  const m = /^#([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const next = amount < 0 ? c * (1 + amount) : c + (255 - c) * amount;
    return Math.max(0, Math.min(255, Math.round(next)));
  });
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

function paletteFor(view: CardView, theme: CardTheme): Palette {
  if (view.style === "executive") {
    return {
      bg: theme.dark,
      bgAlt: shadeHex(theme.dark, -0.16),
      band: "rgba(255,255,255,0.10)",
      name: "#FFFFFF",
      position: theme.accent,
      muted: "rgba(255,255,255,0.72)",
      chip: "rgba(255,255,255,0.14)",
      chipBorder: "rgba(255,255,255,0.34)",
      ring: theme.accent,
      accentBar: theme.accent,
      headerLabel: "rgba(255,255,255,0.86)",
      headerBrand: "#FFFFFF",
    };
  }
  return {
    bg: theme.surface,
    bgAlt: theme.muted,
    band: theme.dark,
    name: theme.ink,
    position: theme.primary,
    muted: "rgba(69,76,86,0.62)",
    chip: theme.muted,
    chipBorder: theme.line,
    ring: theme.primary,
    accentBar: theme.primary,
    headerLabel: "rgba(69,76,86,0.72)",
    headerBrand: theme.dark,
  };
}

function drawMotif(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  motif: CardView["motif"],
  color: string,
  dark: boolean,
) {
  const alpha = dark ? 0.12 : 0.07;
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  switch (motif) {
    case "dots": {
      ctx.globalAlpha = alpha;
      const gap = Math.max(14, Math.round(w * 0.055));
      const r = Math.max(1.5, Math.round(w * 0.007));
      for (let y = gap; y < h; y += gap) {
        for (let x = gap; x < w; x += gap) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "waves": {
      ctx.globalAlpha = alpha * 1.3;
      ctx.lineWidth = Math.max(4, Math.round(w * 0.02));
      const amp = Math.round(w * 0.03);
      for (let base = h * 0.15; base < h; base += Math.round(h * 0.12)) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const y = base + Math.sin((x / w) * Math.PI * 2) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }
    case "grid": {
      ctx.globalAlpha = alpha;
      ctx.lineWidth = Math.max(1, Math.round(w * 0.003));
      const step = Math.max(18, Math.round(w * 0.09));
      for (let x = step; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      break;
    }
    case "diagonal": {
      ctx.globalAlpha = alpha * 1.2;
      ctx.lineWidth = Math.max(8, Math.round(w * 0.035));
      const step = Math.round(w * 0.16);
      for (let x = -h; x < w + h; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.stroke();
      }
      break;
    }
    case "solid": {
      ctx.globalAlpha = dark ? 0.06 : 0.05;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "none": {
      break;
    }
    case "zebra": {
      ctx.globalAlpha = alpha * 1.1;
      const step = Math.round(h * 0.09);
      for (let y = 0; y < h; y += step * 2) {
        ctx.fillRect(0, y, w, step);
      }
      break;
    }
    case "crosshatch": {
      ctx.globalAlpha = alpha;
      ctx.lineWidth = Math.max(1, Math.round(w * 0.0025));
      const step = Math.round(w * 0.08);
      for (let x = -h; x < w + h; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + h, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      break;
    }
    case "chevron": {
      ctx.globalAlpha = alpha * 1.2;
      ctx.lineWidth = Math.max(4, Math.round(w * 0.018));
      const amp = Math.round(w * 0.04);
      const step = Math.round(w * 0.1);
      for (let base = -amp; base < h + amp; base += Math.round(h * 0.12)) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += step) {
          const up = Math.floor(x / step) % 2 === 0;
          const y = base + (up ? 0 : amp);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }
    case "hexagon": {
      ctx.globalAlpha = alpha;
      ctx.lineWidth = Math.max(1, Math.round(w * 0.0025));
      const r = Math.round(w * 0.05);
      const dx = r * 1.5;
      const dy = r * Math.sqrt(3);
      for (let row = 0, y = 0; y < h + r; row++, y += dy / 2) {
        for (let x = (row % 2) * dx; x < w + r; x += dx * 2) {
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i;
            const px = x + r * Math.cos(a);
            const py = y + r * Math.sin(a);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      break;
    }
    case "bubbles": {
      ctx.globalAlpha = alpha * 1.1;
      let seed = 7;
      const rand = () => {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
      };
      for (let i = 0; i < 26; i++) {
        const r = w * (0.02 + rand() * 0.06);
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case "rays": {
      ctx.globalAlpha = alpha * 1.2;
      const cx = w * 0.85;
      const cy = -h * 0.05;
      const rays = 16;
      ctx.lineWidth = Math.max(6, Math.round(w * 0.03));
      for (let i = 0; i < rays; i++) {
        const a1 = (Math.PI / rays) * i;
        const a2 = a1 + Math.PI / rays / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a1) * w * 2, cy + Math.sin(a1) * h * 2);
        ctx.lineTo(cx + Math.cos(a2) * w * 2, cy + Math.sin(a2) * h * 2);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "confetti": {
      ctx.globalAlpha = alpha * 1.4;
      let seed = 13;
      const rand = () => {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
      };
      const size = Math.max(4, Math.round(w * 0.012));
      for (let i = 0; i < 60; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const rot = rand() * Math.PI;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillRect(-size / 2, -size / 4, size, size / 2);
        ctx.restore();
      }
      break;
    }
    case "mesh": {
      ctx.globalAlpha = alpha;
      ctx.lineWidth = Math.max(1, Math.round(w * 0.002));
      const step = Math.round(w * 0.05);
      for (let x = 0; x < w + h; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x - h, h);
        ctx.stroke();
      }
      for (let x = 0; x < w + h; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.stroke();
      }
      break;
    }
    case "circles":
    default: {
      ctx.globalAlpha = dark ? 0.1 : 0.06;
      ctx.beginPath();
      ctx.arc(w * 0.95, h * 0.12, w * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(w * 0.06, h * 0.93, w * 0.26, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawGuide(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const lw = 0.3;
  const inset = lw * 1.6;
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = lw * 2;
  ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
  ctx.strokeStyle = "rgba(0,0,0,0.5)";
  ctx.lineWidth = lw;
  ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
}

/* ------------------------------------------------------------------ *
 * Vẽ thẻ
 * ------------------------------------------------------------------ */

export type DrawOptions = {
  /** Bo góc như trên web. Tắt khi in hàng loạt để không mất 4 góc. */
  rounded?: boolean;
  /** Vẽ đường cắt mảnh quanh thẻ (dùng cho bản in A4). */
  guide?: boolean;
};

/** Trộn màu thương hiệu với màu của nhóm thẻ (nếu có). */
function themeForView(view: CardView, base: CardTheme): CardTheme {
  if (!view.theme) return base;
  return {
    ...base,
    primary: view.theme.primary || base.primary,
    dark: view.theme.dark || base.dark,
    accent: view.theme.accent || base.accent,
  };
}

export async function drawCard(
  canvas: HTMLCanvasElement,
  view: CardView,
  theme: CardTheme,
  logoUrl?: string | null,
  options: DrawOptions = {},
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Không tạo được canvas.");

  const rounded = options.rounded !== false;
  const guide = options.guide === true;

  const size = CARD_SIZES[view.size] ?? CARD_SIZES.standard;
  const W = size.width;
  const H = size.height;
  theme = themeForView(view, theme);
  const P = paletteFor(view, theme);
  const family = theme.fontFamily;

  canvas.width = W * CARD_SCALE;
  canvas.height = H * CARD_SCALE;
  ctx.setTransform(CARD_SCALE, 0, 0, CARD_SCALE, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const [logo, avatar] = await Promise.all([
    loadImage(view.logoUrl || logoUrl || null),
    loadImage(view.avatarUrl),
  ]);

  ctx.save();
  if (rounded) {
    roundRect(ctx, 0, 0, W, H, Math.round(W * 0.085));
  } else {
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
  }
  ctx.clip();

  // --- Nền ---
  if (view.style === "executive") {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, P.bgAlt);
    g.addColorStop(0.5, P.bg);
    g.addColorStop(1, P.bgAlt);
    ctx.fillStyle = g;
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, P.bgAlt);
    g.addColorStop(0.32, P.bg);
    g.addColorStop(1, P.bg);
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, W, H);

  // Hoa văn nền
  drawMotif(
    ctx,
    W,
    H,
    view.motif,
    view.style === "executive" ? "#FFFFFF" : theme.primary,
    view.style === "executive",
  );

  const pad = Math.round(W * 0.08);
  const innerW = W - pad * 2;

  /* ---------------- 1. Logo ---------------- */
  const logoMaxH = Math.round(H * 0.115);
  const logoMaxW = Math.round(innerW * 0.92);
  let cursor = Math.round(H * 0.052);

  if (logo) {
    const iw = logo.naturalWidth || logo.width;
    const ih = logo.naturalHeight || logo.height;
    if (iw > 0 && ih > 0) {
      const scale = Math.min(logoMaxW / iw, logoMaxH / ih);
      const dw = Math.round(iw * scale);
      const dh = Math.round(ih * scale);
      ctx.drawImage(logo, Math.round((W - dw) / 2), cursor, dw, dh);
      cursor += dh;
    }
  } else {
    const dh = logoMaxH;
    const dw = Math.round(dh * 2.5);
    roundRect(ctx, Math.round((W - dw) / 2), cursor, dw, dh, Math.round(dh * 0.26));
    ctx.fillStyle = view.style === "executive" ? "rgba(255,255,255,0.2)" : theme.muted;
    ctx.fill();
    ctx.fillStyle = view.style === "executive" ? "#FFFFFF" : theme.primary;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const mark = orgMark(readCardOrgName());
    const markSize = fitFontSize(
      ctx,
      mark,
      dw * 0.82,
      Math.round(dh * 0.44),
      Math.round(dh * 0.2),
      "800",
      family,
    );
    ctx.font = `800 ${markSize}px ${family}`;
    ctx.fillText(mark, W / 2, cursor + dh / 2);
    cursor += dh;
  }

  /* ---------------- 2. Tên tổ chức (lấy từ cấu hình admin) ---------------- */
  ctx.textAlign = "center";
  const orgSize = Math.max(12, Math.round(W * 0.034));
  cursor += Math.round(H * 0.02);
  setLetterSpacing(ctx, "0px");
  const org = layoutOrgLines(
    ctx,
    readCardOrgName().toUpperCase(),
    innerW,
    Math.round(orgSize * 1.14),
    Math.round(orgSize * 0.66),
    "800",
    family,
    2,
  );
  ctx.font = `800 ${org.size}px ${family}`;
  ctx.textBaseline = "alphabetic";
  cursor = drawOrgLines(ctx, org.lines, org.size, W / 2, cursor, P.headerBrand);
  cursor += Math.round(orgSize * 0.45);
  ctx.textBaseline = "top";

  /* ---------------- 3. Ảnh đại diện ---------------- */
  const remaining = H - cursor;
  const photoR = Math.round(Math.min(W * 0.235, remaining * 0.29));
  const photoCy = cursor + Math.round(H * 0.055) + photoR;
  const cx = W / 2;

  ctx.beginPath();
  ctx.arc(cx, photoCy, photoR + Math.round(W * 0.014), 0, Math.PI * 2);
  ctx.fillStyle = P.ring;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, photoCy, photoR + Math.round(W * 0.007), 0, Math.PI * 2);
  ctx.fillStyle = P.bg;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, photoCy, photoR, 0, Math.PI * 2);
  ctx.clip();
  if (avatar) {
    drawCover(ctx, avatar, cx - photoR, photoCy - photoR, photoR * 2, photoR * 2);
  } else {
    ctx.fillStyle = view.style === "executive" ? "rgba(255,255,255,0.16)" : theme.muted;
    ctx.fillRect(cx - photoR, photoCy - photoR, photoR * 2, photoR * 2);
    ctx.fillStyle = view.style === "executive" ? "#FFFFFF" : theme.primary;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${Math.round(photoR * 0.85)}px ${family}`;
    ctx.fillText(initials(view.fullName), cx, photoCy + Math.round(photoR * 0.04));
  }
  ctx.restore();

  /* ---------------- 4 + 5. Tên và chức vụ (căn giữa phần còn lại) ---------------- */
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  const nameSize = fitFontSize(
    ctx,
    view.fullName,
    innerW,
    Math.round(W * 0.075),
    Math.round(W * 0.045),
    "800",
    family,
  );
  ctx.font = `800 ${nameSize}px ${family}`;
  const nameLines = wrapLines(ctx, view.fullName, innerW, 2);

  const posSize = fitFontSize(
    ctx,
    view.position,
    innerW,
    Math.round(W * 0.044),
    Math.round(W * 0.028),
    "700",
    family,
  );
  ctx.font = `700 ${posSize}px ${family}`;
  const posLines = wrapLines(ctx, view.position, innerW, 2);

  const nameLH = Math.round(nameSize * 1.22);
  const posLH = Math.round(posSize * 1.3);
  const gapNP = Math.round(H * 0.018);

  const blockH = nameLines.length * nameLH + gapNP + posLines.length * posLH;

  // Chip ID ở chân thẻ (vẽ sau) — tính trước để khối chữ không đè lên.
  const chipH = Math.round(H * 0.058);
  const chipW = Math.round(W * 0.46);
  const chipX = Math.round((W - chipW) / 2);
  const chipY = H - Math.round(H * 0.062) - chipH;

  const top = photoCy + photoR + Math.round(H * 0.028);
  const limit = chipY - Math.round(H * 0.022) - blockH;
  // Đặt khối chữ hơi cao hơn giữa để thẻ cân hơn khi có 2 dòng tên.
  let y = top + Math.max(0, Math.round((limit - top) * 0.4));
  y = Math.min(y, limit);

  ctx.fillStyle = P.name;
  ctx.font = `800 ${nameSize}px ${family}`;
  for (const line of nameLines) {
    ctx.fillText(line, W / 2, y);
    y += nameLH;
  }

  y += gapNP;
  ctx.fillStyle = P.position;
  ctx.font = `700 ${posSize}px ${family}`;
  for (const line of posLines) {
    ctx.fillText(line, W / 2, y);
    y += posLH;
  }

  /* ---------------- 6. Mã nhân viên (ID) ---------------- */
  roundRect(ctx, chipX, chipY, chipW, chipH, chipH / 2);
  ctx.fillStyle = P.chip;
  ctx.fill();
  ctx.strokeStyle = P.chipBorder;
  ctx.lineWidth = Math.max(1, Math.round(W * 0.0025));
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = view.style === "executive" ? "#FFFFFF" : theme.ink;
  setLetterSpacing(ctx, "1.1px");
  ctx.font = `700 ${Math.round(W * 0.032)}px ${family}`;
  ctx.fillText(view.employeeCode || "—", W / 2, chipY + chipH / 2 + 1);
  setLetterSpacing(ctx, "0px");

  ctx.restore();

  if (guide) drawGuide(ctx, W, H);
}

export type CardBackInfo = {
  qrUrl: string;
  logoUrl?: string | null;
  hotline?: string[];
  email?: string;
  fanpage?: string;
  address?: string;
};

export async function drawCardBack(
  canvas: HTMLCanvasElement,
  view: CardView,
  theme: CardTheme,
  info: CardBackInfo,
  options: DrawOptions = {},
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Không tạo được canvas.");

  const rounded = options.rounded !== false;
  const size = CARD_SIZES[view.size] ?? CARD_SIZES.standard;
  const W = size.width;
  const H = size.height;
  const t = themeForView(view, theme);
  const family = t.fontFamily;
  const P = paletteFor(view, t);
  const dark = view.style === "executive";

  canvas.width = W * CARD_SCALE;
  canvas.height = H * CARD_SCALE;
  ctx.setTransform(CARD_SCALE, 0, 0, CARD_SCALE, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const logo = await loadImage(view.logoUrl || info.logoUrl || null);

  ctx.save();
  if (rounded) {
    roundRect(ctx, 0, 0, W, H, Math.round(W * 0.085));
  } else {
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
  }
  ctx.clip();

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, dark ? shadeHex(P.bg, -0.12) : P.bgAlt);
  bg.addColorStop(0.55, P.bg);
  bg.addColorStop(1, dark ? shadeHex(P.bg, -0.06) : P.bg);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  drawMotif(ctx, W, H, view.motif, dark ? "#FFFFFF" : t.primary, dark);

  const pad = Math.round(W * 0.08);
  const innerW = W - pad * 2;
  let cursor = Math.round(H * 0.06);

  if (logo) {
    const iw = logo.naturalWidth || logo.width;
    const ih = logo.naturalHeight || logo.height;
    const maxH = Math.round(H * 0.09);
    const scale = Math.min(innerW / iw, maxH / ih);
    const dw = Math.round(iw * scale);
    const dh = Math.round(ih * scale);
    ctx.drawImage(logo, Math.round((W - dw) / 2), cursor, dw, dh);
    cursor += dh;
  }

  const orgSize = Math.max(12, Math.round(W * 0.03));
  cursor += Math.round(orgSize * 1.1);
  ctx.textAlign = "center";
  setLetterSpacing(ctx, "0px");
  const org = layoutOrgLines(
    ctx,
    readCardOrgName().toUpperCase(),
    innerW,
    Math.round(orgSize * 1.27),
    Math.round(orgSize * 0.68),
    "800",
    family,
    2,
  );
  ctx.font = `800 ${org.size}px ${family}`;
  ctx.textBaseline = "alphabetic";
  cursor = drawOrgLines(
    ctx,
    org.lines,
    org.size,
    W / 2,
    cursor,
    dark ? "#FFFFFF" : P.headerBrand,
  );
  cursor += Math.round(orgSize * 0.28);

  cursor += Math.round(org.size * 0.9);
  ctx.textBaseline = "top";

  const guideTitleSize = Math.round(W * 0.024);
  ctx.fillStyle = dark ? P.position : t.primary;
  ctx.font = `800 ${guideTitleSize}px ${family}`;
  ctx.fillText("HƯỚNG DẪN SỬ DỤNG", W / 2, cursor);
  cursor += Math.round(guideTitleSize * 1.25);

  const tipSize = Math.round(W * 0.021);
  ctx.fillStyle = dark ? "rgba(255,255,255,0.72)" : P.muted;
  ctx.font = `500 ${tipSize}px ${family}`;
  for (const tip of [
    "Xuất trình thẻ khi được yêu cầu.",
    "Quét mã để xem thông tin liên hệ.",
    "Báo mất thẻ cho ban quản trị.",
  ]) {
    ctx.fillText(tip, W / 2, cursor);
    cursor += Math.round(tipSize * 1.7);
  }
  cursor += Math.round(H * 0.018);

  const qrSize = Math.round(Math.min(W * 0.52, H * 0.33));
  const qrBox = qrSize + Math.round(W * 0.06);
  const qrX = Math.round((W - qrBox) / 2);
  roundRect(ctx, qrX, cursor, qrBox, qrBox, Math.round(W * 0.04));
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, info.qrUrl, {
    margin: 1,
    width: Math.round(qrSize * CARD_SCALE),
    color: { dark: dark ? t.dark : P.band, light: "#FFFFFF" },
    errorCorrectionLevel: "M",
  });
  ctx.drawImage(
    qrCanvas,
    qrX + (qrBox - qrSize) / 2,
    cursor + (qrBox - qrSize) / 2,
    qrSize,
    qrSize,
  );
  cursor += qrBox + Math.round(H * 0.028);

  ctx.fillStyle = dark ? "rgba(255,255,255,0.72)" : P.muted;
  ctx.font = `600 ${Math.round(W * 0.027)}px ${family}`;
  ctx.fillText("Quét mã để kết nối", W / 2, cursor);
  cursor += Math.round(H * 0.04);

  const contactParts = [
    ...(info.hotline?.length ? [info.hotline.join(" — ")] : []),
    ...(info.email ? [info.email] : []),
    ...(info.fanpage ? [info.fanpage] : []),
  ];
  const address = info.address ?? "";

  const lineSize = fitFontSize(
    ctx,
    [...contactParts, address].filter(Boolean).join(" "),
    innerW,
    Math.round(W * 0.032),
    Math.round(W * 0.022),
    "600",
    family,
  );
  ctx.font = `600 ${lineSize}px ${family}`;

  const contactLines = [
    ...contactParts,
    ...(address ? wrapLines(ctx, address, innerW, 2) : []),
  ].slice(0, 4);
  ctx.fillStyle = dark ? "#FFFFFF" : P.name;
  for (const line of contactLines) {
    ctx.fillText(line, W / 2, cursor);
    cursor += Math.round(lineSize * 1.45);
  }

  ctx.restore();
  if (options.guide === true) drawGuide(ctx, W, H);
}
/* ------------------------------------------------------------------ *
 * Xuất ảnh / PDF / ZIP
 * ------------------------------------------------------------------ */

/** Byte array backed by a plain ArrayBuffer — dùng được làm BlobPart. */
export type ByteArray = Uint8Array<ArrayBuffer>;

export async function renderCardCanvas(
  view: CardView,
  theme: CardTheme,
  logoUrl?: string | null,
  options: DrawOptions = {},
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  await drawCard(canvas, view, theme, logoUrl, options);
  return canvas;
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Không xuất được ảnh."))),
      type,
      quality,
    );
  });
}

export async function cardPngBlob(
  view: CardView,
  theme: CardTheme,
  logoUrl?: string | null,
): Promise<Blob> {
  const canvas = await renderCardCanvas(view, theme, logoUrl);
  return canvasToBlob(canvas, "image/png");
}

export async function renderCardBackCanvas(
  view: CardView,
  theme: CardTheme,
  info: CardBackInfo,
  options: DrawOptions = {},
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  await drawCardBack(canvas, view, theme, info, options);
  return canvas;
}

async function cardJpeg(
  view: CardView,
  theme: CardTheme,
  logoUrl?: string | null,
  options: DrawOptions = {},
): Promise<PdfImage> {
  const canvas = await renderCardCanvas(view, theme, logoUrl, options);
  const blob = await canvasToBlob(canvas, "image/jpeg", 0.94);
  const mm = CARD_MM_PT(view.size);
  return {
    data: new Uint8Array(await blob.arrayBuffer()) as ByteArray,
    width: canvas.width,
    height: canvas.height,
    pageWidth: mm.width,
    pageHeight: mm.height,
  };
}

export async function cardBackPngBlob(
  view: CardView,
  theme: CardTheme,
  info: CardBackInfo,
): Promise<Blob> {
  const canvas = await renderCardBackCanvas(view, theme, info);
  return canvasToBlob(canvas, "image/png");
}

async function cardBackJpeg(
  view: CardView,
  theme: CardTheme,
  info: CardBackInfo,
  options: DrawOptions = {},
): Promise<PdfImage> {
  const canvas = await renderCardBackCanvas(view, theme, info, options);
  const blob = await canvasToBlob(canvas, "image/jpeg", 0.94);
  const mm = CARD_MM_PT(view.size);
  return {
    data: new Uint8Array(await blob.arrayBuffer()) as ByteArray,
    width: canvas.width,
    height: canvas.height,
    pageWidth: mm.width,
    pageHeight: mm.height,
  };
}

/** Kích thước trang PDF (point = 1/72 inch) theo đúng mm của thẻ. */
function CARD_MM_PT(size: CardView["size"]): { width: number; height: number } {
  const mm =
    size === "large" ? { width: 72, height: 102 } : { width: 54, height: 86 };
  return { width: (mm.width * 72) / 25.4, height: (mm.height * 72) / 25.4 };
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ------------------------------------------------------------------ *
 * PDF: mỗi thẻ một trang, ảnh JPEG nhúng trực tiếp (DCTDecode)
 * ------------------------------------------------------------------ */

export type PdfImage = {
  data: ByteArray;
  width: number;
  height: number;
  pageWidth: number;
  pageHeight: number;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export type PdfPlacement = {
  data: ByteArray;
  /** Kích thước pixel của ảnh JPEG. */
  width: number;
  height: number;
  /** Vị trí + kích thước đặt trên trang (point, gốc toạ độ dưới-trái). */
  x: number;
  y: number;
  w: number;
  h: number;
};

export type PdfPageSpec = {
  /** Kích thước trang (point). */
  width: number;
  height: number;
  images: PdfPlacement[];
};

/** Dựng PDF nhiều trang, mỗi trang có thể chứa nhiều ảnh ở vị trí tuỳ ý. */
export function buildPdf(pages: PdfPageSpec[]): Blob {
  if (pages.length === 0) throw new Error("Không có trang nào để xuất.");

  const encoder = new TextEncoder();
  const chunks: BlobPart[] = [];
  let length = 0;

  const push = (data: string | Uint8Array) => {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    chunks.push(bytes as unknown as BlobPart);
    length += bytes.byteLength;
  };

  let nextId = 3;
  const entries = pages.map((page) => {
    const pageId = nextId++;
    const contentId = nextId++;
    const imageIds = page.images.map(() => nextId++);
    return { page, pageId, contentId, imageIds };
  });
  const objectCount = nextId - 1;
  const offsets = new Array<number>(objectCount + 1).fill(0);

  const beginObject = (id: number) => {
    offsets[id] = length;
    push(`${id} 0 obj\n`);
  };

  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

  beginObject(1);
  push("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  beginObject(2);
  const kids = entries.map((e) => `${e.pageId} 0 R`).join(" ");
  push(`<< /Type /Pages /Kids [${kids}] /Count ${entries.length} >>\nendobj\n`);

  for (const entry of entries) {
    const pw = round2(entry.page.width);
    const ph = round2(entry.page.height);
    const xobjects = entry.imageIds.map((id, i) => `/Im${i} ${id} 0 R`).join(" ");

    beginObject(entry.pageId);
    push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] ` +
        `/Resources << /XObject << ${xobjects} >> >> /Contents ${entry.contentId} 0 R >>\nendobj\n`,
    );

    const ops = entry.page.images
      .map(
        (img, i) =>
          `q\n${round2(img.w)} 0 0 ${round2(img.h)} ${round2(img.x)} ${round2(img.y)} cm\n/Im${i} Do\nQ\n`,
      )
      .join("");
    beginObject(entry.contentId);
    push(
      `<< /Length ${encoder.encode(ops).byteLength} >>\nstream\n${ops}endstream\nendobj\n`,
    );

    entry.page.images.forEach((img, i) => {
      beginObject(entry.imageIds[i]);
      push(
        `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} ` +
          `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.data.byteLength} >>\nstream\n`,
      );
      push(img.data);
      push("\nendstream\nendobj\n");
    });
  }

  const xrefOffset = length;
  let xref = `xref\n0 ${objectCount + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= objectCount; id += 1) {
    xref += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  push(xref);
  push(`trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  return new Blob(chunks, { type: "application/pdf" });
}

/** Mỗi thẻ một trang đúng kích thước thẻ. */
export function buildCardsPdf(images: PdfImage[]): Blob {
  if (images.length === 0) throw new Error("Không có thẻ nào để xuất.");
  return buildPdf(
    images.map((image) => ({
      width: image.pageWidth,
      height: image.pageHeight,
      images: [
        {
          data: image.data,
          width: image.width,
          height: image.height,
          x: 0,
          y: 0,
          w: image.pageWidth,
          h: image.pageHeight,
        },
      ],
    })),
  );
}

/* ------------------------------------------------------------------ *
 * Dàn thẻ trên khổ A4 — giữ đúng kích thước thật, tự sang trang mới
 * ------------------------------------------------------------------ */

export const A4_MM = { width: 210, height: 297 } as const;
const MM_TO_PT = 72 / 25.4;

export type SheetOptions = {
  /** Lề trang A4 (mm). */
  marginMm?: number;
  /** Khoảng cách giữa các thẻ (mm). */
  gapMm?: number;
};

/** Số thẻ vừa một trang A4 theo từng cỡ. */
export function sheetGrid(size: CardView["size"], options: SheetOptions = {}) {
  const margin = options.marginMm ?? 10;
  const gap = options.gapMm ?? 4;
  const mm = CARD_MM[size] ?? CARD_MM.standard;
  const cols = Math.max(
    1,
    Math.floor((A4_MM.width - margin * 2 + gap) / (mm.width + gap)),
  );
  const rows = Math.max(
    1,
    Math.floor((A4_MM.height - margin * 2 + gap) / (mm.height + gap)),
  );
  return { cols, rows, perPage: cols * rows, card: mm, margin, gap };
}

/** Xuất PDF khổ A4: thẻ giữ đúng mm, tự động sang trang khi hết chỗ. */
export async function cardSheetPdfBlob(
  views: CardView[],
  theme: CardTheme,
  logoUrl?: string | null,
  options: SheetOptions = {},
): Promise<Blob> {
  if (views.length === 0) throw new Error("Không có thẻ nào để xuất.");

  // Gộp theo cỡ để mỗi trang chỉ chứa một cỡ thẻ (tránh méo/lệch).
  const groups = new Map<CardView["size"], CardView[]>();
  for (const view of views) {
    const list = groups.get(view.size) ?? [];
    list.push(view);
    groups.set(view.size, list);
  }

  const pages: PdfPageSpec[] = [];

  for (const [size, list] of groups) {
    const grid = sheetGrid(size, options);
    const { cols, card, gap } = grid;
    const perPage = grid.perPage;

    const jpegs: PdfImage[] = [];
    for (const view of list) jpegs.push(await cardJpeg(view, theme, logoUrl, { rounded: false, guide: true }));

    const gridW = cols * card.width + (cols - 1) * gap;
    const gridH = grid.rows * card.height + (grid.rows - 1) * gap;
    const startX = (A4_MM.width - gridW) / 2;
    const startY = (A4_MM.height - gridH) / 2;

    for (let i = 0; i < jpegs.length; i += perPage) {
      const chunk = jpegs.slice(i, i + perPage);
      const placements: PdfPlacement[] = chunk.map((image, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        const xMm = startX + col * (card.width + gap);
        const topMm = startY + row * (card.height + gap);
        const yMm = A4_MM.height - topMm - card.height;
        return {
          data: image.data,
          width: image.width,
          height: image.height,
          x: round2(xMm * MM_TO_PT),
          y: round2(yMm * MM_TO_PT),
          w: round2(card.width * MM_TO_PT),
          h: round2(card.height * MM_TO_PT),
        };
      });
      pages.push({
        width: A4_MM.width * MM_TO_PT,
        height: A4_MM.height * MM_TO_PT,
        images: placements,
      });
    }
  }

  return buildPdf(pages);
}

function gridPages(
  jpegs: PdfImage[],
  grid: ReturnType<typeof sheetGrid>,
): PdfPageSpec[] {
  const { cols, card, gap, perPage } = grid;
  const gridW = cols * card.width + (cols - 1) * gap;
  const gridH = grid.rows * card.height + (grid.rows - 1) * gap;
  const startX = (A4_MM.width - gridW) / 2;
  const startY = (A4_MM.height - gridH) / 2;
  const pages: PdfPageSpec[] = [];

  for (let i = 0; i < jpegs.length; i += perPage) {
    const chunk = jpegs.slice(i, i + perPage);
    const placements = chunk.map((image, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const xMm = startX + col * (card.width + gap);
      const topMm = startY + row * (card.height + gap);
      const yMm = A4_MM.height - topMm - card.height;
      return {
        data: image.data,
        width: image.width,
        height: image.height,
        x: round2(xMm * MM_TO_PT),
        y: round2(yMm * MM_TO_PT),
        w: round2(card.width * MM_TO_PT),
        h: round2(card.height * MM_TO_PT),
      };
    });
    pages.push({
      width: A4_MM.width * MM_TO_PT,
      height: A4_MM.height * MM_TO_PT,
      images: placements,
    });
  }
  return pages;
}

export async function cardDuplexSheetPdfBlob(
  frontViews: CardView[],
  backViews: CardView[],
  theme: CardTheme,
  logoUrl: string | null,
  backInfo: CardBackInfo,
  options: SheetOptions = {},
): Promise<Blob> {
  if (frontViews.length === 0) throw new Error("Không có thẻ nào để xuất.");
  if (frontViews.length !== backViews.length) {
    throw new Error("Mặt trước và mặt sau không khớp nhau.");
  }

  const grid = sheetGrid(frontViews[0]!.size, options);
  const frontJpegs: PdfImage[] = [];
  const backJpegs: PdfImage[] = [];
  for (let i = 0; i < frontViews.length; i += 1) {
    frontJpegs.push(
      await cardJpeg(frontViews[i]!, theme, logoUrl, { rounded: false, guide: true }),
    );
    backJpegs.push(
      await cardBackJpeg(backViews[i]!, theme, backInfo, { rounded: false, guide: true }),
    );
  }

  const frontPages = gridPages(frontJpegs, grid);
  const backPages = gridPages(backJpegs, grid);
  const pages: PdfPageSpec[] = [];
  for (let i = 0; i < frontPages.length; i += 1) {
    pages.push(frontPages[i]!, backPages[i]!);
  }
  return buildPdf(pages);
}

export async function cardPairPdfBlob(
  views: CardView[],
  theme: CardTheme,
  logoUrl: string | null,
  backInfo: CardBackInfo,
): Promise<Blob> {
  if (views.length === 0) throw new Error("Không có thẻ nào để xuất.");
  const pages: PdfPageSpec[] = [];
  for (const view of views) {
    const front = await cardJpeg(view, theme, logoUrl);
    const back = await cardBackJpeg(view, theme, backInfo);
    for (const image of [front, back]) {
      pages.push({
        width: image.pageWidth,
        height: image.pageHeight,
        images: [
          {
            data: image.data,
            width: image.width,
            height: image.height,
            x: 0,
            y: 0,
            w: image.pageWidth,
            h: image.pageHeight,
          },
        ],
      });
    }
  }
  return buildPdf(pages);
}

export async function cardPdfBlob(
  views: CardView[],
  theme: CardTheme,
  logoUrl?: string | null,
): Promise<Blob> {
  const images: PdfImage[] = [];
  for (const view of views) {
    images.push(await cardJpeg(view, theme, logoUrl));
  }
  return buildCardsPdf(images);
}

/* ------------------------------------------------------------------ *
 * ZIP (phương thức store, không nén) — dùng khi tách mỗi thẻ một tệp
 * ------------------------------------------------------------------ */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.byteLength; i += 1) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** Ngày giờ theo định dạng MS-DOS (dùng cho ZIP). */
function dosDateTime(date = new Date()): { time: number; date: number } {
  const time =
    (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day =
    ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, date: day };
}

export function buildZip(files: { name: string; data: ByteArray }[]): Blob {
  const encoder = new TextEncoder();
  const parts: BlobPart[] = [];
  const entries: {
    nameBytes: Uint8Array;
    crc: number;
    size: number;
    offset: number;
  }[] = [];
  let offset = 0;
  const stamp = dosDateTime();

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const crc = crc32(file.data);
    const header = new Uint8Array(30 + nameBytes.byteLength);
    const view = new DataView(header.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 0, true);
    view.setUint16(8, 0, true);
    view.setUint16(10, stamp.time, true);
    view.setUint16(12, stamp.date, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, file.data.byteLength, true);
    view.setUint32(22, file.data.byteLength, true);
    view.setUint16(26, nameBytes.byteLength, true);
    view.setUint16(28, 0, true);
    header.set(nameBytes, 30);

    parts.push(header as unknown as BlobPart, file.data as unknown as BlobPart);
    entries.push({ nameBytes, crc, size: file.data.byteLength, offset });
    offset += header.byteLength + file.data.byteLength;
  }

  const centralStart = offset;
  for (const entry of entries) {
    const record = new Uint8Array(46 + entry.nameBytes.byteLength);
    const view = new DataView(record.buffer);
    view.setUint32(0, 0x02014b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 20, true);
    view.setUint16(8, 0, true);
    view.setUint16(10, 0, true);
    view.setUint16(12, stamp.time, true);
    view.setUint16(14, stamp.date, true);
    view.setUint32(16, entry.crc, true);
    view.setUint32(20, entry.size, true);
    view.setUint32(24, entry.size, true);
    view.setUint16(28, entry.nameBytes.byteLength, true);
    view.setUint16(30, 0, true);
    view.setUint16(32, 0, true);
    view.setUint16(34, 0, true);
    view.setUint16(36, 0, true);
    view.setUint32(38, 0, true);
    view.setUint32(42, entry.offset, true);
    record.set(entry.nameBytes, 46);

    parts.push(record as unknown as BlobPart);
    offset += record.byteLength;
  }

  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, offset - centralStart, true);
  endView.setUint32(16, centralStart, true);
  endView.setUint16(20, 0, true);
  parts.push(end as unknown as BlobPart);

  return new Blob(parts, { type: "application/zip" });
}