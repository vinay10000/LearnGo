import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { SplitWorkspace } from "@/components/SplitWorkspace";
import { getLessonBySlug } from "@/data/modules";

interface LessonPageProps {
  params: {
    moduleSlug: string;
    lessonSlug: string;
  };
}

export default function LessonPage({ params }: LessonPageProps) {
  const match = getLessonBySlug(params.moduleSlug, params.lessonSlug);
  if (!match) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#061320]">
      <Navbar currentModule={match.mod} currentLesson={match.lesson} />
      <SplitWorkspace
        mod={match.mod}
        lesson={match.lesson}
        lessonIndex={match.index}
      />
    </div>
  );
}
