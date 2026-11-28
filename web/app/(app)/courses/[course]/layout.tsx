import { LessonView } from "@/components/lesson-view/lesson-view";
import { LowCodeLessonView } from "@/components/lesson-view/low-code-lesson-view";
import { getCourseOutline } from "@/lib/curriculum";

/* A course's lessons share one lesson shell, so its folds, widths and scroll hold
   from one lesson to the next. Low-code courses use the workspace-first shell. */
export default async function CourseLessons({ params, children }: LayoutProps<"/courses/[course]">) {
  const { course } = await params;
  const outline = getCourseOutline(course);
  if (outline.hasExercises) {
    return <LowCodeLessonView course={outline}>{children}</LowCodeLessonView>;
  }
  return <LessonView course={outline}>{children}</LessonView>;
}
