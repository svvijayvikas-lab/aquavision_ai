import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHeader } from "@/components/page-shell";
import { useState } from "react";
import { Mail, Users, Waves, Send, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — AquaVision AI" },
      {
        name: "description",
        content: "Get in touch with the AquaVision AI team or share your feedback.",
      },
      { property: "og:title", content: "Contact — AquaVision AI" },
      {
        property: "og:description",
        content: "Reach out to the AquaVision AI team.",
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Contact"
        title="Let's Talk Marine AI"
        description="Questions, collaborations, or feedback — we'd love to hear from you."
      />

      <section className="grid gap-6 pb-8 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card animate-fade-up rounded-3xl p-6">
            <div className="grid h-12 w-12 place-items-center rounded-2xl ocean-gradient text-white">
              <Waves className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Project</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              AquaVision AI — Automated Underwater Image Identification and Classification
            </p>
          </div>

          <div className="glass-card animate-fade-up rounded-3xl p-6" style={{ animationDelay: "0.05s" }}>
            <div className="grid h-12 w-12 place-items-center rounded-2xl ocean-gradient text-white">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Team</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              A cross-disciplinary team of computer vision engineers, marine data enthusiasts,
              and product designers building tools that make ocean data usable.
            </p>
          </div>

          <div className="glass-card animate-fade-up rounded-3xl p-6" style={{ animationDelay: "0.1s" }}>
            <div className="grid h-12 w-12 place-items-center rounded-2xl ocean-gradient text-white">
              <Mail className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Email</h3>
            <a
              href="mailto:hello@aquavision.ai"
              className="mt-1 inline-block text-sm font-medium text-primary hover:underline"
            >
              hello@aquavision.ai
            </a>
          </div>
        </div>

        <div className="lg:col-span-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="glass-card animate-fade-up space-y-4 rounded-3xl p-7"
          >
            <h3 className="text-xl font-semibold">Feedback Form</h3>
            <p className="text-sm text-muted-foreground">
              Tell us what worked, what didn't, or how we can make AquaVision better.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Name
                </label>
                <input
                  required
                  className="w-full rounded-2xl border border-border bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Email
                </label>
                <input
                  required
                  type="email"
                  className="w-full rounded-2xl border border-border bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Subject
              </label>
              <input
                className="w-full rounded-2xl border border-border bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
                placeholder="How can we help?"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Message
              </label>
              <textarea
                required
                rows={5}
                className="w-full resize-none rounded-2xl border border-border bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
                placeholder="Share your feedback..."
              />
            </div>

            <div className="flex items-center justify-between">
              {sent ? (
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                  <CheckCircle2 className="h-4 w-4" /> Thanks — message sent!
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">We reply within 2 business days.</span>
              )}
              <button type="submit" className="btn-ocean">
                <Send className="h-4 w-4" /> Send Message
              </button>
            </div>
          </form>
        </div>
      </section>
    </PageShell>
  );
}
