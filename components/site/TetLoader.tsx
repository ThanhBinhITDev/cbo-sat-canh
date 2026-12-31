"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";

/**
 * Bộ linh vật & hình trang trí dùng cho loader Tết.
 * Toàn bộ ảnh nằm trong /public/images/tet-2027 (bộ tài nguyên Tết 2027).
 */
export const TET_LOADER_MASCOTS = [
  "/images/tet-2027/mascots/3d-de-dinh-mui.png",
  "/images/tet-2027/mascots/chibi-de-li-xi.svg",
  "/images/tet-2027/mascots/3d-rong-xuan.png",
  "/images/tet-2027/mascots/chibi-meo-than-tai.svg",
  "/images/tet-2027/mascots/3d-mat-rong-lan.png",
  "/images/tet-2027/mascots/chibi-de-hoa-mai.svg",
  "/images/tet-2027/mascots/3d-quyt-vang.png",
  "/images/tet-2027/mascots/chibi-than-tai.svg",
  "/images/tet-2027/mascots/3d-long-den-do.png",
  "/images/tet-2027/mascots/chibi-lan-su-rong.svg",
];

/** Hoa lá rơi quanh màn hình chờ. */
const FALLING = [
  { src: "/images/tet-2027/hoa-mai-vang-5-canh.svg", left: "4%", size: 34, delay: "0s", dur: "9s" },
  { src: "/images/tet-2027/falling-petal.webp", left: "13%", size: 22, delay: "1.6s", dur: "7.5s" },
  { src: "/images/tet-2027/hoa-dao-hong-5-canh.svg", left: "23%", size: 30, delay: "3.1s", dur: "10s" },
  { src: "/images/tet-2027/falling-flower.webp", left: "35%", size: 24, delay: "0.8s", dur: "8s" },
  { src: "/images/tet-2027/falling-star.webp", left: "47%", size: 20, delay: "2.4s", dur: "9.5s" },
  { src: "/images/tet-2027/hoa-mai-vang-5-canh.svg", left: "58%", size: 28, delay: "4s", dur: "8.5s" },
  { src: "/images/tet-2027/bao-li-xi-2027.svg", left: "69%", size: 26, delay: "1.2s", dur: "11s" },
  { src: "/images/tet-2027/falling-petal.webp", left: "78%", size: 20, delay: "3.6s", dur: "7s" },
  { src: "/images/tet-2027/hoa-dao-hong-5-canh.svg", left: "87%", size: 30, delay: "0.4s", dur: "9.5s" },
  { src: "/images/tet-2027/falling-flower.webp", left: "94%", size: 22, delay: "2.8s", dur: "8.2s" },
];

type Props = {
  /** Hiện lớp phủ đang tắt dần (opacity 0). */
  fading?: boolean;
  /** Dòng chữ dưới linh vật. */
  text?: string;
};

/**
 * Loader Tết Đinh Mùi 2027: nền đỏ nhung, viền vàng, hoa lá rơi,
 * linh vật 3D/chibi ở giữa kèm vòng sáng và thanh tiến trình chạy.
 */
export default function TetLoader({ fading = false, text = "" }: Props) {
  const [mascotIdx, setMascotIdx] = useState(0);

  // Xoay linh vật theo nhịp trong lúc chờ: mở đầu là Dê vàng 2027,
  // sau đó nhảy ngẫu nhiên rồi lần lượt qua các bé khác.
  useEffect(() => {
    let first = true;
    const id = window.setInterval(() => {
      setMascotIdx((prev) => {
        if (first) {
          first = false;
          const pick = Math.floor(Math.random() * TET_LOADER_MASCOTS.length);
          return pick === prev ? (prev + 1) % TET_LOADER_MASCOTS.length : pick;
        }
        return (prev + 1) % TET_LOADER_MASCOTS.length;
      });
    }, 1500);
    return () => window.clearInterval(id);
  }, []);

  const mascot = TET_LOADER_MASCOTS[mascotIdx];

  const label = text.trim();
  const layerStyle = useMemo<CSSProperties>(
    () => ({
      background:
        "radial-gradient(120% 90% at 50% 38%, #a3121f 0%, #7a0818 46%, #4c0410 100%)",
    }),
    [],
  );

  return (
    <div
      id="tet-loader"
      role="status"
      aria-label={label || "Đang tải"}
      className="tet-loader fixed inset-0 z-[100] grid place-items-center overflow-hidden transition-opacity duration-300"
      style={layerStyle}
      data-fading={fading ? "1" : "0"}
    >
      {/* Hoa văn song vàng mờ làm nền */}
      <div
        className="tet-loader-pattern pointer-events-none absolute inset-0 opacity-[0.16]"
        aria-hidden
      />

      {/* Hai góc hoa văn vàng */}
      <img
        src="/images/tet-2027/goc-khung-hoa-van-tet.svg"
        alt=""
        aria-hidden
        className="tet-loader-corner tet-loader-corner-tl"
      />
      <img
        src="/images/tet-2027/goc-khung-hoa-van-tet.svg"
        alt=""
        aria-hidden
        className="tet-loader-corner tet-loader-corner-br"
      />

      {/* Hoa lá rơi */}
      <div className="tet-loader-fall pointer-events-none absolute inset-0" aria-hidden>
        {FALLING.map((item, i) => (
          <img
            key={i}
            src={item.src}
            alt=""
            className="tet-petal"
            style={{
              left: item.left,
              width: item.size,
              height: item.size,
              animationDuration: item.dur,
              animationDelay: item.delay,
            }}
          />
        ))}
      </div>

      {/* Khối giữa */}
      <div className="relative z-10 flex w-full max-w-[min(92vw,560px)] flex-col items-center px-5 text-center">
        <div className="tet-loader-stage">
          <span className="tet-loader-halo" aria-hidden />
          <img key={mascot} src={mascot} alt="" aria-hidden className="tet-loader-mascot" />
        </div>

        <img
          src="/images/tet-2027/logo-tet-ngang-trang.svg"
          alt=""
          aria-hidden
          className="tet-loader-logo"
        />

        <div className="tet-loader-bar" aria-hidden>
          <span />
        </div>

        {label && <p className="tet-loader-text">{label}</p>}
      </div>
    </div>
  );
}
