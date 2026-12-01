import { readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { cache } from "react";
import { parse } from "yaml";
import { validateInventoryExercise } from "@/components/low-code/inventory-exercise";
import { validatePowerExercise } from "@/components/low-code/power-exercise";
import { parseMarkdown, type InlineNode, type MarkdownBlock } from "./markdown";
import type { SearchEntry } from "./search";

/* The curriculum folder, one level up from web/ */
const root = join(process.cwd(), "..", "curriculum");

function read(file: string, from: string) {
  try {
    return readFileSync(join(root, file), "utf8");
  } catch {
    throw new Error(`${from}: curriculum/${file} doesn't exist`);
  }
}

const yaml = (file: string, from: string) => parse(read(file, from)) ?? {};

const index = () => yaml("index.yaml", "web/lib/curriculum.ts");

export interface Course {
  slug: string;
  title: string;
  description: string;
  modules: { slug: string; title: string; description: string; lessons: string[] }[];
}

/** Every course in index.yaml, with its modules and their lessons, by file name. */
export function getCourses(): Course[] {
  return (index().courses?.list ?? []).map((course: string) => {
    const { title = course, description = "", modules = [] } = yaml(`courses/${course}.yaml`, "curriculum/index.yaml");
    return {
      slug: course,
      title,
      description,
      modules: modules.map((module: string) => {
        const { title = module, description = "", lessons = [] } = yaml(`modules/${module}.yaml`, `curriculum/courses/${course}.yaml`);
        return { slug: module, title, description, lessons };
      }),
    };
  });
}

/** Every pathway in index.yaml, by file name. */
export function getPathways(): string[] {
  return index().pathways?.list ?? [];
}

/* Lessons are filed by pillar and course but found by name alone, so a name can only be used once */
function lessonFiles() {
  const files = new Map<string, string>();
  for (const file of readdirSync(join(root, "lessons"), { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".md") || basename(file) === "README.md") continue;
    const name = basename(file, ".md");
    const taken = files.get(name);
    if (taken) throw new Error(`curriculum/lessons/${file}: curriculum/lessons/${taken} already has the name ${name}`);
    files.set(name, file);
  }
  return files;
}

function collectGlossarySlugs(blocks: MarkdownBlock[], slugs: Set<string>) {
  const walkInline = (nodes: InlineNode[]) => {
    for (const node of nodes) {
      if (node.type === "glossary") slugs.add(node.slug);
      else if (node.type === "strong" || node.type === "em") walkInline(node.children);
    }
  };
  for (const block of blocks) {
    if (block.type === "heading" || block.type === "paragraph") walkInline(block.children);
    else if (block.type === "list") block.items.forEach(walkInline);
    else if (block.type === "callout") collectGlossarySlugs(block.blocks, slugs);
  }
}

function readLessonMeta(name: string, files: Map<string, string>, from: string) {
  const file = files.get(name);
  if (!file) throw new Error(`${from}: no lesson in curriculum/lessons/ is named ${name}`);
  const text = read(`lessons/${file}`, from);
  const [, front = "", body = text] = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/) ?? [];
  const meta = parse(front);
  const trimmedBody = body.trimStart();
  const titleMatch = trimmedBody.match(/^# (.+)(?:\r?\n|$)/);
  const content = titleMatch ? trimmedBody.slice(titleMatch[0].length).trimStart() : trimmedBody;
  const exerciseFile = meta?.exercise ? String(meta.exercise).trim() : undefined;
  return {
    file,
    title: titleMatch?.[1].trim() ?? name,
    description: String(meta?.description ?? ""),
    duration: meta?.duration ? String(meta.duration) : undefined,
    content,
    exerciseFile,
  };
}

function readLesson(name: string, files: Map<string, string>, from: string) {
  const lesson = readLessonMeta(name, files, from);
  const sourcePath = `curriculum/lessons/${lesson.file}`;

  const referencedSlugs = new Set<string>();
  collectGlossarySlugs(parseMarkdown(lesson.content), referencedSlugs);
  if (referencedSlugs.size > 0) {
    const validSlugs = new Set(getGlossary().map((term) => term.slug));
    for (const slug of referencedSlugs) {
      if (!validSlugs.has(slug)) {
        throw new Error(`${sourcePath}: glossary link "glossary:${slug}" does not match any term in curriculum/glossary.md`);
      }
    }
  }

  let exercise: unknown;
  if (lesson.exerciseFile) {
    if (/[/\\]/.test(lesson.exerciseFile) || lesson.exerciseFile.includes("..") || !lesson.exerciseFile.endsWith(".yaml")) {
      throw new Error(`${sourcePath}: exercise must be a .yaml filename in the same folder (got "${lesson.exerciseFile}")`);
    }
    const exercisePath = `lessons/${join(dirname(lesson.file), lesson.exerciseFile)}`;
    const parsed: unknown = parse(read(exercisePath, sourcePath));
    const exerciseKind =
      parsed !== null && typeof parsed === "object" && "exercise" in parsed
        ? (parsed as { exercise?: unknown }).exercise
        : undefined;
    if (exerciseKind === "inventory-type-rule") {
      exercise = validateInventoryExercise(parsed, `curriculum/${exercisePath}`);
    } else if (exerciseKind === "power-grid-rule") {
      exercise = validatePowerExercise(parsed, `curriculum/${exercisePath}`);
    } else {
      exercise = parsed;
    }
  }

  return {
    ...lesson,
    exercise,
  };
}

export interface LessonDocument {
  slug: string;
  title: string;
  description: string;
  duration?: string;
  content: string;
  exercise?: unknown;
}

export const getLesson = cache((slug: string): LessonDocument => {
  const files = lessonFiles();
  const lesson = readLesson(slug, files, "web/lib/curriculum.ts");
  return {
    slug,
    title: lesson.title,
    description: lesson.description,
    duration: lesson.duration,
    content: lesson.content,
    exercise: lesson.exercise,
  };
});

export interface CourseOutline extends Omit<Course, "modules"> {
  hasExercises?: boolean;
  modules: { slug: string; title: string; description?: string; lessons: { slug: string; title: string; duration?: string }[] }[];
}

/** A course with its lessons' titles and lengths, for the lesson view. Read once a render, for the layout and the page's metadata. */
export const getCourseOutline = cache((slug: string): CourseOutline => {
  const course = getCourses().find((course) => course.slug === slug);
  if (!course) throw new Error(`web/lib/curriculum.ts: curriculum/index.yaml has no course named ${slug}`);
  const files = lessonFiles();
  let hasExercises = false;
  const modules = course.modules.map((module) => ({
    slug: module.slug,
    title: module.title,
    description: module.description,
    lessons: module.lessons.map((lesson) => {
      const { title, duration, exerciseFile } = readLessonMeta(lesson, files, `curriculum/modules/${module.slug}.yaml`);
      if (exerciseFile) hasExercises = true;
      return { slug: lesson, title, duration };
    }),
  }));
  return {
    ...course,
    hasExercises,
    modules,
  };
});

export const glossaryTopics = ["Game & economy", "Sui & Move", "Smart Assemblies", "Wallet & identity", "dApps & tools"] as const;

export type GlossaryTopic = (typeof glossaryTopics)[number];

export interface GlossaryTerm {
  slug: string;
  title: string;
  /** Its letter group in glossary.md, `#` for terms that start with a symbol */
  letter: string;
  /** Main topic first */
  topics: GlossaryTopic[];
  aliases: string[];
  definition: string;
  /** From a `Read more in the … Docs →` line */
  docs?: { label: string; url: string };
}

/* A term's name in links: lowercase, spaces as hyphens, punctuation dropped */
const termSlug = (term: string) =>
  term
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

const isTopic = (topic: string): topic is GlossaryTopic => (glossaryTopics as readonly string[]).includes(topic);

/**
 * Every term in glossary.md, in file order. The build fails on anything the
 * authoring rules in curriculum/README.md don't allow, so a bad entry never
 * reaches the page or search.
 */
export function getGlossary(): GlossaryTerm[] {
  const file = "curriculum/glossary.md";
  const terms: GlossaryTerm[] = [];

  for (const group of read("glossary.md", "web/lib/curriculum.ts").split(/^## /m).slice(1)) {
    const [letter, ...sections] = group.split(/^### /m).map((part) => part.trim());

    for (const section of sections) {
      const [title, ...paragraphs] = section.split(/\r?\n\s*\r?\n/).map((part) => part.trim());
      if (!title) throw new Error(`${file}: a ### heading under ## ${letter} is empty`);
      const where = `${file}: "${title}"`;
      const first = title[0].toUpperCase();
      if (letter !== (/[A-Z]/.test(first) ? first : "#")) throw new Error(`${where} is under ## ${letter}`);

      const meta = paragraphs.shift()?.match(/^\*(.+)\*$/)?.[1];
      if (!meta) throw new Error(`${where} needs an italic topics line under its heading`);
      const [topicList, ...flags] = meta.split(" · ").map((part) => part.trim());
      const topics = topicList.split(",").map((topic) => topic.trim());
      const notTopic = topics.find((topic) => !isTopic(topic));
      if (notTopic) throw new Error(`${where}: "${notTopic}" isn't one of ${glossaryTopics.join(", ")}`);
      const also = flags.find((flag) => flag.startsWith("also:"));
      const unknown = flags.find((flag) => flag !== also);
      if (unknown) throw new Error(`${where}: "${unknown}" can't follow the topics; only "also:" can`);

      const definition = paragraphs.shift();
      if (!definition || definition.startsWith("[")) throw new Error(`${where} needs a definition`);

      const slug = termSlug(title);
      const aliases = also ? also.slice(5).split(",").map((alias) => alias.trim()).filter(Boolean) : [];
      const spelling = aliases.find((alias) => termSlug(alias) === slug);
      if (spelling) throw new Error(`${where}: "${spelling}" is the term in another spelling, not another name`);

      let docs: GlossaryTerm["docs"];
      for (const paragraph of paragraphs) {
        const [, text = "", url = ""] = paragraph.match(/^\[(.+)\]\((.+)\)$/) ?? [];
        if (/^Read the article/.test(text)) {
          if (url !== `glossary/${slug}.md`) throw new Error(`${where}: its article has to be glossary/${slug}.md`);
          read(url, where);
        } else if (/^Read more in the .+ Docs/.test(text)) {
          if (!url.startsWith("https://")) throw new Error(`${where}: its docs link has to start with https://`);
          docs = { label: text.replace(/\s*→$/, ""), url };
        } else {
          throw new Error(`${where}: only a Read the article or Read more in the … Docs link can follow the definition`);
        }
      }

      if (terms.some((term) => term.slug === slug)) throw new Error(`${where}: another term already has the slug "${slug}"`);
      terms.push({
        slug,
        title,
        letter,
        topics: topics.filter(isTopic),
        aliases,
        // Definitions are plain text; a code span keeps its words and loses its backticks
        definition: definition.replace(/`([^`]*)`/g, "$1"),
        docs,
      });
    }
  }

  return terms;
}

/**
 * Everything search looks through: pathways, then courses with their modules
 * and lessons, then glossary terms. A module or lesson in more than one course
 * is listed once, at its first address.
 */
export function getSearchEntries(): SearchEntry[] {
  const entries: SearchEntry[] = [];
  const listed = new Set<string>();
  const add = (slug: string, entry: SearchEntry) => {
    if (listed.has(`${entry.kind}:${slug}`)) return;
    listed.add(`${entry.kind}:${slug}`);
    entries.push(entry);
  };

  for (const pathway of getPathways()) {
    const { title = pathway, description = "", audience } = yaml(`pathways/${pathway}.yaml`, "curriculum/index.yaml");
    add(pathway, { kind: "Pathway", title, description, href: `/pathways/${pathway}/`, keywords: audience ? [audience] : [] });
  }

  const lessons = lessonFiles();
  for (const course of getCourses()) {
    add(course.slug, { kind: "Course", title: course.title, description: course.description, href: `/courses/${course.slug}/` });
    for (const { slug, title, description, lessons: names } of course.modules) {
      // A module opens in its course's syllabus; its own page exists but nothing links to it
      add(slug, { kind: "Module", title, description, href: `/courses/${course.slug}/#${slug}` });
      for (const lesson of names) {
        const { title, description } = readLessonMeta(lesson, lessons, `curriculum/modules/${slug}.yaml`);
        add(lesson, { kind: "Lesson", title, description, href: `/courses/${course.slug}/${slug}/${lesson}/` });
      }
    }
  }

  const terms = getGlossary().map(
    (term): SearchEntry => ({
      kind: "Term",
      title: term.title,
      description: term.definition,
      href: `/glossary/#${term.slug}`,
      keywords: [...term.topics, ...term.aliases],
    }),
  );
  return [...entries, ...terms];
}
