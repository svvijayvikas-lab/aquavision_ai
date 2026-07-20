import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHeader } from "@/components/page-shell";
import { Droplets, Eye, Palette, Brain } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — AquaVision AI" },
      {
        name: "description",
        content:
          "Learn how underwater image enhancement with CLAHE and deep learning powers marine object classification.",
      },
      { property: "og:title", content: "About — AquaVision AI" },
      {
        property: "og:description",
        content:
          "How CLAHE restores underwater image quality and how AI classifies marine objects.",
      },
    ],
  }),
  component: About,
});

const sections = [
  {
    icon: Droplets,
    title: "What is Underwater Image Enhancement?",
    body: "Underwater image enhancement is a set of techniques that restore clarity, contrast, and true colors of images captured beneath the surface. Because water absorbs and scatters light differently than air, raw underwater photos often look blurred, greenish, or bluish — enhancement algorithms recover the visual detail needed for reliable analysis.",
  },
  {
    icon: Eye,
    title: "Why Underwater Images Are Difficult",
    body: "Water attenuates warm colors (red first), scatters light through suspended particles, and reduces contrast dramatically with depth. The result: low contrast, poor visibility, dominant blue-green tint, and washed-out textures — all of which reduce the accuracy of downstream AI models.",
  },
  {
    icon: Palette,
    title: "How CLAHE Improves Image Quality",
    body: "Contrast Limited Adaptive Histogram Equalization (CLAHE) divides an image into small tiles and equalizes the histogram of each region independently, then blends the results. Unlike global equalization, CLAHE avoids over-amplifying noise and preserves local detail — perfect for recovering marine textures and subject edges.",
  },
  {
    icon: Brain,
    title: "How AI Classifies Underwater Objects",
    body: "A convolutional neural network (CNN) trained on enhanced marine imagery learns hierarchical features — edges, textures, shapes — that distinguish fish, coral, and other marine structures. AquaVision AI feeds the CLAHE-enhanced image into the model to produce a class prediction along with a confidence score.",
  },
];

function About() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="About"
        title="Clearer Seas Through AI"
        description="AquaVision AI combines classical image processing with modern deep learning to see beneath the surface — clearly."
      />
      <section className="grid gap-6 pb-8 sm:grid-cols-2">
        {sections.map(({ icon: Icon, title, body }, i) => (
          <div
            key={title}
            className="glass-card animate-fade-up rounded-3xl p-7"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="grid h-12 w-12 place-items-center rounded-2xl ocean-gradient text-white">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-xl font-semibold">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </div>
        ))}
      </section>
    </PageShell>
  );
}
