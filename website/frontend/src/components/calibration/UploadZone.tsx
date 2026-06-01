"use client";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { Upload, AlertCircle } from "lucide-react";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
// eslint-disable-next-line @typescript-eslint/no-require-imports
const _uploadAnim = require("../../../public/animations/upload.json");
function getLottieData(_name: string) { return _uploadAnim ?? null; }

const MAX_FILE_SIZE = 50 * 1024 * 1024;

export default function UploadZone({ onFile, disabled }: { onFile: (f: File) => void; disabled?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handle = (file: File) => {
    setError(null);
    const isCsv = file.name.toLowerCase().endsWith(".csv") || file.type === "text/csv";
    if (!isCsv) {
      setError("Upload a CSV file. Excel files must be exported as CSV first.");
      return;
    }
    if (file.size === 0) {
      setError("This file is empty. Upload a CSV with y_true and y_prob or y_score columns.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("File exceeds the 50 MB free-checker limit.");
      return;
    }
    onFile(file);
  };

  const anim = getLottieData("upload.json");

  return (
    <div className="max-w-xl mx-auto">
      <button type="button" disabled={disabled}
        className={`w-full border-2 border-dashed rounded-2xl p-12 flex flex-col items-center gap-4 transition-all duration-200 ${dragOver ? "border-accent-violet" : "border-gray-300 dark:border-white/20 hover:border-accent-violet/50"} ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        style={dragOver ? { background: "rgba(124,58,237,0.05)" } : {}}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handle(f); }}>
        {anim ? <Lottie animationData={anim} loop autoplay style={{ width: 120, height: 120 }} /> : <Upload className="w-12 h-12 text-accent-violet" />}
        <div className="text-center">
          <p className="text-fore font-semibold mb-1">Drop your CSV here or click to browse</p>
          <p className="text-sm text-fore2">Required columns: <code className="text-accent-violet">y_true</code> (0/1) and <code className="text-accent-violet">y_prob</code> or <code className="text-accent-violet">y_score</code> (0.0 to 1.0)</p>
          <p className="text-xs text-fore3 mt-1">Max 50 MB · CSV only · 100 to 250,000 rows · no missing values in required columns</p>
        </div>
      </button>
      {error && <div className="mt-3 flex items-center gap-2 text-sm text-amber-500"><AlertCircle className="w-4 h-4" />{error}</div>}
      <input ref={inputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handle(f); }} />
      <div className="mt-6 card rounded-xl p-4">
        <p className="text-xs font-semibold text-fore3 uppercase tracking-wider mb-2">Sample CSV</p>
        <pre className="text-xs text-accent-violet font-mono">{`y_true,y_prob\n0,0.12\n1,0.77\n0,0.31`}</pre>
      </div>
    </div>
  );
}
