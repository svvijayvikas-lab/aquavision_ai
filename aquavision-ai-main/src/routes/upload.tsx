import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHeader } from "@/components/page-shell";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  Brain,
  X,
  ImageIcon,
  Sparkles,
  Download,
  RotateCcw,
  CheckCircle2,
  Fish,
} from "lucide-react";
import { jsPDF } from "jspdf";

export const Route = createFileRoute("/upload")({
  head: () => ({
    meta: [
      { title: "Upload Image — AquaVision AI" },
      {
        name: "description",
        content:
          "Upload an underwater image, enhance it with CLAHE, and classify it with a deep learning model.",
      },
      { property: "og:title", content: "Upload Image — AquaVision AI" },
      {
        property: "og:description",
        content: "Drag and drop an underwater image to enhance and classify.",
      },
    ],
  }),
  component: Upload,
});

type PredictionResult = {
  original: string;
  enhanced: string;
  label: string;
  confidence: string;
  scores?: {
    Fish: number;
    Coral: number;
  };
  timestamp: number;
};

function CoralIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Main trunk */}
      <path d="M11.5 20.5c0-3 .5-5.5 2-8.5 1-2 2.5-3.5 4.5-4.5" />
      {/* Top-left fork */}
      <path d="M12.3 13.5c-1-2.5-1.3-5-1.3-8" />
      <path d="M11.1 7.5C9.8 6.5 9.2 5.3 9 4" />
      <path d="M11.2 7.5c1.1-1 1.7-2.1 1.9-3.5" />
      {/* Left main branch */}
      <path d="M11.6 16.5C8.5 15.5 6.5 13 5.5 9.5" />
      <path d="M8.4 14.3c-1.4.4-2.8.1-4-.8" />
      <path d="M7.8 11.8c.2-1.2.8-2.2 1.7-3" />
      {/* Right branches */}
      <path d="M15.8 9.2c.2-1.3.7-2.4 1.6-3.4" />
      <path d="M12.2 17.5c2.2-.3 4.2-1.3 5.8-3" />
      <path d="M15.2 16.5c.7-1.1 1-2.3.9-3.6" />
    </svg>
  );
}

const HISTORY_KEY = "aquavision:history";
const MAX_HISTORY = 20;

// CLAHE-inspired enhancement
async function enhanceImage(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas unsupported"));
      ctx.filter = "contrast(1.35) saturate(1.4) brightness(1.08)";
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

function saveToHistory(result: PredictionResult) {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const list: PredictionResult[] = raw ? JSON.parse(raw) : [];
    list.unshift(result);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_HISTORY)));
  } catch {
    /* ignore quota errors */
  }
}

async function generatePdfReport(data: PredictionResult) {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;

  // Header band
  pdf.setFillColor(15, 42, 82);
  pdf.rect(0, 0, pageWidth, 90, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(22);
  pdf.text("AquaVision AI", margin, 45);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);
  pdf.text("Underwater Image Enhancement & Classification Report", margin, 68);

  let y = 120;
  pdf.setTextColor(30, 30, 30);
  pdf.setFontSize(10);
  pdf.text(`Generated: ${new Date(data.timestamp).toLocaleString()}`, margin, y);
  y += 24;

  // Images side by side
  const imgW = (contentWidth - 16) / 2;
  const imgH = imgW * 0.75;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.text("Original Image", margin, y);
  pdf.text("CLAHE Enhanced", margin + imgW + 16, y);
  y += 8;

  try {
    pdf.addImage(data.original, "JPEG", margin, y, imgW, imgH);
  } catch {
    /* ignore */
  }
  try {
    pdf.addImage(data.enhanced, "JPEG", margin + imgW + 16, y, imgW, imgH);
  } catch {
    /* ignore */
  }
  y += imgH + 32;

  // Prediction card
  pdf.setFillColor(230, 244, 255);
  pdf.setDrawColor(120, 190, 230);
  pdf.roundedRect(margin, y, contentWidth, 110, 8, 8, "FD");

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(80, 100, 120);
  pdf.text("PREDICTED CLASS", margin + 18, y + 24);
  pdf.text("CONFIDENCE SCORE", margin + contentWidth / 2 + 18, y + 24);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(22);
  pdf.setTextColor(15, 82, 140);
  pdf.text(data.label, margin + 18, y + 58);
  pdf.text(`${data.confidence}%`, margin + contentWidth / 2 + 18, y + 58);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(80, 100, 120);
  pdf.text("Model: basic_cnn_binary (Fish / Coral)", margin + 18, y + 90);
  pdf.text("Enhancement: CLAHE contrast/color restoration", margin + 18, y + 102);

  // Footer
  pdf.setFontSize(8);
  pdf.setTextColor(120, 130, 140);
  pdf.text(
    "AquaVision AI — Automated Underwater Image Identification and Classification",
    margin,
    pdf.internal.pageSize.getHeight() - 24,
  );

  pdf.save(`aquavision-report-${data.timestamp}.pdf`);
}

function Upload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [enhanced, setEnhanced] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState<string>("Awaiting image");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const handleClear = () => {
    setPreview(null);
    setEnhanced(null);
    setResult(null);
    setStatus("Awaiting image");
    setDragOver(false);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setStatus("Please upload an image file");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      setEnhanced(null);
      setResult(null);
      setStatus("Enhancing with CLAHE...");
      setBusy(true);
      try {
        const enh = await enhanceImage(dataUrl);
        setEnhanced(enh);
        setStatus("Running classification...");

        const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const form = new FormData();
        form.append("file", blob, "upload.jpg");

        const resp = await fetch(`${apiUrl}/predict`, { method: "POST", body: form });
        if (!resp.ok) throw new Error(await resp.text());
        const data = (await resp.json()) as {
          label: string;
          confidence: number;
          scores?: { Fish: number; Coral: number };
        };

        const fallbackScores =
          data.label === "Fish"
            ? { Fish: data.confidence, Coral: Number((100 - data.confidence).toFixed(2)) }
            : { Fish: Number((100 - data.confidence).toFixed(2)), Coral: data.confidence };

        const finalResult: PredictionResult = {
          original: dataUrl,
          enhanced: enh,
          label: data.label,
          confidence: data.confidence.toFixed(1),
          scores: data.scores ?? fallbackScores,
          timestamp: Date.now(),
        };
        setResult(finalResult);
        saveToHistory(finalResult);
        setStatus("Analysis complete");
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Processing failed";
        setStatus(`Error: ${msg}`);
      } finally {
        setBusy(false);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const clear = () => {
    setPreview(null);
    setEnhanced(null);
    setResult(null);
    setStatus("Awaiting image");
  };

  useEffect(() => {
    if (result && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  const conf = result ? parseFloat(result.confidence) : 0;

  return (
    <PageShell>
      <PageHeader
        eyebrow="Upload"
        title="Drop an Underwater Image"
        description="Drag & drop a photo or pick one from your device. We'll enhance it with CLAHE and classify it with AI — results appear below."
      />

      <section className="pb-8">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`glass-card animate-fade-up rounded-3xl p-8 transition-all ${
            dragOver ? "ring-4 ring-primary/40" : ""
          }`}
        >
          {!preview ? (
            <div className="flex flex-col items-center gap-4 py-10 text-center">
              <div className="grid h-20 w-20 place-items-center rounded-full ocean-gradient text-white animate-float">
                <UploadCloud className="h-10 w-10" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Drag & drop your image here</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  PNG, JPG, or WEBP — up to 10MB
                </p>
              </div>
              <button className="btn-ocean" onClick={() => inputRef.current?.click()}>
                <ImageIcon className="h-4 w-4" /> Upload Image
              </button>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Original
                  </span>
                  <button
                    onClick={clear}
                    className="grid h-8 w-8 place-items-center rounded-full bg-destructive/20 text-destructive hover:bg-destructive/30"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <img
                  src={preview}
                  alt="Uploaded preview"
                  className="w-full rounded-2xl object-cover"
                />
              </div>
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                  <Sparkles className="h-3.5 w-3.5" /> CLAHE Enhanced
                </div>
                {enhanced ? (
                  <img
                    src={enhanced}
                    alt="Enhanced preview"
                    className="w-full rounded-2xl object-cover"
                  />
                ) : (
                  <div className="grid aspect-square w-full place-items-center rounded-2xl bg-primary/10 text-sm text-muted-foreground">
                    Enhancing…
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Status:{" "}
          <span className={busy ? "font-semibold text-accent" : "font-semibold text-primary"}>
            {status}
          </span>
        </div>
      </section>

      <section ref={resultsRef} className="scroll-mt-24 pb-16">
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
          <Brain className="h-4 w-4" /> Classification Result
        </div>

        <div className="glass-card animate-fade-up rounded-3xl p-8">
          {result ? (
            <>
              <div className="space-y-6">
                {(
                  [
                    { name: "Coral" as const, value: result.scores?.Coral ?? (result.label === "Coral" ? conf : 100 - conf) },
                    { name: "Fish" as const, value: result.scores?.Fish ?? (result.label === "Fish" ? conf : 100 - conf) },
                  ] as const
                )
                  .filter((item) => Number(item.value.toFixed(1)) > 0)
                  .sort((a, b) => b.value - a.value)
                  .map((item) => (
                    <div key={item.name} className="grid items-center gap-6 sm:grid-cols-2">
                      <div className="flex items-center gap-4">
                        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl ocean-gradient text-white">
                          {item.name === "Coral" ? (
                            <CoralIcon className="h-9 w-9" />
                          ) : (
                            <Fish className="h-7 w-7" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs uppercase tracking-wider text-muted-foreground">
                            Predicted Class
                          </div>
                          <div className="text-2xl font-semibold">{item.name}</div>
                        </div>
                      </div>

                      <div>
                        <div className="text-xs uppercase tracking-wider text-muted-foreground">
                          Confidence Score
                        </div>
                        <div className="mt-1 text-3xl font-bold text-gradient">
                          {item.value.toFixed(1)}%
                        </div>
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-primary/10">
                          <div
                            className="h-full ocean-gradient transition-all"
                            style={{ width: `${item.value}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="mt-6 flex items-center gap-2 text-sm text-primary">
                <CheckCircle2 className="h-4 w-4" />
                <span className="font-semibold">Processing complete</span>
                <span className="text-muted-foreground">
                  · {new Date(result.timestamp).toLocaleString()}
                </span>
              </div>
            </>
          ) : (
            <div className="py-6 text-center text-sm text-muted-foreground">
              {preview
                ? "Waiting for classification to finish…"
                : "Upload an image to see the classification result here."}
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <button
            className="btn-ocean disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => result && generatePdfReport(result)}
            disabled={!result || busy}
          >
            <Download className="h-4 w-4" /> Download Report
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/60 px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            onClick={handleClear}
            disabled={busy || (!preview && !result)}
          >
            <RotateCcw className="h-4 w-4" /> Clear
          </button>
        </div>
      </section>

    </PageShell>
  );
}
