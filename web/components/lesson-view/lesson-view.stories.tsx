import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Placeholder } from "@/components/placeholder";
import { Button } from "@/components/ui";
import { course } from "@/stories/course";
import { Section } from "@/stories/section";
import { LessonView, LessonWorkbench } from "./lesson-view";

/* A course of one module, where the lessons fit without scrolling */
const short = { ...course, title: "A first look at the World API", modules: course.modules.slice(1, 2) };

const meta = {
  title: "Components/LessonView",
  component: LessonView,
  args: {
    course,
    children: <Placeholder name="Lesson" height={720} note="The lesson's own content" />,
  },
  argTypes: {
    children: { table: { disable: true } },
  },
  /* The view fills the screen and reads the lesson from the route */
  parameters: {
    layout: "fullscreen",
    docs: { story: { inline: false, height: "640px" } },
    nextjs: {
      appDirectory: true,
      navigation: {
        segments: [
          ["course", course.slug],
          ["module", "graphql-against-the-frontier"],
          ["lesson", "asking-for-fields"],
        ],
      },
    },
  },
} satisfies Meta<typeof LessonView>;

export default meta;

type Story = StoryObj<typeof meta>;

/* A piece that only needs the workbench */
const flashcards = (
  <>
    <Placeholder name="Lesson" height={720} note="The lesson's own content" />
    <LessonWorkbench>
      <Placeholder as="div" name="Flashcards" note="Questions to check the lesson with" className="m-xs flex-1" />
    </LessonWorkbench>
  </>
);

/* Steps in the lesson drive a canvas in the workbench, both from one tree */
function Exercise() {
  const [blocks, setBlocks] = useState(0);
  return (
    <>
      <Placeholder name="Steps" height={240} note="What to build, and a check for each step">
        {/* Button puts its class on the inner plate, so the outer one is placed from here */}
        <div className="justify-self-start">
          <Button variant="secondary" size="sm" onClick={() => setBlocks((n) => n + 1)}>
            Add a block
          </Button>
        </div>
      </Placeholder>
      <Placeholder name="Lesson" height={480} note="The lesson's own content" />
      <LessonWorkbench wide>
        <Placeholder
          as="div"
          name="Canvas"
          note={`${blocks} ${blocks === 1 ? "block" : "blocks"}, added from the steps`}
          className="m-xs flex-1"
        />
      </LessonWorkbench>
    </>
  );
}

/**
 * The lessons on the left open to the module on screen and mark its lesson.
 * The blocks in the bar fold either side pane, and the divider resizes the
 * workbench. A lesson fills the workbench with `LessonWorkbench`, and can ask
 * for it to start wide; with nothing in it, it shows its placeholder. Each
 * copy is held at 560px.
 */
export const All: Story = {
  /* Two copies of the view repeat its landmarks; a page has one */
  parameters: {
    a11y: {
      config: {
        rules: [
          { id: "landmark-unique", enabled: false },
          { id: "landmark-no-duplicate-main", enabled: false },
        ],
      },
    },
  },
  render: (args) => (
    <div className="grid gap-l p-s">
      <Section title="a course of several modules">
        <div className="h-140 border border-line">
          <LessonView {...args} className="h-full" />
        </div>
      </Section>
      <Section title="a course of one module">
        <div className="h-140 border border-line">
          <LessonView {...args} course={short} className="h-full" />
        </div>
      </Section>
      <Section title="a lesson with something in the workbench">
        <div className="h-140 border border-line">
          <LessonView {...args} className="h-full">
            {flashcards}
          </LessonView>
        </div>
      </Section>
      <Section title="a lesson that starts the workbench wide">
        <div className="h-140 border border-line">
          <LessonView {...args} className="h-full">
            <Exercise />
          </LessonView>
        </div>
      </Section>
    </div>
  ),
};

/**
 * Below the lg breakpoint the side panes leave the page and a bar at the foot
 * opens each as a sheet over the lower part of the lesson. Escape, the same
 * button or a lesson link shuts it.
 */
export const Narrow: Story = {
  globals: { viewport: { value: "mobile2" } },
};

/**
 * A lesson whose steps drive a canvas in the workbench. The canvas asks for a
 * wide workbench while the lesson is on screen; dragging the divider overrides
 * it. Adding a block from the steps updates the canvas, as both sit in the
 * lesson's own tree.
 */
export const Wide: Story = {
  args: { children: <Exercise /> },
};

export const Playground: Story = {};
