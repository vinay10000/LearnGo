import { Navbar } from "@/components/Navbar";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";

export default function ActivityPage() {
  return (
    <div className="min-h-screen bg-[#061320]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 lg:px-6">
        <ActivityHeatmap />
      </main>
    </div>
  );
}
