import AdminGuestList from "@/components/AdminGuestList";

export default function AdminPage() {
  return (
    <main className="relative min-h-full bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#f8e8ee_0%,_#fbf7f4_50%,_#fffaf8_100%)]"
      />
      <div className="relative mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <AdminGuestList />
      </div>
    </main>
  );
}
