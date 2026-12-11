"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { notify } from "@/lib/swal";
import {
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  ImagePlus,
  Loader2,
  Lock,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { Field } from "@/components/admin/ui";
import CardCanvas from "@/components/admin/CardCanvas";
import CardAvatarDropzone from "@/components/public/CardAvatarDropzone";
import CardBackCanvas from "@/components/public/CardBackCanvas";
import CardPairExports from "@/components/public/CardPairExports";
import TurnstileWidget from "@/components/public/TurnstileWidget";
import MotifSwatch from "@/components/card/MotifSwatch";
import guideStyles from "./cardGuide.module.css";
import {
  CARD_MOTIFS,
  CARD_MOTIF_KEYS,
  CARD_PALETTES,
  CARD_PALETTE_KEYS,
  type CardLogoOption,
} from "@/lib/card/config";
import { CARD_SIZE_LABELS, type CardView } from "@/lib/card/model";
import { MAX_CARD_AVATAR_BYTES } from "@/lib/card/request-utils";
import type { CardBackInfo } from "@/lib/card/render";
import type { CardMotif, CardPaletteKey, CardSize, CardStyle } from "@/lib/types";

const DRAFT_KEY = "cbo-card-request-draft-v1";
const CLIENT_KEY_KEY = "cbo-card-request-client-key-v1";
const SENT_ID_KEY = "cbo-card-request-sent-id-v1";
const GUIDE_SNOOZE_KEY = "cbo-card-guide-snooze-until-v1";
const GUIDE_SNOOZE_MS = 24 * 60 * 60 * 1000;
const GUIDE_LAST_STEP_INDEX = 7;

function createClientKey(): string {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function logoKeyForStyle(style: CardStyle, options: CardLogoOption[]): string {
  const preferred = style === "executive" ? "faviconDark" : "logoSquare";
  const fallback = style === "executive" ? "faviconLight" : undefined;
  return (
    options.find((option) => option.key === preferred)?.key ??
    (fallback ? options.find((option) => option.key === fallback)?.key : undefined) ??
    options[0]?.key ??
    preferred
  );
}

type ChoiceOption = { value: string; label: string };

function ChoiceSelect({
  value,
  options,
  onChange,
  label,
}: {
  value: string;
  options: ChoiceOption[];
  onChange: (value: string) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className="select flex w-full items-center justify-between gap-2 text-left"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="truncate">{selected?.label ?? ""}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-ink/70 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 max-h-60 overflow-auto rounded-xl border border-line bg-surface p-1 shadow-lg"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
                tabIndex={-1}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                  rootRef.current?.querySelector("button")?.blur();
                }}
                className={`cursor-pointer rounded-lg px-3 py-2 text-sm ${
                  isSelected
                    ? "bg-primary/10 font-bold text-primary"
                    : "text-ink/80 hover:bg-muted"
                }`}
              >
                {option.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

type Draft = {
  fullName: string;
  position: string;
  employeeCode: string;
};

type SavedDraft = {
  draft: Draft;
  avatarDataUrl: string | null;
  logoKey: string;
  style: CardStyle;
  paletteKey: CardPaletteKey;
  motif: CardMotif;
};

export type PublicCardBuilderProps = {
  logoOptions: CardLogoOption[];
  size: CardSize;
  backInfo: CardBackInfo;
  mode?: "export" | "submit";
  captchaSiteKey?: string;
  positionOptions?: string[];
};

export default function PublicCardBuilder({
  logoOptions,
  size,
  backInfo,
  mode = "export",
  captchaSiteKey = "",
  positionOptions = [],
}: PublicCardBuilderProps) {
  const [draft, setDraft] = useState<Draft>({
    fullName: "",
    position: "",
    employeeCode: "",
  });
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);
  const [logoKey, setLogoKey] = useState(() => logoKeyForStyle("member", logoOptions));
  const [style, setStyle] = useState<CardStyle>("member");
  const [paletteKey, setPaletteKey] = useState<CardPaletteKey>("cbo");
  const [motif, setMotif] = useState<CardMotif>("circles");
  const [readingFile, setReadingFile] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [clientKey, setClientKey] = useState<string | null>(null);
  const [website, setWebsite] = useState("");
  const [draftHydrated, setDraftHydrated] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);
  const guideAutoStartedRef = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      let key: string | null = null;
      try {
        key = localStorage.getItem(CLIENT_KEY_KEY);
      } catch {}
      if (!key || !/^[A-Za-z0-9_-]{8,120}$/.test(key)) {
        key = createClientKey();
        try {
          localStorage.setItem(CLIENT_KEY_KEY, key);
        } catch {}
      }
      setClientKey(key);
      try {
        const sent = localStorage.getItem(SENT_ID_KEY);
        if (sent) setSentId(sent);
      } catch {}
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as Partial<SavedDraft>;
          const value = saved.draft;
          setDraft({
            fullName: typeof value?.fullName === "string" ? value.fullName : "",
            position: typeof value?.position === "string" ? value.position : "",
            employeeCode: typeof value?.employeeCode === "string" ? value.employeeCode : "",
          });
          setAvatarDataUrl(typeof saved.avatarDataUrl === "string" ? saved.avatarDataUrl : null);
          const nextStyle =
            saved.style === "member" || saved.style === "executive" ? saved.style : "member";
          setStyle(nextStyle);
          setLogoKey(logoKeyForStyle(nextStyle, logoOptions));
          if (saved.paletteKey && saved.paletteKey in CARD_PALETTES) {
            setPaletteKey(saved.paletteKey as CardPaletteKey);
          }
          if (saved.motif && saved.motif in CARD_MOTIFS) {
            setMotif(saved.motif as CardMotif);
          }
        }
      } catch {} finally {
        setDraftHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [logoOptions]);

  useEffect(() => {
    if (!draftHydrated) return;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          draft,
          avatarDataUrl,
          logoKey,
          style,
          paletteKey,
          motif,
        } satisfies SavedDraft),
      );
    } catch {}
  }, [avatarDataUrl, draft, draftHydrated, logoKey, paletteKey, style, motif]);

  const selectedLogo = logoOptions.find((option) => option.key === logoKey) ?? logoOptions[0];
  const palette = CARD_PALETTES[paletteKey];

  const update =
    (key: keyof Draft) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setDraft((prev) => ({ ...prev, [key]: e.target.value }));

  const onAvatarFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      void notify({ icon: "error", title: "Sai định dạng", text: "Vui lòng chọn tệp hình ảnh." });
      return;
    }
    if (file.size > MAX_CARD_AVATAR_BYTES) {
      void notify({
        icon: "error",
        title: "Ảnh quá lớn",
        text: "Ảnh đại diện không được lớn hơn 10MB.",
      });
      return;
    }

    setReadingFile(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Không đọc được ảnh."));
        reader.readAsDataURL(file);
      });
      setAvatarDataUrl(dataUrl);
      void notify({ icon: "success", title: "Đã thêm ảnh đại diện" });
    } catch (error) {
      void notify({
        icon: "error",
        title: "Không đọc được ảnh",
        text: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setReadingFile(false);
    }
  };

  const preview = useMemo<CardView>(
    () => ({
      profileId: "public",
      fullName: draft.fullName.trim() || "Nguyễn Văn A",
      position: draft.position.trim() || "Thành viên",
      employeeCode: draft.employeeCode.trim() || "CB0001",
      email: "",
      joinedOn: null,
      roleLabel: "Thành viên",
      avatarUrl: avatarDataUrl || "",
      style,
      size,
      motif,
      theme: {
        primary: palette.primary,
        dark: palette.dark,
        accent: palette.accent,
        logoUrl: null,
      },
      logoUrl: selectedLogo?.url ?? null,
    }),
    [avatarDataUrl, draft, palette, selectedLogo?.url, size, style, motif],
  );

  const back = useMemo<CardBackInfo>(
    () => ({
      ...backInfo,
      logoUrl: selectedLogo?.url ?? null,
    }),
    [backInfo, selectedLogo?.url],
  );

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    if (!clientKey) {
      void notify({
        icon: "error",
        title: "Chưa sẵn sàng",
        text: "Vui lòng tải lại trang rồi gửi lại.",
      });
      return;
    }
    if (captchaSiteKey && !captchaToken) {
      void notify({
        icon: "error",
        title: "Chưa xác nhận captcha",
        text: "Vui lòng hoàn tất bước xác nhận chống spam rồi gửi lại.",
      });
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/card-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: draft.fullName,
          position: draft.position,
          employeeCode: draft.employeeCode,
          avatarDataUrl,
          clientKey,
          logoKey,
          cardStyle: style,
          size,
          paletteKey,
          motif,
          website,
          captchaToken,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        id?: string;
        updated?: boolean;
        message?: string;
      };
      if (!response.ok || !data.ok) {
        throw new Error(data.message || "Không gửi được thẻ. Vui lòng thử lại.");
      }
      const nextSentId = data.id ?? "ok";
      setSentId(nextSentId);
      try {
        localStorage.setItem(SENT_ID_KEY, nextSentId);
      } catch {}
      void notify({
        icon: "success",
        title: data.updated ? "Đã cập nhật thẻ" : "Đã gửi thẻ",
        text: data.updated
          ? "Thẻ cũ trên máy này đã được cập nhật và quay lại trạng thái chờ duyệt."
          : "Ban quản trị đã nhận yêu cầu và sẽ gộp thẻ vào bản in A4.",
        timer: 4500,
      });
    } catch (error) {
      void notify({
        icon: "error",
        title: "Không gửi được thẻ",
        text: error instanceof Error ? error.message : undefined,
        timer: 5000,
      });
    } finally {
      setSending(false);
      if (captchaSiteKey) {
        setCaptchaToken(null);
        setCaptchaResetKey((key) => key + 1);
      }
    }
  };

  const startGuide = useCallback(() => {
    const isMobile = window.innerWidth < 640;
    const avatarSide: "bottom" | "right" = isMobile ? "bottom" : "right";
    const previewSide: "top" | "left" = isMobile ? "top" : "left";
    const exportSide: "top" | "left" = isMobile ? "top" : "left";

    const submitStep = {
      element: '[data-tour="submit"]',
      popover: {
        title: sentId ? "6. Cập nhật thẻ" : "6. Gửi thẻ",
        description: sentId
          ? "Nhấn Cập nhật thẻ trên máy này để gửi thay đổi. Máy này chỉ có một yêu cầu."
          : "Nhấn Gửi thẻ cho ban quản trị. Sau đó nút đổi thành Cập nhật thẻ để gửi lại nếu cần.",
        side: "top" as const,
      },
    };

    const exportStep = {
      element: '[data-tour="export"]',
      popover: {
        title: mode === "submit" ? "7. Xuất thẻ" : "6. Xuất thẻ",
        description:
          "Tải 2 ảnh PNG hoặc PDF 2 mặt để gửi file hoặc in theo kích thước chung của hệ thống.",
        side: exportSide,
      },
    };

    driver({
      showProgress: true,
      progressText: "{{current}} / {{total}}",
      nextBtnText: "Tiếp",
      prevBtnText: "Quay lại",
      doneBtnText: "Xong",
      closeBtnLabel: "Đóng hướng dẫn",
      overlayColor: "rgba(15, 23, 42, 0.55)",
      stagePadding: isMobile ? 6 : 8,
      stageRadius: 14,
      popoverClass: guideStyles.popover,
      onPopoverRender: (popover, opts) => {
        popover.footerButtons
          .querySelectorAll(`.${guideStyles.snoozeButton}`)
          .forEach((button) => button.remove());
        popover.nextButton.style.display = "";

        if (opts.index !== GUIDE_LAST_STEP_INDEX) return;

        popover.nextButton.style.display = "none";
        const snoozeButton = document.createElement("button");
        snoozeButton.type = "button";
        snoozeButton.className = `driver-popover-footer-btn ${guideStyles.snoozeButton}`;
        snoozeButton.textContent = "Tôi biết rồi - không hiển thị lại trong 24 giờ";
        snoozeButton.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          window.localStorage.setItem(
            GUIDE_SNOOZE_KEY,
            String(Date.now() + GUIDE_SNOOZE_MS),
          );
          opts.driver.destroy();
        });
        popover.footerButtons.appendChild(snoozeButton);
      },
      smoothScroll: true,
      steps: [
        {
          popover: {
            title: "Hướng dẫn tạo thẻ",
            description:
              "Chỉ vài bước để điền thông tin, chọn phong cách, kiểm tra 2 mặt rồi xuất hoặc gửi thẻ.",
          },
        },
        {
          element: '[data-tour="fields"]',
          popover: {
            title: "1. Thông tin trên thẻ",
            description:
              "Điền họ tên, chức vụ và mã nhân viên. Bản xem trước cập nhật ngay khi bạn gõ.",
            side: "bottom",
            align: "start",
          },
        },
        {
          element: '[data-tour="avatar"]',
          popover: {
            title: "2. Ảnh đại diện",
            description:
              "Thả ảnh vào khung hoặc nhấn để chọn. Ảnh đã chọn hiện ngay trong khung, tối đa 10MB.",
            side: avatarSide,
            align: "start",
          },
        },
        {
          element: '[data-tour="style"]',
          popover: {
            title: "3. Phong cách thẻ",
            description:
              "Chọn logo vuông, kiểu thẻ và bảng màu. Mặt trước và mặt sau dùng chung bảng màu này.",
            side: "bottom",
            align: "start",
          },
        },
        {
          element: '[data-tour="size"]',
          popover: {
            title: "4. Kích thước in",
            description:
              "Kích thước thẻ do quản trị viên thiết lập cho toàn hệ thống, bạn không cần chỉnh lại.",
            side: "bottom",
          },
        },
        {
          element: '[data-tour="preview"]',
          popover: {
            title: "5. Xem trước 2 mặt",
            description:
              "Kiểm tra mặt trước và mặt sau trước khi xuất hoặc gửi thẻ để tránh sai nội dung.",
            side: previewSide,
          },
        },
        submitStep,
        exportStep,
      ],
    }).drive();
  }, [mode, sentId]);

  useEffect(() => {
    if (guideAutoStartedRef.current) return;
    guideAutoStartedRef.current = true;

    const snoozedUntil = Number(window.localStorage.getItem(GUIDE_SNOOZE_KEY) ?? 0);
    if (Number.isFinite(snoozedUntil) && Date.now() < snoozedUntil) return;

    const timer = window.setTimeout(() => startGuide(), 400);
    return () => window.clearTimeout(timer);
  }, [startGuide]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
      <form onSubmit={(e) => void onSubmit(e)} className="card grid gap-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
          <div>
            <h2 className="text-lg font-extrabold">Thông tin trên thẻ</h2>
            <p className="mt-1 text-sm text-ink/65">
              Thay đổi nội dung — bản xem trước mặt trước và mặt sau cập nhật ngay.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={startGuide}
              className="btn btn-ghost !px-3 !py-2 !text-xs"
            >
              <CircleHelp size={15} aria-hidden /> Hướng dẫn
            </button>
            <Sparkles size={20} className="text-primary" aria-hidden />
          </div>
        </div>

        <div data-tour="fields" className="grid gap-4 sm:grid-cols-2">
          <Field label="Họ và tên" required>
            <input
              value={draft.fullName}
              onChange={update("fullName")}
              className="input"
              placeholder="Nguyễn Văn A"
              maxLength={150}
              required
            />
          </Field>
          <Field label="Chức vụ">
            {positionOptions.length > 0 ? (
              <select
                value={draft.position}
                onChange={(e) => setDraft((prev) => ({ ...prev, position: e.target.value }))}
                className="input"
              >
                <option value="">Chọn chức vụ</option>
                {positionOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
                {draft.position && !positionOptions.includes(draft.position) && (
                  <option value={draft.position}>{draft.position}</option>
                )}
              </select>
            ) : (
              <input
                value={draft.position}
                onChange={update("position")}
                className="input"
                placeholder="Nhân viên cộng đồng"
                maxLength={150}
              />
            )}
          </Field>
          <Field label="Mã nhân viên">
            <input
              value={draft.employeeCode}
              onChange={update("employeeCode")}
              className="input"
              placeholder="CB0001"
              maxLength={30}
            />
          </Field>
        </div>

        <div data-tour="avatar" className="grid gap-3 rounded-xl border border-line p-4">
          <div className="flex items-center gap-2 text-sm font-bold">
            <ImagePlus size={17} className="text-primary" aria-hidden /> Ảnh đại diện
          </div>
          <div className="grid justify-items-center gap-3">
            <CardAvatarDropzone
              accept="image/png,image/jpeg,image/webp,image/gif"
              maxBytes={MAX_CARD_AVATAR_BYTES}
              value={avatarDataUrl}
              disabled={readingFile}
              onFile={(file) => void onAvatarFile(file)}
            />
            {avatarDataUrl && (
              <button
                type="button"
                onClick={() => setAvatarDataUrl(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/60 transition hover:text-primary"
              >
                <X size={14} aria-hidden /> Bỏ ảnh đã chọn
              </button>
            )}
            <span className="text-xs text-ink/55">PNG, JPG, WEBP hoặc GIF, tối đa 10MB.</span>
          </div>
        </div>

        <div data-tour="style" className="grid gap-4 sm:grid-cols-2">
          <Field label="Logo (cấu hình giao diện)">
            <ChoiceSelect
              label="Logo thẻ"
              value={logoKey}
              options={logoOptions.map((option) => ({
                value: option.key,
                label: option.label,
              }))}
              onChange={setLogoKey}
            />
          </Field>
          <Field label="Kiểu thẻ">
            <ChoiceSelect
              label="Kiểu thẻ"
              value={style}
              options={[
                { value: "member", label: "Thành viên — nền sáng" },
                { value: "executive", label: "Ban điều hành — nền đậm" },
              ]}
              onChange={(value) => {
                const nextStyle = value as CardStyle;
                setStyle(nextStyle);
                setLogoKey(logoKeyForStyle(nextStyle, logoOptions));
              }}
            />
          </Field>
        </div>

        <div
          data-tour="size"
          className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 rounded-xl bg-muted px-4 py-3 text-sm text-ink/70"
        >
          <Lock size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden />
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-2 font-medium text-ink">
              Kích thước in: <b>{CARD_SIZE_LABELS[size]}</b>
            </p>
            <p className="mt-0.5 text-xs text-ink/60">
              Do quản trị viên thiết lập cho toàn hệ thống.
            </p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">Bảng màu</p>
          <div className="flex flex-wrap gap-2">
            {CARD_PALETTE_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPaletteKey(key)}
                aria-pressed={paletteKey === key}
                className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition ${
                  paletteKey === key
                    ? "border-primary text-primary"
                    : "border-line text-ink/65 hover:border-primary"
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full ring-2 ring-white"
                  style={{ background: CARD_PALETTES[key].dark }}
                  aria-hidden
                />
                {CARD_PALETTES[key].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">Trang trí nền</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {CARD_MOTIF_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setMotif(key)}
                aria-pressed={motif === key}
                title={CARD_MOTIFS[key].label}
                className={`group flex flex-col items-center gap-1.5 rounded-xl border p-1.5 transition ${
                  motif === key
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-line hover:border-primary"
                }`}
              >
                <MotifSwatch motif={key} color={palette.dark} />
                <span className="truncate text-[10px] font-semibold text-ink/70">
                  {CARD_MOTIFS[key].label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="sr-only"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
        />

        {captchaSiteKey && (
          <div className="grid gap-2">
            <TurnstileWidget
              siteKey={captchaSiteKey}
              onToken={setCaptchaToken}
              resetKey={captchaResetKey}
            />
            <p className="text-xs text-ink/55">
              Xác nhận bảo vệ chống spam trước khi gửi thẻ.
            </p>
          </div>
        )}

        <button
          data-tour="submit"
          type="submit"
          disabled={sending}
          className="btn btn-primary !py-3 w-full justify-self-start disabled:opacity-60 sm:w-auto"
        >
            {sending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : sentId ? (
              <RefreshCw size={16} />
            ) : (
              <Send size={16} />
            )}
            {sentId ? "Cập nhật thẻ trên máy này" : "Gửi thẻ cho ban quản trị"}
        </button>

        {draftHydrated && (
          <p className="flex items-center gap-1.5 text-xs text-ink/55">
            <CheckCircle2 size={14} className="shrink-0 text-primary" aria-hidden />
            Thông tin nhập được lưu tự động trên trình duyệt này.
          </p>
        )}

        {sentId && (
          <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden />
            <p>
              Đã lưu thành công. Máy này chỉ có một yêu cầu; bấm nút bên trên sẽ cập nhật thẻ cũ.
              Mã yêu cầu: <b>{sentId.slice(0, 8)}</b>.
            </p>
          </div>
        )}
      </form>

      <div ref={exportRef} className="grid gap-4 self-start lg:sticky lg:top-24">
        <div data-tour="preview" className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <p className="text-sm font-bold text-primary">Xem trước 2 mặt</p>
            <p className="text-xs text-ink/55">{CARD_SIZE_LABELS[size]}</p>
          </div>
          <div className="grid gap-4 bg-muted/40 p-5 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-center text-xs font-bold text-ink/60">Mặt trước</p>
              <CardCanvas view={preview} maxWidth={260} />
            </div>
            <div>
              <p className="mb-2 text-center text-xs font-bold text-ink/60">Mặt sau</p>
              <CardBackCanvas view={preview} info={back} maxWidth={260} />
            </div>
          </div>
          <div data-tour="export" className="border-t border-line px-4 py-4">
            <CardPairExports view={preview} logoUrl={selectedLogo?.url ?? null} backInfo={back} />
          </div>
        </div>
        <p className="rounded-xl bg-muted px-4 py-3 text-xs leading-relaxed text-ink/70">
          Thẻ in đúng tỉ lệ thật theo kích thước chung của hệ thống. Ảnh PNG và PDF 2 mặt chỉ xử
          lý trên trình duyệt; nút gửi sẽ lưu thẻ cho ban quản trị gộp in A4.
        </p>
      </div>
    </div>
  );
}

