import type { Metadata } from "next";
import Link from "next/link";
import { Placeholder } from "@/components/placeholder";
import { Plate, Tag } from "@/components/ui";
import { getCourses } from "@/lib/curriculum";

export const metadata: Metadata = { title: "Courses" };

/* Sections from the Courses design, with real curriculum courses wired into the grid */
export default function Courses() {
  const courses = getCourses();

  return (
    <main className="grid gap-section pt-m pb-section">
      <div className="wrap grid gap-xs">
        <h1 className="font-heading text-step-3 font-bold">Courses</h1>
        <p className="max-w-160 text-muted">Every course in the EVE Frontier Builders Program, in the order we suggest starting from zero.</p>
      </div>
      <div className="wrap grid items-start gap-s md:grid-cols-[293px_1fr]">
        <Placeholder
          as="aside"
          name="Filters"
          height={420}
          note="Pathway and Pillar · sticky beside the results, stacked above them on phones"
          className="md:sticky md:top-[calc(var(--bar-height)+var(--spacing-s))]"
        />
        <section aria-label="Course catalogue" className="grid gap-s">
          <p className="text-step--2 font-bold tracking-[0.08em] text-muted uppercase">
            {courses.length} {courses.length === 1 ? "course" : "courses"}
          </p>
          <div className="grid gap-s sm:grid-cols-2">
            {courses.map((course) => {
              const lessonCount = course.modules.reduce((sum, module) => sum + module.lessons.length, 0);
              const firstModule = course.modules[0];
              const firstLesson = firstModule?.lessons[0];

              return (
                <Plate key={course.slug} as="article" corners="tr-bl" cut="md" className="grid content-between gap-s p-m">
                  <div className="grid gap-xs">
                    <div className="flex flex-wrap items-center gap-2xs">
                      {course.pillar !== undefined && <Tag>Pillar {course.pillar}</Tag>}
                      <span className="text-step--2 font-bold tracking-[0.08em] text-muted uppercase">
                        {course.modules.length} {course.modules.length === 1 ? "module" : "modules"} · {lessonCount}{" "}
                        {lessonCount === 1 ? "lesson" : "lessons"}
                      </span>
                    </div>
                    <h2 className="font-heading text-step-1 font-bold">
                      <Link
                        href={`/courses/${course.slug}/`}
                        className="underline-offset-4 hover:text-accent-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground"
                      >
                        {course.title}
                      </Link>
                    </h2>
                    {course.description && <p className="text-step--1 text-muted">{course.description}</p>}
                    {course.modules.length > 0 && (
                      <ul role="list" className="grid gap-3xs border-t border-line pt-xs text-step--2 text-muted">
                        {course.modules.map((module) => (
                          <li key={module.slug}>
                            <Link
                              href={`/courses/${course.slug}/#${module.slug}`}
                              className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                            >
                              {module.title} ({module.lessons.length} {module.lessons.length === 1 ? "lesson" : "lessons"})
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-s pt-xs text-step--2 font-bold tracking-[0.08em] uppercase">
                    <Link
                      href={`/courses/${course.slug}/`}
                      className="text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground"
                    >
                      View syllabus →
                    </Link>
                    {firstModule && firstLesson && (
                      <Link
                        href={`/courses/${course.slug}/${firstModule.slug}/${firstLesson}/`}
                        className="text-muted underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground"
                      >
                        Start first lesson
                      </Link>
                    )}
                  </div>
                </Plate>
              );
            })}
          </div>
        </section>
      </div>
      <Placeholder name="Follow a pathway" height={390} note="Full bleed · Not sure where to start? Pathway cards" />
    </main>
  );
}
