import { createFileRoute } from "@tanstack/react-router";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import heroImage from "@/assets/green-seaweed.jpg";
export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen">
      <SiteNav />

      {/* Full-bleed hero */}
      <section className="relative -mt-[76px] h-screen min-h-[600px] w-full overflow-hidden">
        <img
          src={heroImage}
          alt="Underwater seascape with fish and seaweed"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-black/80" />
        <div className="relative z-10 flex h-full items-center justify-center px-4">
          <div className="animate-fade-up max-w-4xl text-center text-white">
            <h1 className="text-5xl font-bold leading-tight drop-shadow-lg sm:text-7xl">
              AquaVision AI
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-white/90 drop-shadow sm:text-xl">
              Underwater Image Enhancement and Classification using CLAHE and Deep Learning
            </p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
