import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Layers } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { getModuleBySlug } from "@/data/modules";

interface ModuleIndexPageProps {
  params: { moduleSlug: string };
}

export default function ModuleIndexPage({ params }: ModuleIndexPageProps) {
  const mod = getModuleBySlug(params.moduleSlug);
  if (!mod) {
    notFound();
  }

  if (mod.lessons.length > 0) {
    redirect(`/learn/${mod.slug}/${mod.lessons[0].slug}`);
  }

  return (
    <div className="min-h-screen bg-[#061320]">
      <Navbar currentModule={mod} />
      <main className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-xl border border-[#16324a] bg-[#091928] p-8">
          <div className="flex items-center gap-2 font-mono text-xs text-[#00ADD8]">
            <Layers className="h-4 w-4" />
            <span>
              Module {mod.number} · {mod.plannedLessonCount} planned lessons
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold text-white">{mod.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {mod.description}
          </p>
          <div className="mt-6 rounded-lg border border-[#16324a] bg-[#071726] p-4 font-mono text-xs text-slate-400">
            This module&apos;s interactive lessons are queued in the next build
            batch. Modules 1–3 (43 interactive lessons) are ready to run right
            now.
          </div>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-[#00ADD8] px-4 py-2 text-xs font-bold text-[#061320] hover:bg-[#38bdf8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to ~/dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
