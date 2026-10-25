"use client";

import { useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { approveAccountRequest, rejectAccountRequest } from "@/lib/admin/account-request-actions";
import { submitWithToast } from "@/lib/admin/submit-with-toast";
import { Field } from "@/components/admin/ui";
import { ROLE_LABELS, type AccountRequest, type PositionWithGroup, type Role } from "@/lib/types";

export default function ReviewForm({
  request,
  positions,
}: {
  request: AccountRequest;
  positions: PositionWithGroup[];
}) {
  const [pending, setPending] = useState<"approve" | "reject" | null>(null);
  const [note, setNote] = useState("");
  const [role, setRole] = useState<Role>("collaborator");
  const [positionId, setPositionId] = useState(request.position_id ?? "");

  const onRoleChange = (value: Role) => {
    setRole(value);
    // Gợi ý chức vụ theo nhóm quyền của vai trò vừa chọn.
    const match = positions.find((p) => p.position_groups?.role === value);
    if (match && !positionId) setPositionId(match.id);
  };

  const submit = async (kind: "approve" | "reject") => {
    if (pending) return;
    setPending(kind);
    try {
      const formData = new FormData();
      formData.set("id", request.id);
      formData.set("review_note", note);
      if (kind === "approve") {
        formData.set("role", role);
        formData.set("position_id", positionId);
      }
      await submitWithToast(
        formData,
        kind === "approve" ? approveAccountRequest : rejectAccountRequest,
        { loading: kind === "approve" ? "Đang duyệt..." : "Đang từ chối..." },
      );
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="space-y-3 border-t border-line bg-muted/40 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Vai trò hệ thống" hint="Quyết định mức truy cập dữ liệu.">
          <select
            value={role}
            onChange={(e) => onRoleChange(e.target.value as Role)}
            className="select"
          >
            {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Chức vụ" hint="Ghi trên thẻ nhân viên và quyết định kiểu thẻ.">
          <select
            value={positionId}
            onChange={(e) => setPositionId(e.target.value)}
            className="select"
          >
            <option value="">— Chưa gán —</option>
            {positions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Ghi chú duyệt / lý do từ chối">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={500}
          className="input"
          placeholder="Không bắt buộc"
        />
      </Field>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={Boolean(pending)}
          onClick={() => void submit("approve")}
          className="btn btn-primary !py-2.5 text-sm disabled:opacity-60"
        >
          {pending === "approve" ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Check size={16} />
          )}
          Duyệt & kích hoạt tài khoản
        </button>
        <button
          type="button"
          disabled={Boolean(pending)}
          onClick={() => void submit("reject")}
          className="btn btn-ghost !py-2.5 text-sm disabled:opacity-60"
        >
          {pending === "reject" ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <X size={16} />
          )}
          Từ chối
        </button>
      </div>
    </div>
  );
}
