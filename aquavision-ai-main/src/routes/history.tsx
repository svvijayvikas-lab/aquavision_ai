import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHeader } from "@/components/page-shell";
import { useEffect, useState } from "react";
import { Trash2, ImageIcon, Fish } from "lucide-react";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — AquaVision AI" },
      {
        name: "description",
        content:
          "Review previously processed underwater images along with their AI predictions and confidence scores.",
      },
      { property: "og:title", content: "History — AquaVision AI" },
      {
        property: "og:description",
        content: "Your past AquaVision AI classifications, stored locally on this device.",
      },
    ],
  }),
  component: History,
});

type HistoryItem = {
  original: string;
  enhanced: string;
  label: string;
  confidence: string;
  timestamp: number;
};

const HISTORY_KEY = "aquavision:history";

function History() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [selected, setSelected] = useState<HistoryItem | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const clearAll = () => {
    localStorage.removeItem(HISTORY_KEY);
    setItems([]);
    setSelected(null);
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="History"
        title="Previous Analyses"
        description="Your last processed underwater images and AI predictions, stored on this device."
      />

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 pb-24 text-center">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-primary/15 text-primary">
            <ImageIcon className="h-7 w-7" />
          </div>
          <p className="text-muted-foreground">
            No history yet. Upload an image to see it here.
          </p>
          <Link to="/upload" className="btn-ocean">
            <ImageIcon className="h-4 w-4" /> Upload an Image
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {items.length} {items.length === 1 ? "record" : "records"}
            </p>
            <button
              onClick={clearAll}
              className="inline-flex items-center gap-2 rounded-full border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm font-semibold text-destructive transition hover:bg-destructive/20"
            >
              <Trash2 className="h-4 w-4" /> Clear History
            </button>
          </div>

          <section className="grid gap-5 pb-16 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <button
                key={item.timestamp}
                onClick={() => setSelected(item)}
                className="glass-card animate-fade-up group rounded-3xl p-4 text-left transition hover:scale-[1.02]"
                style={{ animationDelay: `${i * 0.04}s` }}
              >
                <div className="overflow-hidden rounded-2xl">
                  <img
                    src={item.original}
                    alt="History thumbnail"
                    className="aspect-square w-full object-cover transition group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="grid h-8 w-8 place-items-center rounded-lg ocean-gradient text-white">
                      <Fish className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wider text-muted-foreground">
                        Class
                      </div>
                      <div className="text-sm font-semibold">{item.label}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">
                      Confidence
                    </div>
                    <div className="text-sm font-bold text-gradient">{item.confidence}%</div>
                  </div>
                </div>
                <div className="mt-3 text-xs text-muted-foreground">
                  {new Date(item.timestamp).toLocaleString()}
                </div>
              </button>
            ))}
          </section>
        </>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="glass-card w-full max-w-3xl rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Previous Result</h3>
              <button
                onClick={() => setSelected(null)}
                className="rounded-full bg-primary/15 px-3 py-1 text-sm text-primary"
              >
                Close
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
                  Original
                </div>
                <img src={selected.original} alt="" className="w-full rounded-2xl" />
              </div>
              <div>
                <div className="mb-2 text-xs uppercase tracking-wider text-primary">
                  CLAHE Enhanced
                </div>
                <img src={selected.enhanced} alt="" className="w-full rounded-2xl" />
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-primary/10 p-4">
                <div className="text-xs uppercase text-muted-foreground">Class</div>
                <div className="text-lg font-semibold">{selected.label}</div>
              </div>
              <div className="rounded-2xl bg-primary/10 p-4">
                <div className="text-xs uppercase text-muted-foreground">Confidence</div>
                <div className="text-lg font-bold text-gradient">{selected.confidence}%</div>
              </div>
              <div className="rounded-2xl bg-primary/10 p-4">
                <div className="text-xs uppercase text-muted-foreground">Date</div>
                <div className="text-sm">{new Date(selected.timestamp).toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
