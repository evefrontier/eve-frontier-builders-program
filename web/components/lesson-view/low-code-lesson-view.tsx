"use client";

import {
  useEffect,
  useId,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ScrollArea } from "@base-ui/react/scroll-area";
import { Accordion, AccordionItem, AccordionLink, Icon, ThemeToggle } from "@/components/ui";
import navStyles from "@/components/ui/nav-item.module.css";
import type { CourseOutline } from "@/lib/curriculum";
import { cn } from "@/lib/cn";
import { WorkbenchHostContext } from "./lesson-view";
import styles from "./lesson-view.module.css";

export type LowCodeLessonViewProps = {
  course: CourseOutline;
  /** Lesson prose, questions, and inline controls rendered in the left column */
  children: ReactNode;
  /** Optional static workspace content (e.g. for Storybook previews) */
  workspace?: ReactNode;
  className?: string;
};

type MobileTab = "lesson" | "canvas" | "rail";

const SIDE = "bg-card bg-grain";

const LESSON_MIN = 360;
const LESSON_DEFAULT_CSS = "clamp(360px, 34vw, 680px)";
const WORKSPACE_MIN = 420;
const RAIL = 300;
const GRIP = 7;
const STEP = 24;

function numbered(course: CourseOutline) {
  return course.modules.map((entry, i) => ({
    ...entry,
    number: String(i + 1).padStart(2, "0"),
    lessons: entry.lessons.map((item, j) => ({ ...item, number: `${i + 1}.${j + 1}` })),
  }));
}

/**
 * Workspace-first lesson shell for Low-Code interactive lessons:
 * - Left collapsible rail (closed by default on desktop): course/lesson navigation
 * - Middle column (~1/3 default width, user-resizable): lesson prose + steps/questions
 * - Right primary pane (flex-1): Toolbox, React Flow canvas, and live Generated Move
 * - Mobile (< lg): full-height tab switcher between Lesson, Canvas, and Lessons
 */
export function LowCodeLessonView({ course, children, workspace, className }: LowCodeLessonViewProps) {
  const { module, lesson } = useParams<{ module: string; lesson: string }>();
  const modules = numbered(course);
  const current = modules.find((entry) => entry.slug === module);
  const here = current?.lessons.find((entry) => entry.slug === lesson);

  const id = useId();
  const lessonId = `${id}-lesson`;
  const workspaceId = `${id}-workspace`;
  const railId = `${id}-rail`;

  const [showRail, setShowRail] = useState(false);
  const [lessonWidth, setLessonWidth] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>("lesson");
  const [workspaceHost, setWorkspaceHost] = useState<HTMLDivElement | null>(null);

  const [open, setOpen] = useState([module]);
  const [opened, setOpened] = useState(module);
  if (opened !== module) {
    setOpened(module);
    if (!open.includes(module)) setOpen([...open, module]);
  }

  const fitLessonWidth = (px: number, panes: HTMLElement, railOpen = showRail) => {
    const maxLesson = Math.max(LESSON_MIN, panes.clientWidth - (railOpen ? RAIL : 0) - GRIP - WORKSPACE_MIN);
    return Math.round(Math.max(LESSON_MIN, Math.min(maxLesson, px)));
  };

  useEffect(() => {
    if (mobileTab !== "rail") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMobileTab("lesson");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileTab]);

  const closeRailOnLink = (event: MouseEvent) => {
    if (mobileTab === "rail" && (event.target as Element).closest("a[href]")) {
      setMobileTab("lesson");
    }
  };

  const toggleRail = () => {
    const panes = document.getElementById(railId)?.parentElement;
    if (!showRail && panes) {
      const currentWidth = lessonWidth ?? document.getElementById(lessonId)?.offsetWidth;
      if (currentWidth) {
        const fitted = fitLessonWidth(currentWidth, panes, true);
        if (fitted < currentWidth) setLessonWidth(fitted);
      }
    }
    setShowRail((openNow) => !openNow);
  };

  const onGripDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const currentWidth = document.getElementById(lessonId)?.offsetWidth;
    if (currentWidth && lessonWidth === null) {
      setLessonWidth(currentWidth);
    }
    setDragging(true);
  };

  const onGripMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const panes = event.currentTarget.parentElement;
    if (dragging && panes) {
      const offsetLeft = panes.getBoundingClientRect().left + (showRail ? RAIL : 0);
      setLessonWidth(fitLessonWidth(event.clientX - offsetLeft, panes));
    }
  };

  const onGripKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const panes = event.currentTarget.parentElement;
    const width = document.getElementById(lessonId)?.offsetWidth;
    if (!panes || !width) return;
    const asked = {
      ArrowLeft: width - STEP,
      ArrowRight: width + STEP,
      Home: LESSON_MIN,
      End: panes.clientWidth,
    }[event.key];
    if (asked === undefined) return;
    event.preventDefault();
    setLessonWidth(fitLessonWidth(asked, panes));
  };

  return (
    <div
      className={cn("grid h-dvh w-full grid-cols-1 grid-rows-[auto_1fr_auto] lg:grid-rows-[auto_1fr]", className)}
      style={
        {
          "--lc-lesson": lessonWidth !== null ? `${lessonWidth}px` : LESSON_DEFAULT_CSS,
          "--lc-lesson-min": `${LESSON_MIN}px`,
          "--lc-workspace-min": `${WORKSPACE_MIN}px`,
          "--lc-grip": `${GRIP}px`,
          "--lc-rail": `${showRail ? RAIL : 0}px`,
        } as CSSProperties
      }
    >
      {/* Top app bar */}
      <header className="flex h-16 items-center gap-x-s border-b border-line bg-background bg-grain px-s">
        <Link
          href={`/courses/${course.slug}/`}
          className={cn(
            "flex min-h-11 min-w-6 flex-none items-center gap-3 text-step--2 font-bold tracking-[0.08em] uppercase",
            "hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
          )}
        >
          <Icon name="caret" className="size-3 rotate-90" />
          <span className="max-sm:sr-only">Course</span>
        </Link>

        <button
          type="button"
          aria-expanded={showRail}
          aria-controls={railId}
          onClick={toggleRail}
          className={cn(
            "hidden h-9 flex-none cursor-pointer items-center gap-2 border px-3 font-heading text-step--2 font-bold tracking-[0.06em] uppercase transition-colors lg:inline-flex",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
            showRail
              ? "border-accent-text bg-card text-foreground"
              : "border-line bg-background text-muted hover:border-control-line hover:text-foreground",
          )}
        >
          <span
            className={cn(
              navStyles.lamp,
              "h-3.5 w-2",
              showRail ? "[--nav-lamp:var(--color-accent)]" : "[--nav-lamp:currentColor]",
            )}
            aria-hidden="true"
          />
          Lessons
        </button>

        <p className="min-w-0 truncate font-heading text-step--1 font-bold">{course.title}</p>

        <div className="ml-auto flex flex-none items-center gap-s">
          <ThemeToggle />
        </div>
      </header>

      {/* Main panes: Left Collapsible Rail | Lesson+Questions | Grip | Primary Workspace */}
      <div
        className={cn(
          "relative grid min-h-0 grid-cols-1 overflow-clip",
          "lg:grid-cols-[var(--lc-rail)_minmax(var(--lc-lesson-min),var(--lc-lesson))_var(--lc-grip)_minmax(var(--lc-workspace-min),1fr)]",
        )}
      >
        {/* Left collapsible rail: Course / Lesson navigation */}
        <nav
          id={railId}
          aria-label="Lessons"
          tabIndex={-1}
          onClick={closeRailOnLink}
          className={cn(
            "min-h-0 min-w-0 outline-none",
            SIDE,
            "lg:border-r lg:border-line",
            !showRail && "lg:invisible",
            mobileTab !== "rail" && "max-lg:hidden",
          )}
        >
          <Pane>
            <Accordion value={open} onValueChange={setOpen} className="px-3 pt-4 pb-12">
              {modules.map((entry) => (
                <AccordionItem key={entry.slug} value={entry.slug} number={entry.number} title={entry.title}>
                  <ol role="list">
                    {entry.lessons.map((item) => (
                      <li key={item.slug}>
                        <AccordionLink
                          href={`/courses/${course.slug}/${entry.slug}/${item.slug}/`}
                          number={item.number}
                          note={item.duration}
                          current={item.slug === lesson}
                        >
                          {item.title}
                        </AccordionLink>
                      </li>
                    ))}
                  </ol>
                </AccordionItem>
              ))}
            </Accordion>
          </Pane>
        </nav>

        {/* Lesson column: Lesson prose + Questions */}
        <main
          id={lessonId}
          className={cn("min-h-0 min-w-0", mobileTab !== "lesson" && "max-lg:hidden")}
        >
          <Pane key={lesson}>
            <div className="grid gap-s px-s pt-s pb-xl">
              <hgroup className="grid gap-2xs">
                {current && (
                  <p className="text-step--2 font-bold tracking-[0.08em] text-muted uppercase">
                    Module {current.number} · {current.title}
                  </p>
                )}
                <h1 className="font-heading text-step-2 font-bold">{here?.title ?? lesson}</h1>
                {here?.duration && <p className="text-step--2 text-muted">{here.duration}</p>}
              </hgroup>
              <WorkbenchHostContext.Provider value={workspaceHost}>{children}</WorkbenchHostContext.Provider>
            </div>
          </Pane>
        </main>

        {/* Resize divider */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize lesson and workspace split"
          aria-controls={lessonId}
          aria-valuenow={lessonWidth ?? undefined}
          aria-valuemin={LESSON_MIN}
          aria-valuetext={lessonWidth !== null ? `${lessonWidth} pixels` : "One third of screen width"}
          tabIndex={0}
          data-drag={dragging || undefined}
          onPointerDown={onGripDown}
          onPointerMove={onGripMove}
          onLostPointerCapture={() => setDragging(false)}
          onKeyDown={onGripKey}
          className={cn(
            "relative cursor-col-resize touch-none bg-line transition-colors hover:bg-control-line data-[drag]:bg-accent max-lg:hidden forced-colors:bg-[CanvasText]",
            "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground",
            styles.grip,
          )}
        />

        {/* Primary pane: Toolbox + React Flow Canvas + Generated Move */}
        <aside
          id={workspaceId}
          aria-label="Low-code workspace"
          tabIndex={-1}
          className={cn("flex min-h-0 min-w-0 flex-col outline-none", SIDE, mobileTab !== "canvas" && "max-lg:hidden")}
        >
          <Pane>
            <div ref={setWorkspaceHost} className="flex min-h-full flex-col">
              {workspace}
            </div>
          </Pane>
        </aside>
      </div>

      {/* Mobile full-height tab bar */}
      <div
        role="tablist"
        aria-label="Workspace views"
        className="flex h-14 items-center gap-2 border-t border-line bg-background bg-grain px-2 lg:hidden"
      >
        {(
          [
            ["lesson", "Lesson & Q"],
            ["canvas", "Canvas & Code"],
            ["rail", "Lessons"],
          ] as const
        ).map(([tab, label]) => {
          const active = mobileTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMobileTab(tab)}
              className={cn(
                "flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 text-step--2 font-bold tracking-[0.06em] uppercase",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground",
                active ? "bg-card text-foreground" : "text-muted hover:text-foreground",
                styles.tab,
              )}
              aria-expanded={active}
            >
              <span className={cn(navStyles.lamp, styles.lamp)} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Pane({ children }: { children: ReactNode }) {
  return (
    <ScrollArea.Root className="h-full">
      <ScrollArea.Viewport className="h-full overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground">
        {children}
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar className={cn("inset-y-0 right-0 flex w-3 justify-center", styles.scrollbar)}>
        <ScrollArea.Thumb className={cn("w-2 cursor-grab active:cursor-grabbing", styles.thumb)} />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}
