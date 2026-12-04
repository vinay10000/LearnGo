import { Navbar } from "@/components/Navbar";
import { RoadmapDashboard } from "@/components/RoadmapDashboard";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#061320]">
      <Navbar />
      <RoadmapDashboard />
    </div>
  );
}
