import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHeader } from "@/components/page-shell";
import { Waves, Brain, Target, Zap, MousePointerClick, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — AquaVision AI" },
      {
        name: "description",
        content:
          "CLAHE enhancement, AI classification, high accuracy, fast inference, secure upload, and a friendly UI.",
      },
      { property: "og:title", content: "Features — AquaVision AI" },
      {
        property: "og:description",
        content: "Powerful features that make underwater analysis effortless.",
      },
    ],
  }),
  component: Features,
});

const features = [
  { icon: Waves, title: "CLAHE Image Enhancement", desc: "Adaptive histogram equalization that recovers contrast and color in underwater imagery." },
  { icon: Brain, title: "AI Image Classification", desc: "A trained CNN identifies marine subjects like fish and coral with clear confidence signals." },
  { icon: Target, title: "High Accuracy", desc: "Enhanced inputs plus a tuned model produce reliable predictions on real underwater scenes." },
  { icon: Zap, title: "Fast Processing", desc: "Optimized pipeline delivers near real-time enhancement and inference results." },
  { icon: MousePointerClick, title: "User-Friendly Interface", desc: "Drag, drop, enhance, and classify — no ML expertise required." },
  { icon: ShieldCheck, title: "Secure Image Upload", desc: "Your images are processed privately and never shared with third parties." },
];

function Features() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Features"
        title="Everything You Need to See Underwater"
        description="From pixel-level enhancement to intelligent classification — AquaVision AI ships a complete pipeline in a delightful interface."
      />
      <section className="grid gap-6 pb-8 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, desc }, i) => (
          <div
            key={title}
            className="glass-card group animate-fade-up rounded-3xl p-7 transition-transform hover:-translate-y-1"
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <div className="grid h-14 w-14 place-items-center rounded-2xl ocean-gradient text-white shadow-md transition-transform group-hover:scale-110">
              <Icon className="h-7 w-7" />
            </div>
            <h3 className="mt-5 text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p>
          </div>
        ))}
      </section>
    </PageShell>
  );
}
