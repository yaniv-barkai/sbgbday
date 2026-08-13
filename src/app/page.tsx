import Image from "next/image";
import RsvpForm from "@/components/RsvpForm";
import { INVITE_IMAGE, PARTY } from "@/lib/party";

export default function HomePage() {
  return (
    <main className="paper-bg min-h-full">
      <div className="relative mx-auto flex min-h-full w-full max-w-[430px] flex-col paper-bg shadow-[0_12px_48px_rgba(17,17,17,0.18)] sm:min-h-screen">
        <div className="relative w-full shrink-0">
          <Image
            src={INVITE_IMAGE}
            alt={`${PARTY.name} — ${PARTY.title}`}
            width={1470}
            height={2048}
            priority
            quality={95}
            className="h-auto w-full object-cover object-top"
            sizes="(max-width: 430px) 100vw, 430px"
          />
        </div>

        <div className="relative w-full px-4 pb-10 pt-2">
          <RsvpForm />
        </div>
      </div>
    </main>
  );
}
