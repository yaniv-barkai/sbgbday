import Image from "next/image";
import RsvpForm from "@/components/RsvpForm";
import { INVITE_IMAGE, PARTY } from "@/lib/party";

export default function HomePage() {
  return (
    <main className="relative min-h-full overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#f8e8ee_0%,_#fbf7f4_42%,_#fffaf8_100%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-20 top-32 size-72 rounded-full bg-rose/30 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 top-8 size-64 rounded-full bg-blush-deep/60 blur-3xl"
      />

      {/* Full-bleed invite hero */}
      <div className="relative w-full">
        <Image
          src={INVITE_IMAGE}
          alt="Shir Ben Galim — 30th birthday invitation"
          width={723}
          height={1024}
          priority
          className="h-auto w-full object-cover object-top"
          sizes="100vw"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent"
        />
      </div>

      <div className="relative mx-auto flex w-full max-w-lg flex-col gap-6 px-4 pb-12 pt-2 sm:px-6 sm:pb-16">
        <header className="animate-fade-in text-center">
          <p className="font-script text-3xl text-magenta sm:text-4xl">
            {PARTY.title}
          </p>
          <h1 className="font-display mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {PARTY.headline}
          </h1>
          <p className="mt-2 text-sm text-ink-muted sm:text-base">
            {PARTY.tagline}
          </p>
        </header>

        <section className="animate-fade-in space-y-1 text-center text-sm text-ink-muted [animation-delay:80ms]">
          <p>
            <span className="font-medium text-foreground">{PARTY.date}</span>
            {" · "}
            <span className="font-medium text-foreground">{PARTY.time}</span>
          </p>
          <p>{PARTY.location}</p>
        </section>

        <RsvpForm />
      </div>
    </main>
  );
}
