"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ACCEPTED_FILES,
  DOCUMENT_KINDS,
  MAX_FILE_MB,
  type DocumentRow,
} from "@/lib/travelers";

type Kind = keyof typeof DOCUMENT_KINDS;

// Upload one document into the private "documents" bucket, under the
// customer's own folder (<user id>/<booking id>/...), which is what the
// storage policies check. Then record it in the documents table.
export function UploadButton({
  userId,
  bookingId,
  travelerId,
  kind,
  label,
  onDone,
}: {
  userId: string;
  bookingId: string;
  travelerId: string | null;
  kind: Kind;
  label: string;
  onDone: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`הקובץ גדול מדי (עד ${MAX_FILE_MB}MB).`);
      return;
    }
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${userId}/${bookingId}/${crypto.randomUUID()}.${ext}`;
    const upload = await supabase.storage.from("documents").upload(path, file, { contentType: file.type });
    if (upload.error) {
      setBusy(false);
      setError("ההעלאה נכשלה. אפשר להעלות תמונה (JPG, PNG, HEIC) או PDF.");
      return;
    }
    const { error: rowError } = await supabase.from("documents").insert({
      booking_id: bookingId,
      traveler_id: travelerId,
      kind,
      storage_path: path,
      file_name: file.name,
    });
    if (rowError) {
      await supabase.storage.from("documents").remove([path]);
      setBusy(false);
      setError("ההעלאה נכשלה. נסו שוב.");
      return;
    }
    setBusy(false);
    onDone();
  };

  return (
    <span className="inline-grid gap-1">
      <input ref={input} type="file" accept={ACCEPTED_FILES} onChange={onFile} className="hidden" />
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className="rounded-full px-4 py-2 text-sm font-bold ring-1 ring-brand-cyan/60 text-brand-cyan transition-colors hover:bg-brand-cyan/10 disabled:opacity-60"
      >
        {busy ? "מעלים..." : label}
      </button>
      {error && <span className="text-sm text-red-300">{error}</span>}
    </span>
  );
}

export function DocumentList({ documents, onChange }: { documents: DocumentRow[]; onChange: () => void }) {
  const [busyId, setBusyId] = useState<string | null>(null);
  if (!documents.length) return null;

  const open = async (doc: DocumentRow) => {
    // Open the tab now, inside the click, so pop-up blockers allow it.
    const tab = window.open("", "_blank");
    const { data } = await createClient().storage.from("documents").createSignedUrl(doc.storage_path, 120);
    if (data && tab) tab.location.href = data.signedUrl;
    else tab?.close();
  };

  const remove = async (doc: DocumentRow) => {
    if (!window.confirm(`למחוק את "${doc.file_name}"?`)) return;
    setBusyId(doc.id);
    const supabase = createClient();
    await supabase.storage.from("documents").remove([doc.storage_path]);
    await supabase.from("documents").delete().eq("id", doc.id);
    setBusyId(null);
    onChange();
  };

  return (
    <ul className="grid gap-2">
      {documents.map((doc) => (
        <li key={doc.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-white/5 px-4 py-2.5 text-sm">
          <span className="font-bold text-brand-cyan">{DOCUMENT_KINDS[doc.kind as Kind] ?? doc.kind}</span>
          <bdi className="min-w-0 flex-1 truncate text-white/75">{doc.file_name}</bdi>
          <button type="button" onClick={() => open(doc)} className="underline underline-offset-4 hover:text-brand-cyan">
            צפייה
          </button>
          <button
            type="button"
            disabled={busyId === doc.id}
            onClick={() => remove(doc)}
            className="text-white/60 underline underline-offset-4 hover:text-red-300 disabled:opacity-50"
          >
            מחיקה
          </button>
        </li>
      ))}
    </ul>
  );
}
