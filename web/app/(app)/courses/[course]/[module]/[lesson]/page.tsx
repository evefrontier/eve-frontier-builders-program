import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { LessonContent } from "@/components/lesson-view/lesson-content";
import { FlashcardsCallout } from "@/components/lesson-view/workbench-flashcards";
import { Plate } from "@/components/ui";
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
  if (!hasLesson(outline, module, lesson)) notFound();
  const data = getLesson(lesson);
  return {
    title: `${data.title} · ${outline.title}`,
    description: data.description,
  };
}

/* A lesson is only reachable under the module that lists it */
function hasLesson(outline: ReturnType<typeof getCourseOutline>, module: string, lesson: string) {
  return outline.modules.some((entry) => entry.slug === module && entry.lessons.some((item) => item.slug === lesson));
}

/* Renders the lesson's Markdown body and previous/next navigation inside LessonView. */
export default async function Lesson({ params }: PageProps<"/courses/[course]/[module]/[lesson]">) {
  const { course, module, lesson } = await params;
  const outline = getCourseOutline(course);
  if (!hasLesson(outline, module, lesson)) notFound();
  const data = getLesson(lesson);

  const flat = outline.modules.flatMap((entry) =>
    entry.lessons.map((item) => ({
      module: entry.slug,
      slug: item.slug,
      title: item.title,
      href: `/courses/${outline.slug}/${entry.slug}/${item.slug}/`,
    })),
  );
  const currentIndex = flat.findIndex((item) => item.module === module && item.slug === lesson);
  const previous = currentIndex > 0 ? flat[currentIndex - 1] : undefined;
  const next = currentIndex >= 0 && currentIndex < flat.length - 1 ? flat[currentIndex + 1] : undefined;

  return (
    <>
      {data.description && <p className="text-step-0 text-muted">{data.description}</p>}
      <LessonContent markdown={data.body} />
      {data.flashcards && data.flashcards.length > 0 && <FlashcardsCallout count={data.flashcards.length} />}
      {(previous || next) && (
        <nav aria-label="Lesson navigation" className="mt-m grid gap-s border-t border-line pt-m sm:grid-cols-2">
          {previous ? (
            <Plate as={Link} href={previous.href} corners="bl" cut="sm" className="grid gap-3xs p-s hover:text-accent-text">
              <span className="text-step--3 font-bold tracking-[0.08em] text-muted uppercase">← Previous</span>
              <span className="font-heading text-step--1 font-bold">{previous.title}</span>
            </Plate>
          ) : (
            <div />
          )}
          {next && (
            <Plate as={Link} href={next.href} corners="tr" cut="sm" className="grid gap-3xs p-s text-right hover:text-accent-text">
              <span className="text-step--3 font-bold tracking-[0.08em] text-muted uppercase">Next →</span>
              <span className="font-heading text-step--1 font-bold">{next.title}</span>
            </Plate>
          )}
        </nav>
      )}
    </>
  );
}
