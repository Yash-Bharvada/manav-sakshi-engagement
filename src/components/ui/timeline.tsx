"use client";

import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface TimelineEntry {
  title: string;
  content: React.ReactNode;
}

interface TimelineProps {
  data: TimelineEntry[];
  eyebrow?: string;
  heading?: string;
  headingId?: string;
  subheading?: string;
  className?: string;
}

function TimelineMilestone({
  item,
  index,
  reduced,
}: {
  item: TimelineEntry;
  index: number;
  reduced: boolean;
}) {
  const rowRef = useRef<HTMLDivElement>(null);

  // Continuously track each row through the viewport so it reveals on approach
  // and smoothly fades back out as you scroll past it.
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ["start end", "end start"],
  });

  const cardOpacity = useTransform(
    scrollYProgress,
    [0.08, 0.3, 0.68, 0.92],
    [0, 1, 1, 0],
  );
  const cardY = useTransform(
    scrollYProgress,
    [0.08, 0.32, 0.68, 0.92],
    reduced ? [0, 0, 0, 0] : [28, 0, 0, -24],
  );
  const cardScale = useTransform(
    scrollYProgress,
    [0.08, 0.32, 0.68, 0.92],
    reduced ? [1, 1, 1, 1] : [0.97, 1, 1, 0.97],
  );

  const nodeOpacity = useTransform(
    scrollYProgress,
    [0.08, 0.3, 0.68, 0.92],
    [0.35, 1, 1, 0.35],
  );
  const dotScale = useTransform(
    scrollYProgress,
    [0.08, 0.3, 0.68, 0.92],
    reduced ? [1, 1, 1, 1] : [0.7, 1.05, 1, 0.72],
  );

  return (
    <div
      ref={rowRef}
      className={cn(
        "flex justify-start md:gap-8 lg:gap-10",
        index === 0 ? "pt-4 md:pt-8" : "pt-12 md:pt-24",
      )}
    >
      {/* Keep the sticky rail free of ancestor transforms so sticky stays active. */}
      <div className="sticky top-28 z-20 flex max-w-[14rem] flex-col self-start md:top-36 md:w-full md:flex-row md:items-center lg:max-w-[17rem]">
        <motion.div
          style={{ opacity: nodeOpacity }}
          className="absolute left-0 flex h-9 w-9 items-center justify-center rounded-full border border-[#e6c999]/75 bg-[#1b0408] shadow-[0_0_20px_rgba(230,201,153,0.28)] md:h-10 md:w-10"
        >
          <motion.span
            aria-hidden="true"
            style={{ scale: dotScale }}
            className="h-3 w-3 rounded-full border border-[#fff7ea]/80 bg-[#e6c999] shadow-[0_0_12px_rgba(230,201,153,0.75)] md:h-3.5 md:w-3.5"
          />
        </motion.div>

        <motion.h3
          style={{ opacity: nodeOpacity }}
          className="hidden text-3xl font-semibold tracking-[0.04em] tabular-nums text-[#f4e2c2] md:block md:pl-16 lg:pl-20 lg:text-4xl"
        >
          {item.title}
        </motion.h3>
      </div>

      <motion.div
        style={{
          opacity: cardOpacity,
          y: cardY,
          scale: cardScale,
        }}
        className="relative w-full pl-12 pr-0 sm:pl-14 md:pl-2"
      >
        <div className="w-full">
          <h3 className="mb-2.5 text-[22px] font-semibold leading-none tracking-[0.04em] tabular-nums text-[#f4e2c2] md:hidden">
            {item.title}
          </h3>
          <div className="w-full">{item.content}</div>
        </div>
      </motion.div>
    </div>
  );
}

export const Timeline = ({
  data,
  eyebrow,
  heading = "Ceremony",
  headingId,
  subheading,
  className,
}: TimelineProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  const reduced = Boolean(useReducedMotion());
  const headerInView = useInView(headerRef, {
    once: true,
    amount: 0.3,
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const updateHeight = () => {
      setHeight(element.getBoundingClientRect().height);
    };

    updateHeight();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateHeight);
      observer.observe(element);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, [data.length]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 78%", "end 62%"],
  });

  const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.08], [0, 1]);

  return (
    <div
      ref={containerRef}
      className={cn("w-full text-[#f7efe6]", className)}
      style={{ fontFamily: "var(--serif)" }}
    >
      <motion.div
        ref={headerRef}
        initial={{ opacity: 0, y: reduced ? 0 : 20 }}
        animate={headerInView ? { opacity: 1, y: 0 } : { opacity: 0, y: reduced ? 0 : 20 }}
        transition={{
          duration: reduced ? 0.15 : 0.6,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="mx-auto max-w-3xl px-2 pb-6 pt-1 text-center md:px-6 md:pb-10"
      >
        <div>
          <div
            aria-hidden="true"
            className="mx-auto mb-5 h-px w-32 bg-gradient-to-r from-transparent via-[#e6c999]/40 to-transparent"
          />
          {eyebrow ? <p className="ceremony-eyebrow">{eyebrow}</p> : null}
          <h2 id={headingId} className="ceremony-title">
            {heading}
          </h2>
          <span className="ceremony-flourish" aria-hidden="true">
            <span className="ceremony-flourish__line" />
            <span className="ceremony-flourish__gem" />
            <span className="ceremony-flourish__line" />
          </span>
          {subheading ? (
            <p className="mx-auto mt-4 max-w-md text-base italic leading-relaxed text-[#f7efe6]/78 md:text-lg">
              {subheading}
            </p>
          ) : null}
        </div>
      </motion.div>

      <div ref={ref} className="relative mx-auto max-w-3xl px-1 pb-6 md:px-2 md:pb-10">
        {data.map((item, index) => (
          <TimelineMilestone
            key={`${item.title}-${index}`}
            item={item}
            index={index}
            reduced={reduced}
          />
        ))}

        <div
          style={{ height: height + "px" }}
          aria-hidden="true"
          className="pointer-events-none absolute left-[21px] top-0 w-[2px] overflow-hidden bg-[#e6c999]/20 [mask-image:linear-gradient(to_bottom,transparent_0%,black_6%,black_94%,transparent_100%)] md:left-[27px]"
        >
          <motion.div
            style={{
              height: heightTransform,
              opacity: opacityTransform,
            }}
            className="absolute inset-x-0 top-0 w-[2px] rounded-full bg-gradient-to-t from-[#fff3dc] via-[#e6c999] to-transparent from-[0%] via-[15%] shadow-[0_0_12px_rgba(230,201,153,0.55)]"
          />
        </div>
      </div>
    </div>
  );
};
