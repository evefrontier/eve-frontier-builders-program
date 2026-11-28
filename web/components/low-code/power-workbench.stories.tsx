import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { parse } from "yaml";
import rawExercise from "../../../curriculum/lessons/pillar-1/low-code-smart-assemblies/fuel-generators-and-module-power.yaml?raw";
import { Section } from "@/stories/section";
import { PowerWorkbench } from "./power-workbench";
import { validatePowerExercise } from "./power-exercise";

const exercise = validatePowerExercise(parse(rawExercise), "fuel-generators-and-module-power.yaml");

const meta = {
  title: "Components/Low Code/Power Workbench",
  component: PowerWorkbench,
  args: {
    exercise,
    storageKey: "storybook.power-workbench",
  },
  decorators: [
    (Story) => (
      <div className="mx-auto flex min-h-[85vh] max-w-120 flex-col border border-line bg-card">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PowerWorkbench>;

export default meta;

type Story = StoryObj<typeof meta>;

export const All: Story = {
  render: (args) => (
    <Section title="Power grid control workbench">
      <PowerWorkbench {...args} />
    </Section>
  ),
};

export const Playground: Story = {};
