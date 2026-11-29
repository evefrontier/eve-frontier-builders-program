import type { Metadata } from "next";
import Link from "next/link";
import { Plate, Tag } from "@/components/ui";
import { getCourseOutline, getCourses } from "@/lib/curriculum";

export const metadata: Metadata = { title: "Courses" };

export default function Courses() {
  const courses = getCourses().map((course) => getCourseOutline(course.slug));

  return (
    <main className="grid gap-l pt-m pb-section">
      <section className="wrap grid gap-s">
        <div className="grid gap-xs">
          <p className="font-heading text-step--2 font-bold tracking-[0.08em] text-muted uppercase">Curriculum</p>
          <h1 className="font-heading text-step-4 leading-tight font-bold">Courses</h1>
          <p className="max-w-160 text-step-0 text-muted">
            Every course, in the order we suggest if you are starting from zero.
          </p>
        </div>
      </section>

      <section className="wrap grid gap-m sm:grid-cols-2 lg:grid-cols-3" aria-label="Course list">
        {courses.map((course) => {
          const totalLessons = course.modules.reduce((sum, mod) => sum + mod.lessons.length, 0);
          const firstModule = course.modules[0];
          const firstLesson = firstModule?.lessons[0];
          const startHref =
            firstModule && firstLesson ? `/courses/${course.slug}/${firstModule.slug}/${firstLesson.slug}` : `/courses/${course.slug}`;

          return (
            <Plate
              key={course.slug}
              as="article"
              corners="tr-bl"
              cut="sm"
              fill="var(--color-card)"
              keyline="var(--color-control-line)"
              className="flex flex-col justify-between gap-m p-m"
            >
              <div className="grid gap-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Tag>
                    {course.modules.length} {course.modules.length === 1 ? "module" : "modules"}
                  </Tag>
                  <span className="font-heading text-step--2 text-muted uppercase">
                    {totalLessons} {totalLessons === 1 ? "lesson" : "lessons"}
                  </span>
                </div>
                <h2 className="font-heading text-step-2 font-bold">
                  <Link
                    href={`/courses/${course.slug}`}
                    className="hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    {course.title}
                  </Link>
                </h2>
                <p className="text-step--1 text-muted">{course.description}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-s">
                <Link
                  href={`/courses/${course.slug}`}
                  className="inline-flex items-center gap-1.5 font-heading text-step--2 font-bold tracking-[0.04em] text-foreground uppercase hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  Syllabus
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href={startHref}
                  className="inline-flex items-center gap-1.5 border border-accent-text bg-accent px-3 py-1.5 font-heading text-step--2 font-bold tracking-[0.04em] text-text-on-accent uppercase transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  Start course
                </Link>
              </div>
            </Plate>
          );
        })}
      </section>
    </main>
  );
}
