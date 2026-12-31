"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const FLAP_CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$()-+&=;:'\"%,./?°";

const DEFAULT_ROWS = 6;
const DEFAULT_COLS = 22;
const CELL_GAP_PX = 3;

const BASE_COL_DELAY = 30;
const BASE_ROW_DELAY = 20;
const BASE_STEP_MS = 55;
const BASE_FLIP_S = 0.35;

function baseTotalSeconds(rows: number, cols: number): number {
  return (
    ((cols - 1) * BASE_COL_DELAY +
      (rows - 1) * BASE_ROW_DELAY +
      8 * BASE_STEP_MS) /
    1000
  );
}

type AccentColor = {
  top: string;
  bottom: string;
  text: string;
};

const ACCENT_COLORS: AccentColor[] = [
  { top: "bg-[#e6c999]", bottom: "bg-[#d5b27c]", text: "text-[#1b0408]" },
  { top: "bg-[#f7efe6]", bottom: "bg-[#e8dbc8]", text: "text-[#1b0408]" },
  { top: "bg-[#7a1a28]", bottom: "bg-[#5e1220]", text: "text-[#f7efe6]" },
];

const CELL_TEXT_STYLE: React.CSSProperties = {
  fontSize: "var(--flap-font, clamp(10px, 2.1vw, 20px))",
  lineHeight: 1,
};

// ── Individual Split-Flap Character ───────────────────────────────────

const FlapCell = React.memo(function FlapCell({
  target,
  delay,
  stepMs,
  flipDuration,
  reduced,
}: {
  target: string;
  delay: number;
  stepMs: number;
  flipDuration: number;
  reduced: boolean;
}) {
  const [current, setCurrent] = useState(" ");
  const [prev, setPrev] = useState(" ");
  const [flipId, setFlipId] = useState(0);
  const [accent, setAccent] = useState<AccentColor | null>(null);
  const [prevAccent, setPrevAccent] = useState<AccentColor | null>(null);
  const curRef = useRef(" ");
  const tgtRef = useRef<string | null>(null);
  const accentRef = useRef<AccentColor | null>(null);
  const startTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (startTimer.current) clearTimeout(startTimer.current);
    if (stepTimer.current) clearTimeout(stepTimer.current);
    startTimer.current = null;
    stepTimer.current = null;

    const normalized = FLAP_CHARS.includes(target.toUpperCase())
      ? target.toUpperCase()
      : " ";
    if (normalized === tgtRef.current) return;
    tgtRef.current = normalized;

    if (normalized === " " && curRef.current === " ") return;

    if (reduced) {
      curRef.current = normalized;
      accentRef.current = null;
      setCurrent(normalized);
      setAccent(null);
      setFlipId(0);
      return;
    }

    const scrambleCount =
      normalized === " "
        ? 8 + Math.floor(Math.random() * 8)
        : 25 + Math.floor(Math.random() * 15);

    const runStep = (i: number) => {
      const isLast = i === scrambleCount;
      const ch = isLast
        ? normalized
        : FLAP_CHARS[1 + Math.floor(Math.random() * (FLAP_CHARS.length - 1))];

      const newAccent = isLast
        ? null
        : Math.random() < 0.16
          ? ACCENT_COLORS[Math.floor(Math.random() * ACCENT_COLORS.length)]
          : null;

      setPrev(curRef.current);
      setPrevAccent(accentRef.current);
      curRef.current = ch;
      accentRef.current = newAccent;
      setCurrent(ch);
      setAccent(newAccent);
      setFlipId((n) => n + 1);

      if (!isLast) {
        stepTimer.current = setTimeout(() => runStep(i + 1), stepMs);
      }
    };

    startTimer.current = setTimeout(() => runStep(1), delay);

    return () => {
      if (startTimer.current) clearTimeout(startTimer.current);
      if (stepTimer.current) clearTimeout(stepTimer.current);
      startTimer.current = null;
      stepTimer.current = null;
      tgtRef.current = null;
    };
  }, [target, delay, stepMs, reduced]);

  const show = current === " " ? "\u00A0" : current;
  const showPrev = prev === " " ? "\u00A0" : prev;

  const textCx =
    "absolute inset-x-0 flex select-none items-center justify-center font-mono font-bold";
  const topBg = accent?.top ?? "bg-[#5c111e]";
  const bottomBg = accent?.bottom ?? "bg-[#420a14]";
  const textColor = accent?.text ?? "text-[#f8ecd8]";

  const flapTopBg = prevAccent?.top ?? "bg-[#6d1727]";
  const flapTextColor = prevAccent?.text ?? "text-[#f8ecd8]";

  const bottomDelay = flipDuration * 0.5;

  return (
    <div className="flex aspect-[3/6] min-w-0 flex-col overflow-hidden rounded-[3px] border border-[#f0d6a8]/25 shadow-[inset_0_1px_0_rgba(255,232,196,0.14)]">
      {/* Flap content area */}
      <div className="relative flex-1 [perspective:1200px] [transform-style:preserve-3d]">
        <div className="pointer-events-none absolute inset-0 z-40 hidden flex-row items-center justify-center md:flex">
          <div className="h-1/2 w-px rounded-tr-sm rounded-bl-sm bg-[#e6c999]/20" />
          <div className="flex h-px flex-1 bg-[#e6c999]/20" />
          <div className="h-1/2 w-px rounded-tl-sm rounded-tr-sm bg-[#e6c999]/20" />
        </div>

        {/* Static top – new character top half */}
        <div
          className={cn(
            "absolute inset-x-0 top-0 h-[calc(50%-0.5px)] overflow-hidden rounded-t-[3px]",
            topBg,
          )}
        >
          <div className={cn(textCx, textColor, "top-0 h-[200%]")} style={CELL_TEXT_STYLE}>
            {show}
          </div>
        </div>

        {/* Static bottom – new character bottom half */}
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 h-[calc(50%-0.5px)] overflow-hidden rounded-b-[3px]",
            bottomBg,
          )}
        >
          <div className={cn(textCx, textColor, "bottom-0 h-[200%]")} style={CELL_TEXT_STYLE}>
            {show}
          </div>
          {flipId > 0 && (
            <motion.div
              key={`s${flipId}`}
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,244,222,0.35),transparent_60%)]"
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 0 }}
              transition={{ duration: flipDuration * 1.3, ease: "easeOut" }}
            />
          )}
        </div>

        {/* Flipping top flap – old character top half, drops down */}
        {flipId > 0 && (
          <motion.div
            key={flipId}
            className={cn(
              "absolute inset-x-0 top-0 z-10 h-[calc(50%-0.5px)] origin-bottom overflow-hidden rounded-t-[3px] [backface-visibility:hidden] [transform-style:preserve-3d]",
              flapTopBg,
            )}
            initial={{ rotateX: 0 }}
            animate={{ rotateX: -100 }}
            transition={{
              duration: flipDuration,
              ease: [0.55, 0.055, 0.675, 0.19],
            }}
          >
            <div className={cn(textCx, flapTextColor, "top-0 h-[200%]")} style={CELL_TEXT_STYLE}>
              {showPrev}
            </div>
            <motion.div
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,244,222,0),rgba(255,244,222,0.55))]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ duration: flipDuration }}
            />
          </motion.div>
        )}

        {/* Flipping bottom flap – new character bottom half, rises up */}
        {flipId > 0 && (
          <motion.div
            key={`b${flipId}`}
            className={cn(
              "absolute inset-x-0 bottom-0 z-10 h-[calc(50%-0.5px)] origin-top overflow-hidden rounded-b-[3px] [backface-visibility:hidden] [transform-style:preserve-3d]",
              bottomBg,
            )}
            initial={{ rotateX: 90 }}
            animate={{ rotateX: 0 }}
            transition={{
              duration: flipDuration * 0.85,
              delay: bottomDelay,
              ease: [0.33, 1.55, 0.64, 1],
            }}
          >
            <div className={cn(textCx, textColor, "bottom-0 h-[200%]")} style={CELL_TEXT_STYLE}>
              {show}
            </div>
            <motion.div
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(255,244,222,0),rgba(255,244,222,0.3))]"
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 0 }}
              transition={{
                duration: flipDuration * 0.85,
                delay: bottomDelay,
              }}
            />
          </motion.div>
        )}

        {/* Split line */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-px -translate-y-[0.5px] bg-[#0a0204]/80" />
      </div>

      {/* Bottom stripes – decorative, outside the flap area */}
      <div className="h-1.5 w-full bg-[repeating-linear-gradient(to_bottom,currentColor_0,currentColor_1px,transparent_1px,transparent_0.16rem)] text-[#e6c999] opacity-[0.12] [-webkit-mask-image:linear-gradient(to_bottom,black,transparent)] [mask-image:linear-gradient(to_bottom,black,transparent)] md:h-3 md:bg-[repeating-linear-gradient(to_bottom,currentColor_0,currentColor_1px,transparent_1px,transparent_0.24rem)]" />
    </div>
  );
},
(prevProps, nextProps) =>
  prevProps.target === nextProps.target &&
  prevProps.delay === nextProps.delay &&
  prevProps.stepMs === nextProps.stepMs &&
  prevProps.flipDuration === nextProps.flipDuration &&
  prevProps.reduced === nextProps.reduced);

// ── Color Tile ────────────────────────────────────────────────────────

const COLOR_MAP: Record<string, string> = {
  "{R}": "#D32F2F",
  "{O}": "#F57C00",
  "{Y}": "#FBC02D",
  "{G}": "#43A047",
  "{B}": "#1E88E5",
  "{V}": "#8E24AA",
  "{W}": "#FAFAFA",
};

const ColorCell = React.memo(function ColorCell({ color }: { color: string }) {
  return (
    <div
      className="aspect-[3/5] rounded-[3px] border border-[#e6c999]/20"
      style={{ backgroundColor: color }}
    />
  );
});

// ── Row Parser ────────────────────────────────────────────────────────

type ParsedCell =
  | { type: "char"; value: string }
  | { type: "color"; hex: string };

function parseRow(row: string): ParsedCell[] {
  const cells: ParsedCell[] = [];
  let i = 0;
  while (i < row.length) {
    if (row[i] === "{" && i + 2 < row.length && row[i + 2] === "}") {
      const code = row.substring(i, i + 3);
      if (COLOR_MAP[code]) {
        cells.push({ type: "color", hex: COLOR_MAP[code] });
        i += 3;
        continue;
      }
    }
    cells.push({ type: "char", value: row[i] });
    i++;
  }
  return cells;
}

// ── Word Wrap ─────────────────────────────────────────────────────────

function wrapParagraph(paragraph: string, maxCols: number): string[] {
  const lines: string[] = [];
  const words = paragraph.split(/[ \t]+/).filter(Boolean);
  let currentLine = "";

  for (const word of words) {
    if (word.length > maxCols) {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = "";
      }
      lines.push(word.slice(0, maxCols));
      continue;
    }

    if (!currentLine) {
      currentLine = word;
    } else if (currentLine.length + 1 + word.length <= maxCols) {
      currentLine += " " + word;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }

  if (currentLine) lines.push(currentLine);
  return lines;
}

function wrapText(input: string, maxCols: number): string[] {
  return input
    .split("\n")
    .flatMap((paragraph) =>
      paragraph.trim() === "" ? [""] : wrapParagraph(paragraph, maxCols),
    );
}

// ── Main TextFlippingBoard Component ──────────────────────────────────

export interface TextFlippingBoardProps {
  rows?: string[];
  text?: string;
  className?: string;
  /** Number of flap rows on the board. Defaults to 6. */
  boardRows?: number;
  /** Number of flap columns on the board. Defaults to 22. */
  boardCols?: number;
  /** Total animation duration in seconds. Defaults to the natural cascade length. */
  duration?: number;
}

export function TextFlippingBoard({
  rows,
  text,
  className,
  boardRows = DEFAULT_ROWS,
  boardCols = DEFAULT_COLS,
  duration,
}: TextFlippingBoardProps) {
  const reduced = Boolean(useReducedMotion());
  const natural = baseTotalSeconds(boardRows, boardCols);
  const scale = (duration ?? natural) / natural;
  const colDelay = BASE_COL_DELAY * scale;
  const rowDelay = BASE_ROW_DELAY * scale;
  const stepMs = BASE_STEP_MS * scale;
  const flipDur = Math.min(0.6, Math.max(0.15, BASE_FLIP_S * scale));

  const board = useMemo(() => {
    const grid: ParsedCell[][] = Array.from({ length: boardRows }, () =>
      Array.from({ length: boardCols }, () => ({
        type: "char" as const,
        value: " ",
      })),
    );

    if (text) {
      const lines = wrapText(text, boardCols).slice(0, boardRows);
      const startRow = Math.max(0, Math.floor((boardRows - lines.length) / 2));
      lines.forEach((line, i) => {
        const row = startRow + i;
        if (row >= boardRows) return;
        const parsed = parseRow(line);
        const startCol = Math.max(
          0,
          Math.floor((boardCols - parsed.length) / 2),
        );
        parsed.forEach((cell, c) => {
          if (startCol + c < boardCols) {
            grid[row][startCol + c] = cell;
          }
        });
      });
    } else if (rows) {
      rows.forEach((row, r) => {
        if (r >= boardRows) return;
        const parsed = parseRow(row);
        parsed.forEach((cell, c) => {
          if (c < boardCols) {
            grid[r][c] = cell;
          }
        });
      });
    }

    return grid;
  }, [rows, text, boardRows, boardCols]);

  const gridStyle = {
    gridTemplateColumns: `repeat(${boardCols}, 1fr)`,
    "--flap-font": `calc((100cqw - ${(boardCols - 1) * CELL_GAP_PX}px) / ${boardCols} * 1.24)`,
  } as React.CSSProperties;

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[600px] rounded-2xl border border-[#e6c999]/35 bg-[linear-gradient(180deg,#120306_0%,#060102_100%)] p-2 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85),0_0_80px_-30px_rgba(230,201,153,0.35)] [container-type:inline-size] md:p-4",
        className,
      )}
    >
      <div aria-hidden="true" className="grid gap-[2px]" style={gridStyle}>
        {board.map((row, r) =>
          row.map((cell, c) =>
            cell.type === "color" ? (
              <ColorCell key={`${r}-${c}`} color={cell.hex} />
            ) : (
              <FlapCell
                key={`${r}-${c}`}
                target={cell.value}
                delay={c * colDelay + r * rowDelay}
                stepMs={stepMs}
                flipDuration={flipDur}
                reduced={reduced}
              />
            ),
          ),
        )}
      </div>
    </div>
  );
}
