import AdminGuestList from "@/components/AdminGuestList";

export default function AdminPage() {
  return (
    <main className="paper-bg min-h-full">
      <div className="relative mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <AdminGuestList />
      </div>
    </main>
  );
}
