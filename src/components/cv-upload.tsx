"use client";

import { useEffect, useState } from "react";

async function readCv(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".txt")) return file.text();
  const buffer = await file.arrayBuffer();
  if (name.endsWith(".pdf")) {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf, { mergePages: false });
    return text.join("\n");
  }
  if (name.endsWith(".docx")) {
    const mammoth = (await import("mammoth")).default;
    return (await mammoth.extractRawText({ arrayBuffer: buffer })).value;
  }
  throw new Error("Unsupported file");
}

const HINT = "PDF, Word (.docx) or .txt, up to 5 MB";

export default function CvUpload({ value, onText }: { value: string; onText: (text: string) => void }) {
  const [message, setMessage] = useState(HINT);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!file?.name.toLowerCase().endsWith(".pdf")) return setPreview("");
    const url = URL.createObjectURL(new Blob([file], { type: "application/pdf" }));
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function handle(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const picked = input.files?.[0];
    if (!picked) return;
    input.value = "";
    if (picked.size > 5 * 1024 * 1024) return setMessage("That file is over 5 MB.");
    setMessage("Reading your CV…");
    try {
      const text = (await readCv(picked)).trim();
      if (!text) return setMessage("No text found. Scanned or image PDFs won't work.");
      onText(text.slice(0, 8000));
      setFile(picked);
      setMessage(
        text.length > 8000
          ? "Cut to 8,000 characters. Check the end, then click Save CV."
          : "Check the text below, then click Save CV."
      );
    } catch {
      setMessage("Couldn't read that file. Use PDF, .docx or .txt.");
    }
  }

  function remove() {
    if (!window.confirm("Remove this CV?")) return;
    onText("");
    setFile(null);
    setMessage("Removed. Click Save CV to confirm, or upload another.");
  }

  return (
    <div className="my-4 rounded-xl border-2 border-dashed border-indigo-300 bg-white p-5">
      <p className="font-semibold text-slate-900">{file ? file.name : "Upload your CV"}</p>
      <p role="status" className="mb-3 text-sm text-slate-600">{message}</p>
      <div className="flex flex-wrap gap-3">
        <label className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white focus-within:outline-2">
          {value ? "Replace CV" : "Choose file"}
          <input type="file" accept=".pdf,.docx,.txt" onChange={handle} className="sr-only" />
        </label>
        {value && (
          <button type="button" onClick={remove} className="rounded-lg border border-rose-300 px-4 py-2 text-sm font-medium text-rose-700">
            Remove CV
          </button>
        )}
      </div>
      {preview && <iframe src={preview} title="CV preview" className="mt-4 h-96 w-full rounded-lg border" />}
    </div>
  );
}