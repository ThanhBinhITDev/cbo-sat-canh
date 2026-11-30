// Lucian UX/UI Prompt #432 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#432
"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import ImageCropper from "@/components/admin/ImageCropper";
import styles from "./u432.module.css";

type CardAvatarDropzoneProps = {
  accept: string;
  maxBytes: number;
  value?: string | null;
  disabled?: boolean;
  onFile: (file: File) => void | Promise<void>;
};

const EXT_COLORS: Record<string, string> = {
  png: "var(--brand-primary)",
  jpg: "var(--brand-accent)",
  jpeg: "var(--brand-accent)",
  webp: "var(--brand-primary)",
  gif: "var(--brand-accent)",
};

const cx = (...values: Array<string | false | undefined>) =>
  values.filter(Boolean).join(" ");

function formatSize(bytes: number) {
  return bytes < 1048576
    ? `${Math.max(1, Math.round(bytes / 1024))}KB`
    : `${(bytes / 1048576).toFixed(1)}MB`;
}

export default function CardAvatarDropzone({
  accept,
  maxBytes,
  value,
  disabled = false,
  onFile,
}: CardAvatarDropzoneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cropUrlRef = useRef<string | null>(null);
  const rafRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const busyRef = useRef(false);
  const dragDepthRef = useRef(0);

  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState("");
  const [fileName, setFileName] = useState("");
  const [progress, setProgress] = useState(0);
  const [detail, setDetail] = useState("");
  const [live, setLive] = useState("");
  const [ext, setExt] = useState({ label: "FILE", color: "var(--ux-ink-3)" });
  const [cropSrc, setCropSrc] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      if (cropUrlRef.current) URL.revokeObjectURL(cropUrlRef.current);
    };
  }, []);

  const later = (fn: () => void, ms: number) => {
    timersRef.current.push(
      window.setTimeout(() => {
        if (rootRef.current?.isConnected) fn();
      }, ms),
    );
  };

  const reset = () => {
    setPhase("");
    setDragging(false);
    setFileName("");
    setProgress(0);
    setDetail("");
    setLive("");
    busyRef.current = false;
  };

  const closeCrop = () => {
    if (cropUrlRef.current) URL.revokeObjectURL(cropUrlRef.current);
    cropUrlRef.current = null;
    setCropSrc(null);
    busyRef.current = false;
  };

  const beginUpload = (file: File) => {
    if (busyRef.current || disabled) return;
    const tooBig = file.size > maxBytes;
    const wrongType = !file.type.startsWith("image/");
    if (tooBig || wrongType) {
      upload(file);
      return;
    }
    busyRef.current = true;
    cropUrlRef.current = URL.createObjectURL(file);
    setCropSrc(cropUrlRef.current);
  };

  const finishCrop = (file: File) => {
    closeCrop();
    upload(file);
  };

  const upload = (file: File) => {
    if (busyRef.current || disabled) return;

    busyRef.current = true;
    const matched = /\.([a-z0-9]+)$/i.exec(file.name);
    const extension = (matched?.[1] ?? "file").toLowerCase();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tooBig = file.size > maxBytes;
    const wrongType = !file.type.startsWith("image/");
    const failed = tooBig || wrongType;

    cancelAnimationFrame(rafRef.current);
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    setExt({
      label: extension.slice(0, 4).toUpperCase(),
      color: EXT_COLORS[extension] ?? "#6B7280",
    });
    setDragging(false);
    setPhase("up");
    setFileName(file.name);
    setProgress(0);
    setDetail("");
    setLive("");

    const startedAt = performance.now() + (reduced ? 0 : 450);
    const duration = reduced ? 300 : 1500;
    void onFile(file);

    const step = (now: number) => {
      if (!rootRef.current?.isConnected) return;

      const k = Math.max(0, Math.min(1, (now - startedAt) / duration));
      let eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      if (failed) eased = Math.min(eased, 0.18);
      setProgress(eased);

      if (k < 1) {
        rafRef.current = requestAnimationFrame(step);
        return;
      }

      if (failed) {
        const message = tooBig
          ? `Ảnh vượt quá ${Math.round(maxBytes / 1048576)}MB`
          : "Chỉ nhận ảnh PNG, JPG, WEBP hoặc GIF";
        setPhase("err");
        setDetail(message);
        setLive(message);
      } else {
        setPhase("done");
        setDetail(formatSize(file.size));
        setLive(`${file.name} đã tải ảnh lên`);
      }

      later(() => {
        setPhase("out");
        later(reset, 350);
      }, reduced ? 900 : 1700);
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const openPicker = () => {
    if (!disabled && !busyRef.current) inputRef.current?.click();
  };

  const onDropZoneClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === inputRef.current) return;
    openPicker();
  };

  const onDropZoneKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    openPicker();
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (file) beginUpload(file);
  };

  const rootClasses = cx(
    styles.u432,
    dragging && styles["is-drag"],
    phase && styles["is-up"],
    phase === "done" && styles["is-done"],
    phase === "err" && styles["is-err"],
    phase === "out" && styles["is-out"],
  );

  return (
    <>
      <div ref={rootRef} className={rootClasses}>
      <div
        className={styles["u432-dz"]}
        role="button"
        tabIndex={0}
        aria-label="Thả hoặc chọn ảnh đại diện"
        aria-disabled={disabled}
        onClick={onDropZoneClick}
        onKeyDown={onDropZoneKeyDown}
        onDragEnter={(event) => {
          event.preventDefault();
          dragDepthRef.current += 1;
          if (!disabled && !busyRef.current) setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
          if (!dragDepthRef.current) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          dragDepthRef.current = 0;
          setDragging(false);
          const file = event.dataTransfer?.files?.[0];
          if (file) beginUpload(file);
        }}
      >
        <div className={styles["u432-idle"]}>
          {value ? (
            <>
              <img
                className={styles["u432-thumb"]}
                src={value}
                alt="Ảnh đại diện đã chọn"
                draggable={false}
              />
              <b>Đã chọn ảnh</b>
              <b aria-hidden="true">Nhấn để đổi ảnh</b>
            </>
          ) : (
            <>
              <span className={styles["u432-ar"]} aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M12 16V5M7 9.5 12 4.5l5 5" />
                  <path d="M5 15v2.5A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5V15" />
                </svg>
              </span>
              <b>Thả ảnh vào đây</b>
              <b aria-hidden="true">Buông để tải ảnh</b>
            </>
          )}
          <small>
            hoặc{" "}
            <button type="button" className={styles["u432-br"]} tabIndex={-1}>
              chọn ảnh
            </button>{" "}
            · PNG, JPG, WEBP, GIF
          </small>
        </div>

        <div className={styles["u432-up"]} aria-hidden="true">
          <div className={styles["u432-st"]}>
            <svg className={styles["u432-ring"]} viewBox="0 0 100 100">
              <circle className={styles.tk} cx="50" cy="50" r="46" />
              <circle
                className={styles.pg}
                cx="50"
                cy="50"
                r="46"
                style={{ strokeDashoffset: (289 * (1 - progress)).toFixed(1) }}
              />
            </svg>
            <svg className={styles["u432-doc"]} viewBox="0 0 50 62">
              <path
                className={styles.pp}
                d="M6 1h26l15 15v39a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V7a6 6 0 0 1 6-6z"
              />
              <path className={styles.fd} d="M32 1v10a5 5 0 0 0 5 5h10z" />
              <rect className={styles.ln} x="9" y="22" width="24" height="3" rx="1.5" />
              <rect className={styles.ln} x="9" y="29" width="30" height="3" rx="1.5" />
              <rect
                className={styles.tg}
                x="-4"
                y="40"
                width="28"
                height="14"
                rx="3.5"
                style={{ "--c": ext.color } as CSSProperties}
              />
              <text x="10" y="50" textAnchor="middle">
                {ext.label}
              </text>
            </svg>
            <span className={styles["u432-ok"]}>
              <svg viewBox="0 0 24 24">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            </span>
          </div>
          <p className={styles["u432-nm"]}>
            {fileName} <small>· {detail || `${Math.round(progress * 100)}%`}</small>
          </p>
        </div>

        <input
          ref={inputRef}
          className={styles["u432-file"]}
          type="file"
          accept={accept}
          tabIndex={-1}
          aria-hidden="true"
          disabled={disabled}
          onChange={onFileChange}
        />
      </div>
      <p className={styles["u432-live"]} role="status">
        {live}
      </p>
    </div>
    {cropSrc && (
        <ImageCropper
          src={cropSrc}
          onCancel={closeCrop}
          onCrop={finishCrop}
          aspect={1}
          cropShape="round"
          title="Cắt ảnh đại diện"
          hint="Kéo ảnh chọn vùng · khung tròn 1:1"
          maxDimension={800}
          fileNamePrefix="card-avatar"
        />
      )}
    </>
  );
}
