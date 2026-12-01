import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plate, Tag } from "@/components/ui";
import { getCourseOutline, getCourses } from "@/lib/curriculum";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCourses().flatMap((course) => course.modules.map((module) => ({ course: course.slug, module: module.slug })));
}

export async function generateMetadata({ params }: PageProps<"/courses/[course]/[module]">): Promise<Metadata> {
  const { course, module } = await params;
  const outline = getCourseOutline(course);
  const entry = outline.modules.find((mod) => mod.slug === module);
  return { title: entry ? `${entry.title} · ${outline.title}` : "Module" };
}

export default async function Module({ params }: PageProps<"/courses/[course]/[module]">) {
  const { course, module } = await params;
  const outline = getCourseOutline(course);
  const moduleIndex = outline.modules.findIndex((mod) => mod.slug === module);
  const entry = outline.modules[moduleIndex];
  if (!entry) notFound();

  return (
    <main className="grid gap-l pt-m pb-section">
      <div className="wrap grid gap-m">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-heading text-step--2 text-muted uppercase">
          <Link href="/courses" className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground">
            Courses
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/courses/${outline.slug}`}
            className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            {outline.title}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">{entry.title}</span>
        </nav>

        <Plate
          as="header"
          corners="tr-bl"
          cut="md"
          fill="var(--color-card)"
          keyline="var(--color-control-line)"
          className="grid gap-s p-l"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Tag>Module {String(moduleIndex + 1).padStart(2, "0")}</Tag>
            <Tag>
              {entry.lessons.length} {entry.lessons.length === 1 ? "lesson" : "lessons"}
            </Tag>
          </div>
          <h1 className="font-heading text-step-3 leading-tight font-bold">{entry.title}</h1>
          {entry.description && <p className="max-w-160 text-step-0 text-muted">{entry.description}</p>}
        </Plate>

        <Plate
          as="section"
          corners="tr-bl"
          cut="sm"
          fill="var(--color-card)"
          keyline="var(--color-line)"
          className="grid gap-s p-m"
          aria-label="Module lessons"
        >
          <ol className="grid divide-y divide-line">
            {entry.lessons.map((lesson, lessonIndex) => (
              <li key={lesson.slug}>
                <Link
                  href={`/courses/${outline.slug}/${entry.slug}/${lesson.slug}`}
                  className="group flex flex-wrap items-center justify-between gap-3 py-xs text-step-0 transition-colors hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <span className="inline-flex items-baseline gap-3">
                    <span className="font-heading text-step--2 text-muted">
                      {moduleIndex + 1}.{lessonIndex + 1}
                    </span>
                    <span className="font-medium">{lesson.title}</span>
                  </span>
                  <span className="inline-flex items-center gap-2 font-heading text-step--2 text-muted uppercase group-hover:text-accent-text">
                    {lesson.duration && <span>{lesson.duration}</span>}
                    <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Plate>
      </div>
    </main>
  );
}
