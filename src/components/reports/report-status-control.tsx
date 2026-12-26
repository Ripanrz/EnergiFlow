"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";
import { labelize } from "@/lib/format";
import { REPORT_STATUS_TRANSITIONS, type ReportStatus } from "@/lib/policies";

type Props = {
  reportId: string;
  status: ReportStatus;
  compact?: boolean;
  onUpdated: (status: ReportStatus) => void | Promise<void>;
};

export function ReportStatusControl({ reportId, status, compact = false, onUpdated }: Props) {
  const [nextStatus, setNextStatus] = useState<ReportStatus | "">("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const available = REPORT_STATUS_TRANSITIONS[status];

  if (available.length === 0) return null;

  async function updateStatus(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!nextStatus) return;
    if (nextStatus === "CLOSED" && !note.trim()) {
      toast.error("Catatan penutupan wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest(`/api/reports/${reportId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: nextStatus,
          ...(note.trim() ? { resolutionNote: note.trim() } : {}),
        }),
      });
      toast.success(`Status tiket diperbarui ke ${labelize(nextStatus)}.`);
      await onUpdated(nextStatus);
      setNextStatus("");
      setNote("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memperbarui status.");
    } finally {
      setSaving(false);
    }
  }

  return <form onSubmit={updateStatus} className={compact ? "mt-2 space-y-2" : "mt-4 space-y-3"}>
    <label className={`block text-xs font-semibold text-slate-600 ${compact ? "sr-only" : ""}`}>
      Status berikutnya
      <select
        aria-label="Status berikutnya"
        required
        value={nextStatus}
        onChange={event => {
          setNextStatus(available.find(option => option === event.target.value) ?? "");
          setNote("");
        }}
        disabled={saving}
        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
      >
        <option value="">Pilih status</option>
        {available.map(option => <option value={option} key={option}>{labelize(option)}</option>)}
      </select>
    </label>
    {nextStatus && <label className="block text-xs font-semibold text-slate-600">
      Catatan tindak lanjut {nextStatus === "CLOSED" ? "*" : "(opsional)"}
      <textarea
        rows={compact ? 2 : 4}
        maxLength={1500}
        required={nextStatus === "CLOSED"}
        value={note}
        onChange={event => setNote(event.target.value)}
        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-500"
        placeholder="Jelaskan hasil review, penyelesaian, atau alasan perubahan status..."
      />
    </label>}
    {nextStatus && <Button type="submit" size={compact ? "sm" : "md"} disabled={saving || (nextStatus === "CLOSED" && !note.trim())} className="w-full">
      {saving ? "Memproses..." : "Simpan status"}
    </Button>}
  </form>;
}
