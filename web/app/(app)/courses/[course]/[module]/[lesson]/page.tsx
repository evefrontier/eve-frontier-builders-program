import type { Metadata } from "next";
import Link from "next/link";
import { LessonMarkdown } from "@/components/lesson-view/lesson-markdown";
import { isInventoryExercise } from "@/components/low-code/inventory-exercise";
import { InventoryWorkbenchLoader } from "@/components/low-code/inventory-workbench-loader";
import { isPowerExercise } from "@/components/low-code/power-exercise";
import { PowerWorkbenchLoader } from "@/components/low-code/power-workbench-loader";
import { getCourseOutline, getCourses, getLesson } from "@/lib/curriculum";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCourses().flatMap((course) =>
    course.modules.flatMap((module) => module.lessons.map((lesson) => ({ course: course.slug, module: module.slug, lesson }))),
  );
}

export async function generateMetadata({ params }: PageProps<"/courses/[course]/[module]/[lesson]">): Promise<Metadata> {
  const { course, module, lesson } = await params;
  const outline = getCourseOutline(course);
  const title = outline.modules.find((entry) => entry.slug === module)?.lessons.find((entry) => entry.slug === lesson)?.title;
  return { title: title ? `${title} · ${outline.title}` : "Lesson" };
}

/* What sits under the lesson's heading. The course's layout supplies the heading and the panes around it. */
export default async function Lesson({ params }: PageProps<"/courses/[course]/[module]/[lesson]">) {
  const { course, module, lesson } = await params;
  const doc = getLesson(lesson);
  const outline = getCourseOutline(course);
  const flatLessons = outline.modules.flatMap((mod) =>
    mod.lessons.map((item) => ({
      moduleSlug: mod.slug,
      moduleTitle: mod.title,
      lessonSlug: item.slug,
      lessonTitle: item.title,
      href: `/courses/${outline.slug}/${mod.slug}/${item.slug}`,
    })),
  );
  const currentIndex = flatLessons.findIndex((item) => item.moduleSlug === module && item.lessonSlug === lesson);
  const previous = currentIndex > 0 ? flatLessons[currentIndex - 1] : null;
  const next = currentIndex >= 0 && currentIndex < flatLessons.length - 1 ? flatLessons[currentIndex + 1] : null;

  return (
    <>
      <LessonMarkdown source={doc.content} />
      {isInventoryExercise(doc.exercise) && <InventoryWorkbenchLoader exercise={doc.exercise} />}
      {isPowerExercise(doc.exercise) && <PowerWorkbenchLoader exercise={doc.exercise} />}
      <nav aria-label="Lesson navigation" className="mt-l grid gap-s border-t border-line pt-m sm:grid-cols-2">
        {previous ? (
          <Link
            href={previous.href}
            className="group grid gap-1 border border-line bg-card p-s transition-colors hover:border-control-line hover:bg-card-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <span className="inline-flex items-center gap-1.5 font-heading text-step--2 text-muted uppercase">
              <span aria-hidden="true">←</span>
              Previous · {previous.moduleTitle}
            </span>
            <span className="font-heading text-step--1 font-bold text-foreground group-hover:text-accent-text">
              {previous.lessonTitle}
            </span>
          </Link>
        ) : (
          <Link
            href={`/courses/${outline.slug}`}
            className="group grid gap-1 border border-line bg-card p-s transition-colors hover:border-control-line hover:bg-card-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <span className="inline-flex items-center gap-1.5 font-heading text-step--2 text-muted uppercase">
              <span aria-hidden="true">←</span>
              Course syllabus
            </span>
            <span className="font-heading text-step--1 font-bold text-foreground group-hover:text-accent-text">
              {outline.title}
            </span>
          </Link>
        )}
        {next ? (
          <Link
            href={next.href}
            className="group grid gap-1 border border-line bg-card p-s text-right transition-colors hover:border-control-line hover:bg-card-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <span className="inline-flex items-center justify-end gap-1.5 font-heading text-step--2 text-muted uppercase">
              Next · {next.moduleTitle}
              <span aria-hidden="true">→</span>
            </span>
            <span className="font-heading text-step--1 font-bold text-foreground group-hover:text-accent-text">
              {next.lessonTitle}
            </span>
          </Link>
        ) : (
          <Link
            href={`/courses/${outline.slug}`}
            className="group grid gap-1 border border-line bg-card p-s text-right transition-colors hover:border-control-line hover:bg-card-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <span className="inline-flex items-center justify-end gap-1.5 font-heading text-step--2 text-muted uppercase">
              Course complete
              <span aria-hidden="true">→</span>
            </span>
            <span className="font-heading text-step--1 font-bold text-foreground group-hover:text-accent-text">
              Back to {outline.title}
            </span>
          </Link>
        )}
      </nav>
    </>
  );
}
