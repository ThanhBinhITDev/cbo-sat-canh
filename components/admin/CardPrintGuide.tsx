"use client";

import { CircleHelp } from "lucide-react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import guideStyles from "@/components/public/cardGuide.module.css";

type GuideStep = {
  element?: string;
  popover: {
    title: string;
    description: string;
    side?: "top" | "bottom" | "left" | "right";
    align?: "start" | "center" | "end";
  };
};

export default function CardPrintGuide({ enabled }: { enabled: boolean }) {
  const start = () => {
    const isMobile = window.innerWidth < 640;
    const steps: GuideStep[] = [
      {
        popover: {
          title: "Hướng dẫn duyệt và in thẻ",
          description:
              "Các thẻ gửi từ trang /tao-the hiện ở đây. Bạn có thể duyệt, gộp bản in A4 hai mặt hoặc in riêng từng người.",
        },
      },
      {
        element: '[data-tour="admin-card-summary"]',
        popover: {
          title: "1. Tổng quan đơn thẻ",
          description:
            "Bốn số liệu cho biết đang có bao nhiêu thẻ chờ duyệt, đã duyệt, đã in và bị từ chối.",
          side: "bottom",
        },
      },
      {
        element: '[data-tour="admin-card-list"]',
        popover: {
          title: "2. Danh sách thẻ gửi về",
          description:
            "Mỗi dòng là một yêu cầu của khách. Nhấn vào tên để mở trang chi tiết, xem đủ hai mặt thẻ rồi mới duyệt.",
          side: isMobile ? "top" : "left",
        },
      },
      {
        element: '[data-tour="admin-card-settings"]',
        popover: {
          title: "3. Cấu hình bản in",
          description:
            "Lề và khoảng cách A4 lấy từ Cài đặt giao diện. Đổi ở đó nếu bản gộp cần chỉnh lại.",
          side: "top",
        },
      },
    ];

    if (enabled) {
      steps.push(
        {
          element: '[data-tour="admin-card-toolbar"]',
          popover: {
            title: "4. Chọn thẻ cần in",
            description:
              "Tick từng thẻ hoặc dùng Chọn tất cả. Số thẻ đã chọn hiện ngay bên cạnh.",
            side: isMobile ? "top" : "bottom",
          },
        },
        {
          element: '[data-tour="admin-card-actions"]',
          popover: {
            title: "5. Duyệt hoặc từ chối",
            description:
              "Dùng Duyệt, Đã in, Từ chối hoặc nút tròn để đặt lại trạng thái chờ duyệt cho một thẻ.",
            side: isMobile ? "top" : "left",
            align: "start",
          },
        },
        {
          element: '[data-tour="admin-card-export"]',
          popover: {
            title: "6. Xuất bản in",
            description:
              "Chọn kích thước rồi bấm Đổi kích thước để áp dụng cho các thẻ đang chọn. Gộp A4 tạo một PDF, in riêng tạo ZIP từng người.",
            side: isMobile ? "top" : "left",
          },
        },
      );
    }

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
      smoothScroll: true,
      steps,
    }).drive();
  };

  return (
    <button
      type="button"
      onClick={start}
      className="btn btn-ghost !px-3 !py-2 !text-xs"
      title="Xem lại hướng dẫn duyệt và in thẻ"
    >
      <CircleHelp size={15} aria-hidden /> Hướng dẫn
    </button>
  );
}
