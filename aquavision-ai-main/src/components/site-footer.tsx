import { Waves } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/50 bg-gradient-to-b from-transparent to-primary/5">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-6 py-10 text-center">
        <div className="flex items-center gap-2 font-display font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-full ocean-gradient text-white">
            <Waves className="h-4 w-4" />
          </span>
          <span className="text-gradient">AquaVision AI</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Automated Underwater Image Identification and Classification
        </p>
        <p className="text-xs text-muted-foreground/70">
          © {new Date().getFullYear()} AquaVision AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
