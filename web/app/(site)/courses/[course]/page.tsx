import type { Metadata } from "next";
import Link from "next/link";
import { Placeholder } from "@/components/placeholder";
import { Accordion, AccordionItem, AccordionLink, Plate, Tag } from "@/components/ui";
import { getCourseOutline, getCourses } from "@/lib/curriculum";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCourses().map(({ slug }) => ({ course: slug }));
}

export async function generateMetadata({ params }: PageProps<"/courses/[course]">): Promise<Metadata> {
  const { course } = await params;
  const outline = getCourseOutline(course);
  return { title: outline.title, description: outline.description };
}

/* Course page with live curriculum metadata and interactive syllabus accordion */
export default async function Course({ params }: PageProps<"/courses/[course]">) {
  const { course } = await params;
  const outline = getCourseOutline(course);
  const lessonCount = outline.modules.reduce((sum, module) => sum + module.lessons.length, 0);
  const firstModule = outline.modules[0];
  const firstLesson = firstModule?.lessons[0];

  return (
    <main className="grid gap-section pt-m pb-section">
      <div className="wrap">
        <Plate as="section" corners="tr-bl" cut="md" className="grid gap-s p-m">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2xs text-step--2 font-bold tracking-[0.08em] text-muted uppercase">
            <Link
              href="/courses/"
              className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              Courses
            </Link>
            {outline.pillar !== undefined && (
              <>
                <span aria-hidden="true">/</span>
                <span>Pillar {outline.pillar}</span>
              </>
            )}
          </nav>
          <div className="grid gap-xs">
            <div className="flex flex-wrap items-center gap-xs">
              {outline.pillar !== undefined && <Tag>Pillar {outline.pillar}</Tag>}
              <span className="text-step--2 font-bold tracking-[0.08em] text-muted uppercase">
                {outline.modules.length} {outline.modules.length === 1 ? "module" : "modules"} · {lessonCount}{" "}
                {lessonCount === 1 ? "lesson" : "lessons"}
              </span>
            </div>
            <h1 className="font-heading text-step-3 font-bold">{outline.title}</h1>
            {outline.description && <p className="max-w-160 text-muted">{outline.description}</p>}
          </div>
          {firstModule && firstLesson && (
            <div>
              <Link
                href={`/courses/${outline.slug}/${firstModule.slug}/${firstLesson.slug}/`}
                className="inline-flex items-center text-step--2 font-bold tracking-[0.08em] text-accent-text uppercase underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground"
              >
                Start first lesson →
              </Link>
            </div>
          )}
        </Plate>
      </div>

      <div className="wrap grid items-start gap-s md:grid-cols-[1fr_340px]">
        <section aria-labelledby="syllabus-heading" className="grid gap-s">
          <h2 id="syllabus-heading" className="font-heading text-step-2 font-bold">
            Syllabus
          </h2>
          <Accordion defaultValue={outline.modules.map((module) => module.slug)}>
            {outline.modules.map((module, i) => (
              <div key={module.slug} id={module.slug} className="scroll-mt-[calc(var(--bar-height)+var(--spacing-s))]">
                <AccordionItem value={module.slug} number={String(i + 1).padStart(2, "0")} title={module.title}>
                  {module.description && <p className="px-4 py-3 text-step--1 text-muted">{module.description}</p>}
                  <ol role="list">
                    {module.lessons.map((lesson, j) => (
                      <li key={lesson.slug}>
                        <AccordionLink
                          href={`/courses/${outline.slug}/${module.slug}/${lesson.slug}/`}
                          number={`${i + 1}.${j + 1}`}
                          note={lesson.duration}
                        >
                          {lesson.title}
                        </AccordionLink>
                      </li>
                    ))}
                  </ol>
                </AccordionItem>
              </div>
            ))}
          </Accordion>
        </section>
        <div className="grid gap-s md:sticky md:top-[calc(var(--bar-height)+var(--spacing-s))]">
          <Placeholder as="aside" name="Achievement" height={387} note="What finishing earns, and the way in" />
        </div>
      </div>
    </main>
  );
}
