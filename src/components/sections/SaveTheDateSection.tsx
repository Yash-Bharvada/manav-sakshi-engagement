"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { TextFlippingBoard } from "@/components/ui/text-flipping-board";
import "./save-the-date.css";

type IstDate = { year: number; month: number; day: number };

const TIME_ZONE = "Asia/Kolkata";
const ENGAGEMENT: IstDate = { year: 2027, month: 2, day: 7 };
const MS_PER_DAY = 86_400_000;
const BOARD_COLS = 22;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function toDayIndex({ year, month, day }: IstDate): number {
  return Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY);
}

function weekdayOf(date: IstDate): string {
  return DAY_NAMES[new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay()];
}

function formatLongDate(date: IstDate): string {
  return `${weekdayOf(date)}, ${date.day} ${MONTHS[date.month - 1]} ${date.year}`;
}

const IST_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

function getTodayInIst(): IstDate {
  const parts = IST_FORMATTER.formatToParts(new Date());
  const read = (type: "year" | "month" | "day") =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");
  return { year: read("year"), month: read("month"), day: read("day") };
}

function centerOnBoard(text: string): string {
  const start = Math.max(0, Math.floor((BOARD_COLS - text.length) / 2));
  return " ".repeat(start) + text;
}

const IDLE_ROWS = ["", "", "", ""];

const BOARD_ROWS = [
  "",
  centerOnBoard("07 . 02 . 2027"),
  centerOnBoard(weekdayOf(ENGAGEMENT).toUpperCase()),
  "",
];

const DATE_ROW_INDEX = 1;
const BOARD_ROW_FONT_SIZES = {
  [DATE_ROW_INDEX]: "clamp(11px, 2.35vw, 22px)",
};

export function SaveTheDateSection({ className }: { className?: string }) {
  const reduced = Boolean(useReducedMotion());
  const boardRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const [flipRun, setFlipRun] = useState(0);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  const longDate = useMemo(() => formatLongDate(ENGAGEMENT), []);

  // Trigger the split-flap flip only when the board scrolls into view after the opening stage unlocks.
  useEffect(() => {
    const element = boardRef.current;
    if (!element) return;

    const isHeroLocked = () =>
      Boolean(document.querySelector('.opening-hero[data-locked="true"]'));

    if (typeof IntersectionObserver === "undefined") {
      setEntered(true);
      setFlipRun((n) => n + 1);
      return;
    }

    let inView = false;
    let hasEntered = false;

    const tryEnter = () => {
      if (inView && !hasEntered && !isHeroLocked()) {
        hasEntered = true;
        setEntered(true);
        setFlipRun((n) => n + 1);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting;
          if (entry.isIntersecting) {
            tryEnter();
          } else if (hasEntered && entry.boundingClientRect.top >= window.innerHeight) {
            // Reset only when scrolled back up above Save the Date so scrolling past the couple replays it.
            hasEntered = false;
            setEntered(false);
          }
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(element);

    const hero = document.querySelector(".opening-hero");
    const mutationObserver = hero
      ? new MutationObserver(() => {
          tryEnter();
        })
      : null;
    if (hero && mutationObserver) {
      mutationObserver.observe(hero, {
        attributes: true,
        attributeFilter: ["data-locked"],
      });
    }

    return () => {
      observer.disconnect();
      mutationObserver?.disconnect();
    };
  }, []);

  // The Indian calendar day can differ from the visitor's own date, so resolve it on the client.
  useEffect(() => {
    const sync = () => setDaysLeft(toDayIndex(ENGAGEMENT) - toDayIndex(getTodayInIst()));
    sync();
    const interval = window.setInterval(sync, 30_000);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <section
      id="save-the-date"
      className={`std-section${className ? ` ${className}` : ""}`}
      aria-labelledby="std-heading"
    >
      <div className="std-shell">
        <header className="std-header">
          <p className="std-eyebrow">Manav &amp; Sakshi</p>
          <h2 id="std-heading" className="std-title">
            Save the Date
          </h2>
          <span className="std-flourish" aria-hidden="true">
            <span className="std-flourish__line" />
            <span className="std-flourish__gem" />
            <span className="std-flourish__line" />
          </span>
        </header>

        <div
          ref={boardRef}
          className="std-board"
          role="img"
          aria-label={`Split-flap board reading 07 02 2027, ${weekdayOf(ENGAGEMENT)}`}
        >
          <TextFlippingBoard
            key={entered ? `board-entered-${flipRun}` : "board-idle"}
            rows={entered ? BOARD_ROWS : IDLE_ROWS}
            rowFontSizes={BOARD_ROW_FONT_SIZES}
            className="std-board__flaps border-0 shadow-none"
          />
        </div>

        <div className="std-countdown">
          <span className="std-countdown__ornament" aria-hidden="true">
            <span className="std-countdown__rule" />
            <span className="std-countdown__link" />
            <span className="std-countdown__rule" />
          </span>

          {daysLeft === null ? (
            <p className="std-countdown__line" aria-hidden="true">
              <span className="std-countdown__num">—</span>
              <span className="std-countdown__label">Days Until Our Engagement</span>
            </p>
          ) : daysLeft > 0 ? (
            <p className="std-countdown__line" role="status" aria-live="polite">
              <span className="std-countdown__num-wrap">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={daysLeft}
                    className="std-countdown__num"
                    initial={{ opacity: 0, y: reduced ? 0 : 14, filter: reduced ? "none" : "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: reduced ? 0 : -14, filter: reduced ? "none" : "blur(4px)" }}
                    transition={{ duration: reduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {daysLeft}
                  </motion.span>
                </AnimatePresence>
              </span>{" "}
              <span className="std-countdown__label">
                {daysLeft === 1 ? "Day" : "Days"} Until Our Engagement
              </span>
            </p>
          ) : daysLeft === 0 ? (
            <p className="std-countdown__day" role="status" aria-live="polite">
              Our day is here
            </p>
          ) : (
            <p className="std-countdown__day" role="status" aria-live="polite">
              Our forever has begun
            </p>
          )}

          <p className="std-countdown__date">{longDate}</p>
        </div>
      </div>
    </section>
  );
}

export default SaveTheDateSection;
