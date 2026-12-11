import type { CardMotif } from "@/lib/types";

/** Ô xem trước nhỏ của một kiểu trang trí nền, vẽ bằng CSS. */
export default function MotifSwatch({
  motif,
  color = "#1C4592",
}: {
  motif: CardMotif;
  color?: string;
}) {
  const a = `${color}2e`;
  const style: React.CSSProperties = { backgroundColor: "#ffffff", color };
  let bgImage: string | undefined;
  let bgSize: string | undefined;

  switch (motif) {
    case "dots":
      bgImage = `radial-gradient(${color} 30%, transparent 32%)`;
      bgSize = "9px 9px";
      break;
    case "grid":
      bgImage = `linear-gradient(${a} 1px, transparent 1px), linear-gradient(90deg, ${a} 1px, transparent 1px)`;
      bgSize = "8px 8px";
      break;
    case "diagonal":
      bgImage = `repeating-linear-gradient(45deg, ${a} 0 4px, transparent 4px 8px)`;
      break;
    case "waves":
      bgImage = `repeating-radial-gradient(circle at 50% 0, transparent 0 5px, ${a} 5px 7px, transparent 7px 14px)`;
      break;
    case "zebra":
      bgImage = `repeating-linear-gradient(0deg, ${a} 0 5px, transparent 5px 10px)`;
      break;
    case "crosshatch":
      bgImage = `repeating-linear-gradient(45deg, ${a} 0 1px, transparent 1px 6px), repeating-linear-gradient(-45deg, ${a} 0 1px, transparent 1px 6px)`;
      break;
    case "chevron":
      bgImage = `linear-gradient(135deg, ${a} 25%, transparent 25%), linear-gradient(225deg, ${a} 25%, transparent 25%)`;
      bgSize = "10px 10px";
      break;
    case "rays":
      bgImage = `repeating-conic-gradient(from 0deg at 80% 0%, ${a} 0deg 8deg, transparent 8deg 16deg)`;
      break;
    case "mesh":
      bgImage = `repeating-linear-gradient(45deg, ${a} 0 1px, transparent 1px 7px), repeating-linear-gradient(-45deg, ${a} 0 1px, transparent 1px 7px)`;
      break;
    case "bubbles":
      bgImage = `radial-gradient(circle at 25% 30%, ${a} 22%, transparent 24%), radial-gradient(circle at 70% 65%, ${a} 18%, transparent 20%), radial-gradient(circle at 60% 20%, ${a} 14%, transparent 16%)`;
      break;
    case "confetti":
      bgImage = `radial-gradient(circle, ${color} 18%, transparent 20%)`;
      bgSize = "8px 8px";
      break;
    case "hexagon":
      bgImage = `linear-gradient(30deg, ${a} 12%, transparent 12.5%, transparent 87%, ${a} 87.5%), linear-gradient(150deg, ${a} 12%, transparent 12.5%, transparent 87%, ${a} 87.5%)`;
      bgSize = "12px 20px";
      break;
    case "circles":
      bgImage = `radial-gradient(circle at 85% 15%, ${color} 35%, transparent 36%), radial-gradient(circle at 10% 90%, ${color} 30%, transparent 31%)`;
      break;
    case "solid":
      bgImage = "none";
      style.backgroundColor = a;
      break;
    case "none":
    default:
      bgImage = "none";
      break;
  }

  return (
    <span
      className="block aspect-[54/86] w-full overflow-hidden rounded-md ring-1 ring-line"
      style={{ ...style, backgroundImage: bgImage, backgroundSize: bgSize }}
      aria-hidden
    />
  );
}