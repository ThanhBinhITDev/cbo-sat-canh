import {
  CARD_ORG_BRAND,
  CARD_ORG_LABEL,
  CARD_SIZES,
  type CardView,
} from "./model";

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

function paletteFor(view: CardView, theme: CardTheme): Palette {
  if (view.style === "executive") {
    return {
      bg: theme.dark,
      bgAlt: "#0F2A5C",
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

/* ------------------------------------------------------------------ *
 * Vẽ thẻ
 * ------------------------------------------------------------------ */

export async function drawCard(
  canvas: HTMLCanvasElement,
  view: CardView,
  theme: CardTheme,
  logoUrl?: string | null,
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Không tạo được canvas.");

  const size = CARD_SIZES[view.size] ?? CARD_SIZES.standard;
  const W = size.width;
  const H = size.height;
  const P = paletteFor(view, theme);
  const family = theme.fontFamily;

  canvas.width = W * CARD_SCALE;
  canvas.height = H * CARD_SCALE;
  ctx.setTransform(CARD_SCALE, 0, 0, CARD_SCALE, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const [avatar, logo] = await Promise.all([
    loadImage(view.avatarUrl),
    loadImage(logoUrl ?? null),
  ]);

  ctx.save();
  roundRect(ctx, 0, 0, W, H, Math.round(W * 0.085));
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
  ctx.globalAlpha = view.style === "executive" ? 0.1 : 0.06;
  ctx.fillStyle = view.style === "executive" ? "#FFFFFF" : theme.primary;
  ctx.beginPath();
  ctx.arc(W * 0.95, H * 0.12, W * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W * 0.06, H * 0.93, W * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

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
    ctx.font = `800 ${Math.round(dh * 0.44)}px ${family}`;
    ctx.fillText("CBO", W / 2, cursor + dh / 2);
    cursor += dh;
  }

  /* ---------------- 2. Tên tổ chức (2 dòng) ---------------- */
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const orgSize = Math.max(12, Math.round(W * 0.034));
  cursor += Math.round(H * 0.02);
  ctx.fillStyle = P.headerLabel;
  setLetterSpacing(ctx, "0.3px");
  ctx.font = `600 ${orgSize}px ${family}`;
  ctx.fillText(CARD_ORG_LABEL, W / 2, cursor);
  cursor += Math.round(orgSize * 1.4);
  ctx.fillStyle = P.headerBrand;
  ctx.font = `800 ${Math.round(orgSize * 1.14)}px ${family}`;
  ctx.fillText(CARD_ORG_BRAND.toUpperCase(), W / 2, cursor);
  cursor += Math.round(orgSize * 1.5);
  setLetterSpacing(ctx, "0px");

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
  const barH = Math.round(H * 0.005);
  const gapBar = Math.round(H * 0.022);

  const blockH =
    nameLines.length * nameLH + gapNP + posLines.length * posLH + gapBar + barH;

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

  // Gạch nhấn dưới chức vụ
  const barW = Math.round(W * 0.14);
  ctx.fillStyle = P.accentBar;
  ctx.fillRect(Math.round((W - barW) / 2), y + gapBar - barH, barW, barH);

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
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  await drawCard(canvas, view, theme, logoUrl);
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

async function cardJpeg(
  view: CardView,
  theme: CardTheme,
  logoUrl?: string | null,
): Promise<PdfImage> {
  const canvas = await renderCardCanvas(view, theme, logoUrl);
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

export function buildCardsPdf(images: PdfImage[]): Blob {
  if (images.length === 0) throw new Error("Không có thẻ nào để xuất.");

  const encoder = new TextEncoder();
  const chunks: BlobPart[] = [];
  let length = 0;

  const push = (data: string | Uint8Array) => {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    chunks.push(bytes as unknown as BlobPart);
    length += bytes.byteLength;
  };

  const objectCount = 2 + images.length * 3;
  const offsets = new Array<number>(objectCount + 1).fill(0);

  const beginObject = (id: number) => {
    offsets[id] = length;
    push(`${id} 0 obj\n`);
  };

  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

  beginObject(1);
  push("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  const kids = images.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
  beginObject(2);
  push(`<< /Type /Pages /Kids [${kids}] /Count ${images.length} >>\nendobj\n`);

  images.forEach((image, i) => {
    const pageId = 3 + i * 3;
    const contentId = pageId + 1;
    const imageId = pageId + 2;
    const pw = round2(image.pageWidth);
    const ph = round2(image.pageHeight);

    beginObject(pageId);
    push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] ` +
        `/Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`,
    );

    const content = `q\n${pw} 0 0 ${ph} 0 0 cm\n/Im0 Do\nQ\n`;
    beginObject(contentId);
    push(`<< /Length ${encoder.encode(content).byteLength} >>\nstream\n${content}endstream\nendobj\n`);

    beginObject(imageId);
    push(
      `<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.data.byteLength} >>\nstream\n`,
    );
    push(image.data);
    push("\nendstream\nendobj\n");
  });

  const xrefOffset = length;
  let xref = `xref\n0 ${objectCount + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= objectCount; id += 1) {
    xref += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  push(xref);
  push(`trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  return new Blob(chunks, { type: "application/pdf" });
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