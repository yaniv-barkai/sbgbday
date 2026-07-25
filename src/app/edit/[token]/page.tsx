import RsvpForm from "@/components/RsvpForm";
import { PARTY } from "@/lib/party";

type Props = {
  params: Promise<{ token: string }>;
};

export default async function EditRsvpPage({ params }: Props) {
  const { token } = await params;

  return (
    <main className="relative min-h-full overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#f8e8ee_0%,_#fbf7f4_55%,_#fffaf8_100%)]"
      />
      <div className="relative mx-auto w-full max-w-lg px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-8 text-center">
          <p className="font-script text-3xl text-magenta">{PARTY.title}</p>
          <h1 className="font-display mt-2 text-2xl font-semibold text-foreground sm:text-3xl">
            Change your RSVP
          </h1>
        </header>
        <RsvpForm initialToken={token} />
      </div>
    </main>
  );
}
