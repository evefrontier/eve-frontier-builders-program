import type { Metadata } from "next";
import Link from "next/link";
import { AccordionLink, Plate } from "@/components/ui";
import { getCourseOutline, getCourses } from "@/lib/curriculum";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCourses().flatMap((course) => course.modules.map((module) => ({ course: course.slug, module: module.slug })));
}

export async function generateMetadata({ params }: PageProps<"/courses/[course]/[module]">): Promise<Metadata> {
  const { course, module } = await params;
  const outline = getCourseOutline(course);
  const current = outline.modules.find((entry) => entry.slug === module);
  return { title: current ? `${current.title} · ${outline.title}` : outline.title };
}

/* Fallback module landing page if someone trims a lesson URL back by one segment. */
export default async function Module({ params }: PageProps<"/courses/[course]/[module]">) {
  const { course, module } = await params;
  const outline = getCourseOutline(course);
  const index = outline.modules.findIndex((entry) => entry.slug === module);
  const current = outline.modules[index];

  if (!current) return null;

  return (
    <main className="grid gap-section pt-m pb-section">
      <div className="wrap grid gap-s">
        <Plate as="section" corners="tr-bl" cut="md" className="grid gap-xs p-m">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2xs text-step--2 font-bold tracking-[0.08em] text-muted uppercase">
            <Link href="/courses/" className="hover:text-foreground">
              Courses
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={`/courses/${outline.slug}/`} className="hover:text-foreground">
              {outline.title}
            </Link>
          </nav>
          <h1 className="font-heading text-step-3 font-bold">{current.title}</h1>
          {current.description && <p className="max-w-160 text-muted">{current.description}</p>}
        </Plate>

        <ol role="list" className="grid gap-2xs">
          {current.lessons.map((lesson, j) => (
            <li key={lesson.slug}>
              <AccordionLink
                href={`/courses/${outline.slug}/${current.slug}/${lesson.slug}/`}
                number={`${index + 1}.${j + 1}`}
                note={lesson.duration}
              >
                {lesson.title}
              </AccordionLink>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
