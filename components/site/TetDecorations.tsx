"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { X, Sparkles } from "lucide-react";
import { isTetExemptPath, readTetEnabled, subscribeTetEnabled } from "@/lib/tet";
import { TET_MASCOTS, TET_WISHES } from "@/components/site/TetMascotBadge";

const subscribeNoop = () => () => {};

type PetalSpec = {
  id: number;
  src: string;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
};

/** 24 phần tử rơi rộn ràng không khí Tết: hoa mai, hoa đào, cánh hoa, nụ, sao, bao lì xì nhỏ. */
const FALLING_ITEMS: PetalSpec[] = [
  { id: 1, src: "/images/tet-2027/falling-flower.webp", left: "2%", size: 24, duration: "13s", delay: "-1s", opacity: 0.9 },
  { id: 2, src: "/images/tet-2027/falling-petal.webp", left: "6%", size: 17, duration: "10.5s", delay: "-5s", opacity: 0.82 },
  { id: 3, src: "/images/tet-2027/hoa-mai-vang-5-canh.svg", left: "10%", size: 23, duration: "14.5s", delay: "-9s", opacity: 0.88 },
  { id: 4, src: "/images/tet-2027/falling-bud.webp", left: "14%", size: 19, duration: "12s", delay: "-3s", opacity: 0.8 },
  { id: 5, src: "/images/tet-2027/hoa-dao-hong-5-canh.svg", left: "18%", size: 22, duration: "13.5s", delay: "-7s", opacity: 0.86 },
  { id: 6, src: "/images/tet-2027/bao-li-xi-2027.svg", left: "23%", size: 22, duration: "16.5s", delay: "-4s", opacity: 0.82 },
  { id: 7, src: "/images/tet-2027/falling-petal.webp", left: "27%", size: 16, duration: "11s", delay: "-2s", opacity: 0.78 },
  { id: 8, src: "/images/tet-2027/falling-star.webp", left: "31%", size: 18, duration: "15s", delay: "-11s", opacity: 0.84 },
  { id: 9, src: "/images/tet-2027/hoa-mai-vang-5-canh.svg", left: "36%", size: 24, duration: "13.5s", delay: "-6s", opacity: 0.88 },
  { id: 10, src: "/images/tet-2027/falling-flower.webp", left: "40%", size: 21, duration: "12.5s", delay: "-8.5s", opacity: 0.86 },
  { id: 11, src: "/images/tet-2027/falling-petal.webp", left: "45%", size: 16, duration: "10.8s", delay: "-1.5s", opacity: 0.8 },
  { id: 12, src: "/images/tet-2027/hoa-dao-hong-5-canh.svg", left: "49%", size: 23, duration: "15.2s", delay: "-10s", opacity: 0.88 },
  { id: 13, src: "/images/tet-2027/falling-bud.webp", left: "54%", size: 18, duration: "11.8s", delay: "-4.2s", opacity: 0.8 },
  { id: 14, src: "/images/tet-2027/falling-flower.webp", left: "58%", size: 24, duration: "14s", delay: "-7.5s", opacity: 0.9 },
  { id: 15, src: "/images/tet-2027/falling-star.webp", left: "63%", size: 17, duration: "15.5s", delay: "-3.3s", opacity: 0.82 },
  { id: 16, src: "/images/tet-2027/hoa-mai-vang-5-canh.svg", left: "67%", size: 22, duration: "13.8s", delay: "-8s", opacity: 0.86 },
  { id: 17, src: "/images/tet-2027/bao-li-xi-2027.svg", left: "72%", size: 21, duration: "17s", delay: "-12s", opacity: 0.82 },
  { id: 18, src: "/images/tet-2027/falling-petal.webp", left: "76%", size: 16, duration: "11.2s", delay: "-6s", opacity: 0.78 },
  { id: 19, src: "/images/tet-2027/hoa-dao-hong-5-canh.svg", left: "80%", size: 23, duration: "14.8s", delay: "-9.5s", opacity: 0.86 },
  { id: 20, src: "/images/tet-2027/falling-flower.webp", left: "85%", size: 22, duration: "12.8s", delay: "-2.2s", opacity: 0.88 },
  { id: 21, src: "/images/tet-2027/falling-bud.webp", left: "89%", size: 18, duration: "11.5s", delay: "-5.8s", opacity: 0.8 },
  { id: 22, src: "/images/tet-2027/hoa-mai-vang-5-canh.svg", left: "93%", size: 21, duration: "13.2s", delay: "-4.6s", opacity: 0.86 },
  { id: 23, src: "/images/tet-2027/falling-petal.webp", left: "96%", size: 16, duration: "10.6s", delay: "-7.2s", opacity: 0.8 },
  { id: 24, src: "/images/tet-2027/falling-star.webp", left: "51%", size: 19, duration: "16.2s", delay: "-13s", opacity: 0.85 },
];

type FloatingState = {
  mascotIdx: number;
  wishIdx: number;
  showBubble: boolean;
  dismissed: boolean;
};

/**
 * Lớp trang trí Tết Đinh Mùi 2027 rộn ràng cho giao diện công khai:
 * - 24 hoa mai, hoa đào, cánh hoa, sao & bao lì xì rơi nhẹ
 * - Đôi lồng đèn đỏ 2027 + lồng đèn 3D đung đưa hai bên góc trên
 * - Đôi cành mai vàng đối xứng + pháo hoa lấp lánh + hoa góc dưới
 * - 2 bé linh vật nổi hai góc dưới (1 bé trên mobile, 2 bé trên desktop)
 *   thỉnh thoảng tự bật bong bóng lời chúc ngẫu nhiên, bấm để đổi lời chúc.
 * Bật/tắt nằm gọn trong bảng Màu sắc (ThemeSwitcher). Tự ẩn ở /admin.
 */
export default function TetDecorations() {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const enabled = useSyncExternalStore(subscribeTetEnabled, readTetEnabled, () => true);

  const [leftMascot, setLeftMascot] = useState<FloatingState>({
    mascotIdx: 0,
    wishIdx: 0,
    showBubble: false,
    dismissed: false,
  });

  const [rightMascot, setRightMascot] = useState<FloatingState>({
    mascotIdx: 2,
    wishIdx: 5,
    showBubble: false,
    dismissed: false,
  });

  // Thỉnh thoảng tự bật bong bóng chúc Tết ngẫu nhiên (luân phiên trái / phải)
  useEffect(() => {
    if (!mounted || !enabled || pathname?.startsWith("/admin") || isTetExemptPath(pathname)) return;

    let turn = 0;
    let hideTimer: number | null = null;

    const popRandom = () => {
      const side = turn % 2 === 0 ? "left" : "right";
      turn += 1;
      const nextWish = Math.floor(Math.random() * TET_WISHES.length);
      const nextMascot = Math.floor(Math.random() * TET_MASCOTS.length);

      if (side === "left") {
        setLeftMascot((prev) =>
          prev.dismissed
            ? prev
            : { ...prev, mascotIdx: nextMascot, wishIdx: nextWish, showBubble: true },
        );
      } else {
        setRightMascot((prev) =>
          prev.dismissed
            ? prev
            : { ...prev, mascotIdx: nextMascot, wishIdx: nextWish, showBubble: true },
        );
      }

      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        setLeftMascot((prev) => ({ ...prev, showBubble: false }));
        setRightMascot((prev) => ({ ...prev, showBubble: false }));
      }, 6000);
    };

    const initialTimer = window.setTimeout(popRandom, 2600);
    const interval = window.setInterval(popRandom, 12000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, [mounted, enabled, pathname]);

  if (!mounted || !enabled || pathname?.startsWith("/admin") || isTetExemptPath(pathname)) {
    return null;
  }

  const pokeLeft = () => {
    setLeftMascot((prev) => ({
      mascotIdx: (prev.mascotIdx + 1 + Math.floor(Math.random() * 3)) % TET_MASCOTS.length,
      wishIdx: (prev.wishIdx + 1 + Math.floor(Math.random() * 5)) % TET_WISHES.length,
      showBubble: true,
      dismissed: false,
    }));
  };

  const pokeRight = () => {
    setRightMascot((prev) => ({
      mascotIdx: (prev.mascotIdx + 1 + Math.floor(Math.random() * 3)) % TET_MASCOTS.length,
      wishIdx: (prev.wishIdx + 1 + Math.floor(Math.random() * 5)) % TET_WISHES.length,
      showBubble: true,
      dismissed: false,
    }));
  };

  const leftItem = TET_MASCOTS[leftMascot.mascotIdx];
  const rightItem = TET_MASCOTS[rightMascot.mascotIdx];

  return (
    <>
      {/* Lớp nền trang trí không chặn thao tác chuột */}
      <div
        aria-hidden="true"
        className="tet-fall-layer pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
      >
        {/* 24 cánh hoa mai, hoa đào, sao, bao lì xì rơi rộn ràng */}
        {FALLING_ITEMS.map((item) => (
          <img
            key={item.id}
            src={item.src}
            alt=""
            width={item.size}
            height={item.size}
            loading="lazy"
            decoding="async"
            className="tet-petal"
            style={{
              left: item.left,
              width: `${item.size}px`,
              height: `${item.size}px`,
              opacity: item.opacity,
              animationDuration: item.duration,
              animationDelay: item.delay,
            }}
          />
        ))}

        {/* Cành mai đối xứng hai bên góc trên (desktop >= xl) */}
        <img
          src="/images/tet-2027/bhx_lunar-gift-apricot-branch.svg"
          alt=""
          width={185}
          height={130}
          className="hidden xl:block fixed left-0 top-[102px] w-40 2xl:w-48 -scale-x-100 opacity-90 drop-shadow-sm"
        />
        <img
          src="/images/tet-2027/bhx_lunar-gift-apricot-branch.svg"
          alt=""
          width={185}
          height={130}
          className="hidden xl:block fixed right-0 top-[102px] w-40 2xl:w-48 opacity-90 drop-shadow-sm"
        />

        {/* Đôi lồng đèn chính hai bên (desktop >= lg) */}
        <img
          src="/images/tet-2027/long-den-do-2027.svg"
          alt=""
          width={72}
          height={104}
          className="tet-lantern hidden lg:block fixed left-3 top-[108px] w-16 xl:left-5 xl:w-[70px] drop-shadow-[0_10px_16px_rgba(125,9,18,0.34)]"
        />
        <img
          src="/images/tet-2027/long-den-do-2027.svg"
          alt=""
          width={72}
          height={104}
          className="tet-lantern tet-lantern-delay hidden lg:block fixed right-3 top-[108px] w-16 xl:right-5 xl:w-[70px] drop-shadow-[0_10px_16px_rgba(125,9,18,0.34)]"
        />

        {/* Lồng đèn phụ nhỏ bên trong (màn hình rộng >= 2xl) */}
        <img
          src="/images/tet-2027/mascots/3d-long-den-do.png"
          alt=""
          width={44}
          height={44}
          className="tet-lantern tet-lantern-delay hidden 2xl:block fixed left-[88px] top-[116px] w-11 opacity-90 drop-shadow-md"
        />
        <img
          src="/images/tet-2027/mascots/3d-long-den-do.png"
          alt=""
          width={44}
          height={44}
          className="tet-lantern hidden 2xl:block fixed right-[88px] top-[116px] w-11 opacity-90 drop-shadow-md"
        />

        {/* Pháo hoa cầu lấp lánh nhẹ hai góc trên */}
        <img
          src="/images/tet-2027/phao-hoa-cau.png"
          alt=""
          width={86}
          height={86}
          className="tet-firework-pulse hidden xl:block fixed left-16 top-[184px] w-16 opacity-65"
        />
        <img
          src="/images/tet-2027/phao-hoa-cau.png"
          alt=""
          width={86}
          height={86}
          className="tet-firework-pulse hidden xl:block fixed right-16 top-[184px] w-16 opacity-65"
        />

        {/* Hoa trang trí rực rỡ hai góc dưới */}
        <img
          src="/images/tet-2027/flower-corner-left.webp"
          alt=""
          width={120}
          height={120}
          className="hidden md:block fixed bottom-0 left-0 w-24 lg:w-28 opacity-85"
        />
        <img
          src="/images/tet-2027/flower-corner-right.webp"
          alt=""
          width={120}
          height={120}
          className="hidden md:block fixed bottom-0 right-0 w-24 lg:w-28 opacity-85"
        />
      </div>

      {/* Bé linh vật nổi góc dưới TRÁI (hiện cả mobile & desktop, trên thanh liên hệ mobile) */}
      {!leftMascot.dismissed && (
        <div className="fixed bottom-[64px] left-3 z-40 flex flex-col items-start md:bottom-4 md:left-4">
          {leftMascot.showBubble && (
            <div className="tet-bubble-pop relative mb-2 max-w-[230px] rounded-2xl rounded-bl-sm border-2 border-[#f5c542] bg-gradient-to-br from-[#fffdf5] to-[#fdebd0] px-3.5 py-2.5 text-xs font-semibold leading-snug text-[#6a1218] shadow-xl">
              <div className="mb-0.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[0.68rem] font-extrabold uppercase text-[#c8102e]">
                  <Sparkles size={11} /> {leftItem.name}
                </span>
                <button
                  type="button"
                  onClick={() => setLeftMascot((p) => ({ ...p, showBubble: false }))}
                  aria-label="Đóng lời chúc"
                  className="rounded-full p-0.5 text-[#8c3b2b] hover:bg-black/5"
                >
                  <X size={12} />
                </button>
              </div>
              <p>{TET_WISHES[leftMascot.wishIdx]}</p>
            </div>
          )}

          <div className="group relative flex items-end">
            <button
              type="button"
              onClick={pokeLeft}
              title="Bấm để nhận lời chúc Tết Đinh Mùi 2027!"
              aria-label="Linh vật chúc Tết góc trái — bấm để xem lời chúc ngẫu nhiên"
              className="relative grid h-16 w-16 place-items-center rounded-full border-2 border-[#f5c542]/90 bg-gradient-to-br from-[#fff8e1] to-[#fce5b5] p-1 shadow-[0_8px_22px_rgba(122,8,24,0.28)] transition hover:scale-110 md:h-[76px] md:w-[76px]"
            >
              <img
                src={leftItem.src}
                alt={leftItem.name}
                width={64}
                height={64}
                className="tet-mascot-bob h-full w-full object-contain"
              />
              <span className="absolute -bottom-1.5 rounded-full bg-[#c8102e] px-1.5 py-0.5 text-[0.6rem] font-extrabold text-[#fff3c4] shadow">
                Chúc Tết
              </span>
            </button>
            <button
              type="button"
              onClick={() => setLeftMascot((p) => ({ ...p, dismissed: true, showBubble: false }))}
              title="Ẩn linh vật góc trái"
              aria-label="Ẩn linh vật góc trái"
              className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full border border-line bg-surface/95 text-ink/70 opacity-0 shadow transition group-hover:opacity-100 hover:text-primary"
            >
              <X size={11} />
            </button>
          </div>
        </div>
      )}

      {/* Bé linh vật nổi góc dưới PHẢI (desktop >= lg, tách biệt hoàn toàn với FloatingContact ở giữa phải) */}
      {!rightMascot.dismissed && (
        <div className="fixed bottom-4 right-4 z-40 hidden flex-col items-end lg:flex">
          {rightMascot.showBubble && (
            <div className="tet-bubble-pop relative mb-2 max-w-[235px] rounded-2xl rounded-br-sm border-2 border-[#f5c542] bg-gradient-to-br from-[#fffdf5] to-[#fdebd0] px-3.5 py-2.5 text-xs font-semibold leading-snug text-[#6a1218] shadow-xl">
              <div className="mb-0.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[0.68rem] font-extrabold uppercase text-[#c8102e]">
                  <Sparkles size={11} /> {rightItem.name}
                </span>
                <button
                  type="button"
                  onClick={() => setRightMascot((p) => ({ ...p, showBubble: false }))}
                  aria-label="Đóng lời chúc"
                  className="rounded-full p-0.5 text-[#8c3b2b] hover:bg-black/5"
                >
                  <X size={12} />
                </button>
              </div>
              <p>{TET_WISHES[rightMascot.wishIdx]}</p>
            </div>
          )}

          <div className="group relative flex items-end">
            <button
              type="button"
              onClick={pokeRight}
              title="Bấm để nhận lời chúc Tết Đinh Mùi 2027!"
              aria-label="Linh vật chúc Tết góc phải — bấm để xem lời chúc ngẫu nhiên"
              className="relative grid h-[76px] w-[76px] place-items-center rounded-full border-2 border-[#f5c542]/90 bg-gradient-to-br from-[#fff8e1] to-[#fce5b5] p-1 shadow-[0_8px_22px_rgba(122,8,24,0.28)] transition hover:scale-110"
            >
              <img
                src={rightItem.src}
                alt={rightItem.name}
                width={64}
                height={64}
                className="tet-mascot-bob h-full w-full object-contain"
              />
              <span className="absolute -bottom-1.5 rounded-full bg-[#c8102e] px-1.5 py-0.5 text-[0.6rem] font-extrabold text-[#fff3c4] shadow">
                Lộc 2027
              </span>
            </button>
            <button
              type="button"
              onClick={() => setRightMascot((p) => ({ ...p, dismissed: true, showBubble: false }))}
              title="Ẩn linh vật góc phải"
              aria-label="Ẩn linh vật góc phải"
              className="absolute -left-1 -top-1 grid h-5 w-5 place-items-center rounded-full border border-line bg-surface/95 text-ink/70 opacity-0 shadow transition group-hover:opacity-100 hover:text-primary"
            >
              <X size={11} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
