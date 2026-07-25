import Image from "next/image";
import RsvpForm from "@/components/RsvpForm";
import { INVITE_IMAGE } from "@/lib/party";

export default function HomePage() {
  return (
    <main className="min-h-full bg-[radial-gradient(ellipse_at_top,_#f0d0dc_0%,_#f8e8ee_35%,_#fbf7f4_100%)]">
      {/* Phone-width column — same look on desktop and mobile */}
      <div className="relative mx-auto flex min-h-full w-full max-w-[430px] flex-col bg-background shadow-[0_0_60px_rgba(217,74,124,0.12)] sm:min-h-screen sm:my-0">
        <div className="relative w-full shrink-0">
          <Image
            src={INVITE_IMAGE}
            alt="Shir Ben Galim — 30th birthday invitation"
            width={723}
            height={1024}
            priority
            className="h-auto w-full object-cover object-top"
            sizes="(max-width: 430px) 100vw, 430px"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background to-transparent"
          />
        </div>

        <div className="relative w-full px-4 pb-10 pt-1">
          <RsvpForm />
        </div>
      </div>
    </main>
  );
}
