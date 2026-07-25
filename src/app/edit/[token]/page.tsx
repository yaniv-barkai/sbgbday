import RsvpForm from "@/components/RsvpForm";
import { PARTY } from "@/lib/party";

type Props = {
  params: Promise<{ token: string }>;
};

export default async function EditRsvpPage({ params }: Props) {
  const { token } = await params;

  return (
    <main className="min-h-full bg-[radial-gradient(ellipse_at_top,_#f0d0dc_0%,_#f8e8ee_35%,_#fbf7f4_100%)]">
      <div className="relative mx-auto flex min-h-full w-full max-w-[430px] flex-col bg-background px-4 py-10 shadow-[0_0_60px_rgba(217,74,124,0.12)] sm:min-h-screen">
        <header className="mb-8 text-center">
          <p className="font-script text-3xl text-magenta">{PARTY.title}</p>
          <h1 className="font-display mt-2 text-2xl font-semibold text-foreground">
            Change your RSVP
          </h1>
        </header>
        <RsvpForm initialToken={token} />
      </div>
    </main>
  );
}
