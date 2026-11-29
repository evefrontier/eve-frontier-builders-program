"use client";

import { useState } from "react";
import { Button, Plate } from "@/components/ui";
import type { Flashcard } from "@/lib/curriculum";
import { renderInline } from "./lesson-content";
import { useOpenWorkbench } from "./workbench-context";

/** Interactive flashcard deck rendered inside the Workbench pane. */
export function WorkbenchFlashcards({ flashcards }: { flashcards: Flashcard[] }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  if (flashcards.length === 0) return null;

  const total = flashcards.length;
  const safeIndex = Math.min(index, total - 1);
  const current = flashcards[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex >= total - 1;

  const go = (nextIndex: number) => {
    setIndex(Math.max(0, Math.min(total - 1, nextIndex)));
    setRevealed(false);
  };

  return (
    <div className="grid min-w-0 gap-s p-s pb-xl">
      <div className="flex items-center justify-between gap-2 border-b border-line pb-2xs">
        <p className="text-step--2 font-bold tracking-[0.08em] text-muted uppercase">Flashcards</p>
        <p className="font-heading text-step--2 font-bold text-foreground">
          {safeIndex + 1} / {total}
        </p>
      </div>

      <Plate corners="tr-bl" cut="sm" className="grid min-w-0 gap-s p-s">
        <div className="grid min-w-0 gap-2xs">
          <p className="text-step--3 font-bold tracking-[0.08em] text-muted uppercase">Question</p>
          <p className="text-step--1 leading-relaxed text-foreground">{renderInline(current.question)}</p>
        </div>

        {revealed ? (
          <div className="grid min-w-0 gap-2xs border-t border-line pt-s">
            <p className="text-step--3 font-bold tracking-[0.08em] text-accent-text uppercase">Answer</p>
            <div className="grid min-w-0 gap-2xs text-step--1 leading-relaxed text-foreground">
              {current.answer.split(/\n\n+/).map((para, i) => (
                <p key={i}>{renderInline(para.trim())}</p>
              ))}
            </div>
          </div>
        ) : null}

        <div className="pt-2xs">
          <Button variant={revealed ? "secondary" : "primary"} size="sm" onClick={() => setRevealed((r) => !r)}>
            {revealed ? "Hide answer" : "Reveal answer"}
          </Button>
        </div>
      </Plate>

      <div className="flex items-center justify-between gap-2">
        <Button variant="secondary" size="sm" onClick={() => go(safeIndex - 1)} disabled={isFirst}>
          ← Previous
        </Button>
        <Button variant="secondary" size="sm" onClick={() => go(safeIndex + 1)} disabled={isLast}>
          Next →
        </Button>
      </div>
    </div>
  );
}

/** End-of-lesson callout directing learners to the Workbench flashcards. */
export function FlashcardsCallout({ count }: { count: number }) {
  const openWorkbench = useOpenWorkbench();

  return (
    <Plate corners="tr-bl" cut="sm" className="grid gap-xs p-s">
      <div className="grid gap-3xs">
        <p className="text-step--2 font-bold tracking-[0.08em] text-accent-text uppercase">Check Your Understanding</p>
        <p className="text-step--1 text-foreground">
          Use the flashcards in Workbench to check your understanding ({count} {count === 1 ? "card" : "cards"}).
        </p>
      </div>
      {openWorkbench && (
        <div>
          <Button variant="secondary" size="sm" onClick={openWorkbench}>
            Open Workbench →
          </Button>
        </div>
      )}
    </Plate>
  );
}
