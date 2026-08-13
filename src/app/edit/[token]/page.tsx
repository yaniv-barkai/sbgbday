import RsvpForm from "@/components/RsvpForm";
import { PARTY } from "@/lib/party";

type Props = {
  params: Promise<{ token: string }>;
};

export default async function EditRsvpPage({ params }: Props) {
  const { token } = await params;

  return (
    <main className="paper-bg min-h-full">
      <div className="relative mx-auto flex min-h-full w-full max-w-[430px] flex-col paper-bg px-4 py-10 shadow-[0_12px_48px_rgba(17,17,17,0.18)] sm:min-h-screen">
        <header className="mb-8 text-center">
          <p className="font-typewriter text-xs uppercase tracking-[0.2em] text-foreground">
            {PARTY.name}
          </p>
          <p className="font-script mt-1 text-4xl text-orange">{PARTY.title}</p>
          <h1 className="font-typewriter mt-4 text-sm font-medium uppercase tracking-widest text-foreground">
            Change your RSVP
          </h1>
        </header>
        <RsvpForm initialToken={token} />
      </div>
    </main>
  );
}
