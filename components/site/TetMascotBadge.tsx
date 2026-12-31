"use client";

import { useState, useSyncExternalStore } from "react";
import { RefreshCw } from "lucide-react";
import { readTetEnabled, subscribeTetEnabled } from "@/lib/tet";

export type TetMascotItem = {
  id: string;
  name: string;
  src: string;
};

export const TET_MASCOTS: TetMascotItem[] = [
  { id: "de-li-xi", name: "Bé Dê Lì Xì", src: "/images/tet-2027/mascots/chibi-de-li-xi.svg" },
  { id: "de-hoa-mai", name: "Bé Dê Hoa Mai", src: "/images/tet-2027/mascots/chibi-de-hoa-mai.svg" },
  { id: "lan-su-rong", name: "Bé Lân Xuân", src: "/images/tet-2027/mascots/chibi-lan-su-rong.svg" },
  { id: "than-tai", name: "Ông Thần Tài", src: "/images/tet-2027/mascots/chibi-than-tai.svg" },
  { id: "de-cau-doi", name: "Bé Dê Câu Đối", src: "/images/tet-2027/mascots/chibi-de-cau-doi.svg" },
  { id: "meo-than-tai", name: "Mèo Thần Tài", src: "/images/tet-2027/mascots/chibi-meo-than-tai.svg" },
  { id: "3d-de", name: "Dê Vàng 2027", src: "/images/tet-2027/mascots/3d-de-dinh-mui.png" },
  { id: "3d-rong", name: "Rồng Xuân 3D", src: "/images/tet-2027/mascots/3d-rong-xuan.png" },
  { id: "3d-lan", name: "Lân May Mắn", src: "/images/tet-2027/mascots/3d-mat-rong-lan.png" },
  { id: "3d-meo", name: "Mèo Chiêu Tài", src: "/images/tet-2027/mascots/3d-meo-may-man.png" },
];

export const TET_WISHES: string[] = [
  "Chúc Xuân Đinh Mùi 2027 An Khang – Thịnh Vượng!",
  "Năm mới sức khỏe dồi dào, bình an và luôn có nhau sát cánh!",
  "Vạn sự như ý – Tỷ sự như mơ – Triệu điều bất ngờ!",
  "Tấn tài tấn lộc, niềm vui rộn ràng ngập tràn mọi nhà!",
  "Xuân 2027 rực rỡ yêu thương, không ai bị bỏ lại phía sau!",
  "Phúc đầy nhà, lộc đầy tay, cả năm mạnh khỏe và hạnh phúc!",
  "Chúc bạn một năm mới rạng rỡ nụ cười, vững bước thành công!",
  "Lộc xuân gõ cửa, an lành ghé thăm, mọi điều hanh thông!",
  "Khai xuân Đinh Mùi phát tài, sức khỏe căng tràn sức sống!",
  "Chúc gia đình sum vầy, ấm áp yêu thương và bình an trọn vẹn!",
  "Xuân mới khởi đầu mới — tự tin, khỏe mạnh và tỏa sáng!",
  "Cung chúc tân xuân: Tài lộc dồi dào, vạn dặm bình an!",
  "Năm Đinh Mùi nhẹ nhàng, suôn sẻ và gặp thật nhiều điều tử tế!",
  "Chúc mọi điều tốt đẹp nhất sẽ đến với bạn trong năm 2027!",
];

const SLOT_OFFSET: Record<string, number> = {
  about: 0,
  services: 2,
  cta: 4,
  footer: 5,
};

const subscribeMounted = () => () => {};

/**
 * Bé linh vật chúc Tết rải theo từng khu vực trên trang chủ.
 * Bấm vào bé hoặc khung lời chúc để đổi ngẫu nhiên lời chúc & linh vật khác.
 */
export default function TetSectionMascot({
  slot,
  variant = "light",
  className = "",
}: {
  slot: "about" | "services" | "cta" | "footer";
  variant?: "light" | "dark";
  className?: string;
}) {
  const mounted = useSyncExternalStore(subscribeMounted, () => true, () => false);
  const tetEnabled = useSyncExternalStore(
    subscribeTetEnabled,
    readTetEnabled,
    () => true,
  );

  const seed = SLOT_OFFSET[slot] ?? 0;
  const [mascotIdx, setMascotIdx] = useState(seed % TET_MASCOTS.length);
  const [wishIdx, setWishIdx] = useState((seed * 3) % TET_WISHES.length);
  const [bouncing, setBouncing] = useState(false);

  if (!mounted || !tetEnabled) return null;

  const mascot = TET_MASCOTS[mascotIdx];
  const wish = TET_WISHES[wishIdx];

  const shuffle = () => {
    setMascotIdx((prev) => {
      const next = Math.floor(Math.random() * TET_MASCOTS.length);
      return next === prev ? (prev + 1) % TET_MASCOTS.length : next;
    });
    setWishIdx((prev) => {
      const next = Math.floor(Math.random() * TET_WISHES.length);
      return next === prev ? (prev + 1) % TET_WISHES.length : next;
    });
    setBouncing(true);
    window.setTimeout(() => setBouncing(false), 420);
  };

  const isDark = variant === "dark";

  return (
    <button
      type="button"
      onClick={shuffle}
      title="Bấm để nhận lời chúc Tết ngẫu nhiên khác"
      className={`group inline-flex max-w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
        isDark
          ? "border-[#f5c542]/45 bg-[#5c0612]/70 text-[#fff5d6] hover:border-[#f5c542]"
          : "border-[#f0c775] bg-gradient-to-r from-[#fff8e6] via-[#fffdf6] to-[#fdebd0] text-[#5c1618] shadow-sm"
      } ${className}`}
    >
      <img
        src={mascot.src}
        alt={mascot.name}
        width={56}
        height={56}
        className={`h-14 w-14 shrink-0 object-contain drop-shadow-sm transition-transform ${
          bouncing ? "scale-110 -rotate-6" : "tet-mascot-bob group-hover:scale-105"
        }`}
      />
      <div className="flex max-w-full min-w-0 flex-1 flex-col items-start gap-1.5">
        <span
          className={`inline-block max-w-full whitespace-nowrap rounded-full px-2 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide ${
            isDark
              ? "bg-[#f5b727] text-[#5c0612]"
              : "bg-[#c8102e] text-[#fff3c4]"
          }`}
        >
          {mascot.name}
        </span>
        <p
          className={`w-full text-xs font-semibold leading-snug sm:text-[0.8rem] ${
            isDark ? "text-[#fff7df]" : "text-[#4a1815]"
          }`}
        >
          “{wish}”
        </p>
        <span
          className={`inline-flex items-center gap-0.5 text-[0.68rem] font-semibold ${
            isDark ? "text-[#f5c542]/85" : "text-[#9c4221]"
          }`}
        >
          <RefreshCw size={10} /> Bấm đổi chúc
        </span>
      </div>
    </button>
  );
}
