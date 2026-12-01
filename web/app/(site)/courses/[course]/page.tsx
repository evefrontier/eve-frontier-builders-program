import type { Metadata } from "next";
import Link from "next/link";
import { Plate, Tag } from "@/components/ui";
import { getCourseOutline, getCourses } from "@/lib/curriculum";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCourses().map(({ slug }) => ({ course: slug }));
}

export async function generateMetadata({ params }: PageProps<"/courses/[course]">): Promise<Metadata> {
  const { course } = await params;
  const outline = getCourseOutline(course);
  return { title: outline.title };
}

export default async function Course({ params }: PageProps<"/courses/[course]">) {
  const { course } = await params;
  const outline = getCourseOutline(course);
  const totalLessons = outline.modules.reduce((sum, mod) => sum + mod.lessons.length, 0);
  const firstModule = outline.modules[0];
  const firstLesson = firstModule?.lessons[0];
  const startHref = firstModule && firstLesson ? `/courses/${outline.slug}/${firstModule.slug}/${firstLesson.slug}` : undefined;

  return (
    <main className="grid gap-l pt-m pb-section">
      <div className="wrap grid gap-m">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-heading text-step--2 text-muted uppercase">
          <Link href="/courses" className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground">
            Courses
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">{outline.title}</span>
        </nav>

        <Plate
          as="header"
          corners="tr-bl"
          cut="md"
          fill="var(--color-card)"
          keyline="var(--color-control-line)"
          className="grid gap-m p-l"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Tag>
              {outline.modules.length} {outline.modules.length === 1 ? "module" : "modules"}
            </Tag>
            <Tag>
              {totalLessons} {totalLessons === 1 ? "lesson" : "lessons"}
            </Tag>
          </div>
          <h1 className="font-heading text-step-4 leading-tight font-bold">{outline.title}</h1>
          <p className="max-w-160 text-step-0 text-muted">{outline.description}</p>
          {startHref && (
            <div className="pt-1">
              <Link
                href={startHref}
                className="inline-flex items-center gap-2 border border-accent-text bg-accent px-m py-xs font-heading text-step--1 font-bold tracking-[0.04em] text-text-on-accent uppercase transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                Start first lesson
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </Plate>
      </div>

      <section className="wrap grid gap-m" aria-labelledby="syllabus-heading">
        <h2 id="syllabus-heading" className="font-heading text-step-2 font-bold">
          Syllabus
        </h2>
        <div className="grid gap-s">
          {outline.modules.map((mod, moduleIndex) => (
            <Plate
              key={mod.slug}
              as="section"
              id={mod.slug}
              corners="tr-bl"
              cut="sm"
              fill="var(--color-card)"
              keyline="var(--color-line)"
              className="grid gap-s p-m"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="grid gap-1">
                  <span className="font-heading text-step--2 font-bold text-accent-text uppercase">
                    Module {String(moduleIndex + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-heading text-step-1 font-bold">
                    <Link
                      href={`/courses/${outline.slug}/${mod.slug}`}
                      className="hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                    >
                      {mod.title}
                    </Link>
                  </h3>
                  {mod.description && <p className="text-step--1 text-muted">{mod.description}</p>}
                </div>
                <span className="font-heading text-step--2 text-muted uppercase">
                  {mod.lessons.length} {mod.lessons.length === 1 ? "lesson" : "lessons"}
                </span>
              </div>

              <ol className="grid divide-y divide-line border-t border-line">
                {mod.lessons.map((lesson, lessonIndex) => (
                  <li key={lesson.slug}>
                    <Link
                      href={`/courses/${outline.slug}/${mod.slug}/${lesson.slug}`}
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
          ))}
        </div>
      </section>
    </main>
  );
}
