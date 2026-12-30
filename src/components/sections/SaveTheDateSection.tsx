"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { Variants } from "framer-motion";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import "./save-the-date.css";

type IstDate = { year: number; month: number; day: number };
type MonthView = { year: number; month: number };
type DateTheme = "engagement" | "fireworks" | "kites" | "regular";
type EffectMode = Exclude<DateTheme, "regular">;
type Rgb = [number, number, number];

const TIME_ZONE = "Asia/Kolkata";
const ENGAGEMENT: IstDate = { year: 2027, month: 2, day: 7 };
const TARGET_VIEW: MonthView = { year: ENGAGEMENT.year, month: ENGAGEMENT.month };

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
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const MS_PER_DAY = 86_400_000;
const AUTO_TRAVEL_DELAY_MS = 600;
const AUTO_TRAVEL_STEP_MS = 520;

const GOLD: Rgb = [230, 201, 153];
const IVORY: Rgb = [247, 239, 230];
const WARM: Rgb = [255, 240, 214];
const ROSE: Rgb = [233, 128, 134];
const CORAL: Rgb = [255, 172, 140];
const AMBER: Rgb = [232, 164, 96];

const RING_PALETTE: Rgb[] = [GOLD, WARM, IVORY, AMBER];
const NEW_YEAR_PALETTES: Rgb[][] = [
  [GOLD, WARM, IVORY],
  [ROSE, CORAL, WARM],
  [AMBER, GOLD, IVORY],
  [IVORY, GOLD, AMBER],
];

function toDayIndex({ year, month, day }: IstDate): number {
  return Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY);
}

function toMonthIndex({ year, month }: MonthView): number {
  return year * 12 + (month - 1);
}

function fromMonthIndex(index: number): MonthView {
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

function addMonths(view: MonthView, delta: number): MonthView {
  return fromMonthIndex(toMonthIndex(view) + delta);
}

function sameDate(a: IstDate, b: IstDate): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

function formatLongDate(date: IstDate): string {
  const weekday = DAY_NAMES[new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay()];
  return `${weekday}, ${date.day} ${MONTHS[date.month - 1]} ${date.year}`;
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

function getDateTheme(date: IstDate): DateTheme {
  if (date.year === ENGAGEMENT.year && date.month === ENGAGEMENT.month && date.day === ENGAGEMENT.day) {
    return "engagement";
  }
  if (date.month === 12 && date.day === 31) return "fireworks";
  if (date.month === 1 && date.day === 14) return "kites";
  return "regular";
}

function getDateDetails(date: IstDate, today: IstDate | null) {
  const theme = getDateTheme(date);
  const longDate = formatLongDate(date);

  if (theme === "engagement") {
    return { kicker: "Our Engagement", date: longDate, note: "The day our forever begins.", replay: true };
  }
  if (theme === "fireworks") {
    return { kicker: "New Year's Eve", date: longDate, note: "Fireworks for the year ahead.", replay: false };
  }
  if (theme === "kites") {
    return { kicker: "Makar Sankranti", date: longDate, note: "Kites rising in the winter sky.", replay: false };
  }

  if (today) {
    const difference = toDayIndex(date) - toDayIndex(today);
    if (difference === 0) {
      return { kicker: "Today", date: longDate, note: "A day to hold close.", replay: false };
    }
    if (difference > 0) {
      return {
        kicker: `In ${difference} ${difference === 1 ? "day" : "days"}`,
        date: longDate,
        note: "Another page on the way to our celebration.",
        replay: false,
      };
    }
    const daysAgo = Math.abs(difference);
    return {
      kicker: `${daysAgo} ${daysAgo === 1 ? "day" : "days"} ago`,
      date: longDate,
      note: "A moment we keep close to our hearts.",
      replay: false,
    };
  }

  return { kicker: "Selected Date", date: longDate, note: "", replay: false };
}

function rgba(color: Rgb, alpha: number): string {
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
}

function pick<T>(values: T[]): T {
  return values[Math.floor(Math.random() * values.length)];
}

/* ---------- Canvas particle engine ---------- */

type FireSpark = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  gravity: number;
  drag: number;
  color: Rgb;
};

type RisingSpark = {
  x: number;
  baseX: number;
  y: number;
  vy: number;
  sway: number;
  swaySpeed: number;
  phase: number;
  size: number;
  color: Rgb;
};

type GlitterMote = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  twinkle: number;
  color: Rgb;
};

type NightStar = {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
};

type BurstFlash = {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  radius: number;
  color: Rgb;
};

function drawFireSparks(ctx: CanvasRenderingContext2D, sparks: FireSpark[], dt: number) {
  ctx.lineCap = "round";
  for (let index = sparks.length - 1; index >= 0; index -= 1) {
    const spark = sparks[index];
    spark.life += dt;
    if (spark.life >= spark.maxLife) {
      sparks.splice(index, 1);
      continue;
    }
    spark.px = spark.x;
    spark.py = spark.y;
    const drag = Math.pow(spark.drag, dt * 60);
    spark.vx *= drag;
    spark.vy = spark.vy * drag + spark.gravity * dt;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;

    const remaining = 1 - spark.life / spark.maxLife;
    const alpha = remaining * remaining;
    ctx.fillStyle = rgba(spark.color, alpha * 0.14);
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.size * 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(spark.color, alpha * 0.78);
    ctx.lineWidth = spark.size;
    ctx.beginPath();
    ctx.moveTo(spark.px, spark.py);
    ctx.lineTo(spark.x, spark.y);
    ctx.stroke();
    ctx.fillStyle = rgba(spark.color, alpha);
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

type EffectsCanvasProps = {
  mode: "engagement" | "fireworks" | null;
  replayToken: number;
  active: boolean;
  reduced: boolean;
};

function EffectsCanvas({ mode, replayToken, active, reduced }: EffectsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mode || !active || reduced) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 1;
    let height = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    let disposed = false;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    let draw: (dt: number) => void;

    if (mode === "engagement") {
      const glitter: GlitterMote[] = Array.from({ length: 64 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 8,
        vy: -4 + Math.random() * 12,
        size: 0.7 + Math.random() * 1.9,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.8 + Math.random() * 2.4,
        color: pick(RING_PALETTE),
      }));

      const makeRising = (previous: RisingSpark | null, initial: boolean): RisingSpark => {
        const spark = previous ?? ({} as RisingSpark);
        spark.baseX = Math.random() * width;
        spark.x = spark.baseX;
        spark.y = initial ? Math.random() * height : height + 8 + Math.random() * 22;
        spark.vy = 16 + Math.random() * 26;
        spark.sway = 6 + Math.random() * 16;
        spark.swaySpeed = 0.8 + Math.random() * 1.2;
        spark.phase = Math.random() * Math.PI * 2;
        spark.size = 1 + Math.random() * 1.8;
        spark.color = pick(RING_PALETTE);
        return spark;
      };

      const rising: RisingSpark[] = Array.from({ length: 18 }, () => makeRising(null, true));
      const sparks: FireSpark[] = [];

      const spawnSoftBurst = () => {
        const cx = width * (0.2 + Math.random() * 0.6);
        const cy = height * (0.22 + Math.random() * 0.26);
        const base = pick([GOLD, WARM, ROSE, AMBER]);
        const count = 16 + Math.floor(Math.random() * 12);
        for (let index = 0; index < count; index += 1) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 20 + Math.random() * 54;
          sparks.push({
            x: cx,
            y: cy,
            px: cx,
            py: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 4,
            life: 0,
            maxLife: 0.85 + Math.random() * 0.95,
            size: 0.8 + Math.random() * 1.3,
            gravity: 22,
            drag: 0.986,
            color: Math.random() < 0.3 ? IVORY : base,
          });
        }
      };

      spawnSoftBurst();
      spawnSoftBurst();
      let burstTimer = 0.7 + Math.random() * 0.4;

      draw = (dt) => {
        context.clearRect(0, 0, width, height);
        context.globalCompositeOperation = "lighter";

        const bloom = context.createRadialGradient(
          width / 2,
          height * 0.42,
          0,
          width / 2,
          height * 0.42,
          Math.max(width, height) * 0.62,
        );
        bloom.addColorStop(0, `rgba(255, 216, 156, ${0.06 + 0.022 * Math.sin(elapsed * 1.4)})`);
        bloom.addColorStop(1, "rgba(255, 216, 156, 0)");
        context.fillStyle = bloom;
        context.fillRect(0, 0, width, height);

        for (const mote of glitter) {
          mote.x += mote.vx * dt;
          mote.y += mote.vy * dt;
          if (mote.x < -6) mote.x = width + 6;
          else if (mote.x > width + 6) mote.x = -6;
          if (mote.y < -6) mote.y = height + 6;
          else if (mote.y > height + 6) mote.y = -6;

          const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * mote.twinkle + mote.phase));
          context.fillStyle = rgba(mote.color, 0.14 + 0.55 * twinkle);
          context.beginPath();
          context.arc(mote.x, mote.y, mote.size, 0, Math.PI * 2);
          context.fill();

          if (mote.size > 1.65) {
            const arm = mote.size * 3;
            context.strokeStyle = rgba(mote.color, 0.42 * twinkle);
            context.lineWidth = 0.6;
            context.beginPath();
            context.moveTo(mote.x - arm, mote.y);
            context.lineTo(mote.x + arm, mote.y);
            context.moveTo(mote.x, mote.y - arm);
            context.lineTo(mote.x, mote.y + arm);
            context.stroke();
          }
        }

        for (const spark of rising) {
          spark.y -= spark.vy * dt;
          spark.x = spark.baseX + Math.sin(spark.phase + elapsed * spark.swaySpeed) * spark.sway;
          if (spark.y < -10) makeRising(spark, false);

          const topFade = Math.max(0, Math.min(1, spark.y / (height * 0.18)));
          const bottomFade = Math.max(0, Math.min(1, (height - spark.y) / 28));
          const alpha = topFade * bottomFade;
          if (alpha <= 0.01) continue;

          const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 2.2 + spark.phase);
          context.fillStyle = rgba(spark.color, 0.13 * alpha * twinkle);
          context.beginPath();
          context.arc(spark.x, spark.y, spark.size * 3.2, 0, Math.PI * 2);
          context.fill();
          context.fillStyle = rgba(spark.color, 0.88 * alpha * twinkle);
          context.beginPath();
          context.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
          context.fill();
        }

        burstTimer -= dt;
        if (burstTimer <= 0) {
          spawnSoftBurst();
          burstTimer = 0.8 + Math.random() * 0.9;
        }
        drawFireSparks(context, sparks, dt);
      };
    } else {
      const stars: NightStar[] = Array.from({ length: 26 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 0.5 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.6,
      }));
      const sparks: FireSpark[] = [];
      const flashes: BurstFlash[] = [];

      const spawnFirework = () => {
        const cx = width * (0.18 + Math.random() * 0.64);
        const cy = height * (0.14 + Math.random() * 0.38);
        const palette = pick(NEW_YEAR_PALETTES);
        const count = 40 + Math.floor(Math.random() * 22);
        const willow = Math.random() < 0.3;
        const speedBase = willow ? 56 : 72;
        const speedSpread = willow ? 60 : 104;

        for (let index = 0; index < count; index += 1) {
          const angle = Math.random() * Math.PI * 2;
          const speed = speedBase + Math.random() * speedSpread;
          sparks.push({
            x: cx,
            y: cy,
            px: cx,
            py: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: (willow ? 1.7 : 1.15) + Math.random() * 0.85,
            size: (willow ? 1 : 1.2) + Math.random() * 1.2,
            gravity: willow ? 24 : 30,
            drag: willow ? 0.978 : 0.973,
            color: pick(palette),
          });
        }
        flashes.push({
          x: cx,
          y: cy,
          life: 0,
          maxLife: 0.32,
          radius: 58 + Math.random() * 42,
          color: palette[0],
        });
      };

      spawnFirework();
      let burstTimer = 0.38 + Math.random() * 0.24;

      draw = (dt) => {
        context.clearRect(0, 0, width, height);
        context.globalCompositeOperation = "lighter";

        for (const star of stars) {
          const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * star.speed + star.phase));
          context.fillStyle = rgba(IVORY, 0.36 * twinkle);
          context.beginPath();
          context.arc(star.x, star.y, star.size, 0, Math.PI * 2);
          context.fill();
        }

        for (let index = flashes.length - 1; index >= 0; index -= 1) {
          const flash = flashes[index];
          flash.life += dt;
          if (flash.life >= flash.maxLife) {
            flashes.splice(index, 1);
            continue;
          }
          const strength = 1 - flash.life / flash.maxLife;
          const glow = context.createRadialGradient(
            flash.x,
            flash.y,
            0,
            flash.x,
            flash.y,
            flash.radius,
          );
          glow.addColorStop(0, rgba(flash.color, 0.5 * strength));
          glow.addColorStop(0.35, rgba(flash.color, 0.16 * strength));
          glow.addColorStop(1, rgba(flash.color, 0));
          context.fillStyle = glow;
          context.beginPath();
          context.arc(flash.x, flash.y, flash.radius, 0, Math.PI * 2);
          context.fill();
        }

        burstTimer -= dt;
        if (burstTimer <= 0) {
          spawnFirework();
          burstTimer = 0.42 + Math.random() * 0.34;
        }
        drawFireSparks(context, sparks, dt);
      };
    }

    const frame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
      lastTime = now;
      elapsed += dt;
      draw(dt);
      rafId = requestAnimationFrame(frame);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    rafId = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.restore();
    };
  }, [mode, replayToken, active, reduced]);

  return <canvas ref={canvasRef} className="std-canvas" aria-hidden="true" />;
}

/* ---------- Engagement rings ---------- */

function InterlockedRings({ uid }: { uid: string }) {
  const goldId = `${uid}-gold`;
  const gemId = `${uid}-gem`;
  const glowId = `${uid}-glow`;
  const maskId = `${uid}-ring-mask`;
  const clipId = `${uid}-ring-clip`;

  return (
    <svg className="std-rings__svg" viewBox="0 0 320 200" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={goldId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF5E4" />
          <stop offset="32%" stopColor="#F0D8AE" />
          <stop offset="62%" stopColor="#E6C999" />
          <stop offset="100%" stopColor="#9E7440" />
        </linearGradient>
        <linearGradient id={gemId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#F7EFE6" />
          <stop offset="100%" stopColor="#E6C999" />
        </linearGradient>
        <filter id={glowId} x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="4.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="200">
          <rect width="320" height="200" fill="#ffffff" />
          <circle cx="160" cy="49" r="11" fill="#000000" />
        </mask>
        <clipPath id={clipId}>
          <circle cx="160" cy="151" r="11" />
        </clipPath>
      </defs>

      <g filter={`url(#${glowId})`} opacity="0.34" fill="none" stroke="#E6C999" strokeWidth="9">
        <circle cx="118" cy="100" r="66" />
        <circle cx="202" cy="100" r="66" />
      </g>

      <g fill="none" stroke={`url(#${goldId})`} strokeWidth="4.8" strokeLinecap="round">
        <circle cx="118" cy="100" r="66" />
        <circle cx="202" cy="100" r="66" mask={`url(#${maskId})`} />
        <circle cx="202" cy="100" r="66" clipPath={`url(#${clipId})`} />
      </g>

      <g filter={`url(#${glowId})`}>
        <path
          d="M118 17 L127.5 27.5 L118 38 L108.5 27.5 Z"
          fill={`url(#${gemId})`}
          stroke="#B8905B"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d="M108.5 27.5 H127.5 M118 17 L114 27.5 L118 38 M118 17 L122 27.5 L118 38"
          fill="none"
          stroke="#FFF9F0"
          strokeWidth="0.8"
          opacity="0.9"
        />
      </g>
    </svg>
  );
}

/* ---------- Kites ---------- */

type KiteConfig = {
  left: string;
  top: string;
  width: number;
  rotate: number;
  duration: number;
  delay: number;
  colors: [string, string, string];
};

const KITES: KiteConfig[] = [
  { left: "4%", top: "26%", width: 46, rotate: -12, duration: 9.5, delay: 0, colors: ["#F2A65A", "#D86C86", "#E6C999"] },
  { left: "68%", top: "21%", width: 38, rotate: 14, duration: 11, delay: 0.8, colors: ["#58B7A9", "#F7EFE6", "#D86C86"] },
  { left: "36%", top: "32%", width: 52, rotate: -5, duration: 10, delay: 0.4, colors: ["#D86C86", "#E6C999", "#58B7A9"] },
  { left: "74%", top: "48%", width: 40, rotate: 18, duration: 12, delay: 1.2, colors: ["#F2A65A", "#F7EFE6", "#58B7A9"] },
  { left: "7%", top: "55%", width: 34, rotate: -18, duration: 8.5, delay: 1.6, colors: ["#58B7A9", "#F2A65A", "#E6C999"] },
];

function KiteShape({ colors }: { colors: [string, string, string] }) {
  const [left, right, tail] = colors;
  return (
    <svg viewBox="0 0 64 104" className="std-kite__svg" aria-hidden="true" focusable="false">
      <path d="M32 4 L58 32 L32 58 L6 32 Z" fill={left} />
      <path d="M32 4 L58 32 L32 58 Z" fill={right} opacity="0.92" />
      <path d="M32 4 V58 M6 32 H58" fill="none" stroke="#FFF3DF" strokeWidth="1" opacity="0.7" />
      <path
        d="M32 58 C 25 67, 40 74, 32 83 C 27 89, 37 94, 33 102"
        fill="none"
        stroke={tail}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M32 68 L37 71 L32 74 L27 71 Z" fill={tail} />
      <path d="M33 86 L37 88.5 L33 91 L29 88.5 Z" fill={tail} opacity="0.85" />
    </svg>
  );
}

function KitesLayer({ active, reduced }: { active: boolean; reduced: boolean }) {
  return (
    <div className="std-kites" aria-hidden="true">
      <AnimatePresence>
        {active && (
          <motion.div
            key="kites"
            className="std-kites__scene"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.4 }}
          >
            {KITES.map((kite, index) => (
              <motion.div
                key={index}
                className="std-kite"
                style={{ left: kite.left, top: kite.top, width: kite.width }}
                initial={{ rotate: kite.rotate, x: 0, y: 0 }}
                animate={
                  reduced
                    ? undefined
                    : {
                        x: [0, 10, -8, 7, 0],
                        y: [0, -14, 5, -8, 0],
                        rotate: [kite.rotate, kite.rotate + 9, kite.rotate - 6, kite.rotate + 6, kite.rotate],
                      }
                }
                transition={{
                  duration: kite.duration,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: kite.delay,
                }}
              >
                <KiteShape colors={kite.colors} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Icons ---------- */

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d={direction === "left" ? "M14.5 5.5 8 12l6.5 6.5" : "M9.5 5.5 16 12l-6.5 6.5"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ReplayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M20 12a8 8 0 1 1-2.35-5.65" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M20 4.5V9h-4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- Section ---------- */

const gridVariants: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction >= 0 ? 26 : -26 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction >= 0 ? -26 : 26 }),
};

export function SaveTheDateSection({ className }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const shouldReduceMotion = useReducedMotion();
  const reduced = Boolean(shouldReduceMotion);

  const [today, setToday] = useState<IstDate | null>(null);
  const [selected, setSelected] = useState<IstDate | null>(null);
  const [view, setView] = useState<MonthView>(TARGET_VIEW);
  const [direction, setDirection] = useState(1);
  const [replayToken, setReplayToken] = useState(0);
  const [inView, setInView] = useState(false);
  const [entered, setEntered] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const autoTravelStartedRef = useRef(false);
  const travelCancelRef = useRef<(() => void) | null>(null);

  const cancelAutoTravel = useCallback(() => {
    autoTravelStartedRef.current = true;
    travelCancelRef.current?.();
    travelCancelRef.current = null;
  }, []);

  // The Indian calendar day can differ from the visitor's own date, so resolve it on the client.
  useEffect(() => {
    const current = getTodayInIst();
    setToday(current);
    setSelected(current);
    setView({ year: current.year, month: current.month });
    setDirection(1);
  }, []);

  // Keep the day current while the invitation stays open, including across midnight in India.
  useEffect(() => {
    const sync = () => {
      const current = getTodayInIst();
      setToday((previous) => (previous && sameDate(previous, current) ? previous : current));
    };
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

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
          if (entry.isIntersecting) setEntered(true);
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // When the calendar first enters the viewport, travel month by month to February 2027.
  useEffect(() => {
    if (!today || !entered || autoTravelStartedRef.current) return;
    autoTravelStartedRef.current = true;

    const fromIndex = toMonthIndex({ year: today.year, month: today.month });
    const targetIndex = toMonthIndex(TARGET_VIEW);
    if (fromIndex >= targetIndex) return;

    if (reduced) {
      setDirection(1);
      setView(TARGET_VIEW);
      setSelected(null);
      return;
    }

    const jumpFirst = targetIndex - fromIndex > 4;
    const baseIndex = jumpFirst ? targetIndex - 3 : fromIndex;
    if (jumpFirst) {
      setDirection(1);
      setView(fromMonthIndex(baseIndex));
    }

    const steps: number[] = [];
    for (let index = baseIndex + 1; index <= targetIndex; index += 1) steps.push(index);

    let timer = 0;
    let interval = 0;
    let cancelled = false;
    let stepIndex = 0;

    const cancel = () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearInterval(interval);
    };

    travelCancelRef.current = cancel;
    timer = window.setTimeout(() => {
      if (cancelled) return;
      interval = window.setInterval(() => {
        if (cancelled) return;
        const next = steps[stepIndex];
        stepIndex += 1;
        if (next !== undefined) {
          setDirection(1);
          setView(fromMonthIndex(next));
        }
        if (stepIndex >= steps.length) {
          window.clearInterval(interval);
          if (travelCancelRef.current === cancel) travelCancelRef.current = null;
          setSelected(null);
        }
      }, AUTO_TRAVEL_STEP_MS);
    }, AUTO_TRAVEL_DELAY_MS);
  }, [today, entered, reduced]);

  useEffect(
    () => () => {
      travelCancelRef.current?.();
      travelCancelRef.current = null;
    },
    [],
  );

  const selectDate = useCallback(
    (date: IstDate) => {
      cancelAutoTravel();
      setSelected(date);
    },
    [cancelAutoTravel],
  );

  const goToMonth = (delta: number) => {
    cancelAutoTravel();
    setDirection(delta);
    setView((previous) => addMonths(previous, delta));
  };

  const goToToday = () => {
    if (!today) return;
    cancelAutoTravel();
    const fromIndex = toMonthIndex(view);
    const targetIndex = toMonthIndex({ year: today.year, month: today.month });
    setDirection(targetIndex >= fromIndex ? 1 : -1);
    setView({ year: today.year, month: today.month });
    setSelected(today);
  };

  const handleReplay = () => {
    cancelAutoTravel();
    if (selected && (view.year !== selected.year || view.month !== selected.month)) {
      const fromIndex = toMonthIndex(view);
      const targetIndex = toMonthIndex({ year: selected.year, month: selected.month });
      setDirection(targetIndex >= fromIndex ? 1 : -1);
      setView({ year: selected.year, month: selected.month });
    }
    setReplayToken((token) => token + 1);
  };

  const cells = useMemo<ReactNode[] | null>(() => {
    if (!today) return null;

    const totalDays = new Date(Date.UTC(view.year, view.month, 0)).getUTCDate();
    const leading = new Date(Date.UTC(view.year, view.month - 1, 1)).getUTCDay();
    const todayIndex = toDayIndex(today);
    const nodes: ReactNode[] = [];

    for (let index = 0; index < leading; index += 1) {
      nodes.push(<span key={`lead-${index}`} className="std-day std-day--blank" aria-hidden="true" />);
    }

    let pastOrder = 0;
    for (let day = 1; day <= totalDays; day += 1) {
      const date: IstDate = { year: view.year, month: view.month, day };
      const dayIndex = toDayIndex(date);
      const isPast = dayIndex < todayIndex;
      const isToday = dayIndex === todayIndex;
      const isSelected = selected !== null && sameDate(selected, date);
      const theme = getDateTheme(date);
      const isEngagementDate = theme === "engagement";
      const isSpecial = theme !== "regular";
      const order = isPast ? pastOrder : 0;
      if (isPast) pastOrder += 1;

      const weekday = DAY_NAMES[new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay()];
      let label = `${weekday}, ${date.day} ${MONTHS[date.month - 1]} ${date.year}`;
      if (isEngagementDate) label += ", our engagement";
      if (isToday) label += ", today";

      nodes.push(
        <button
          key={`day-${day}`}
          type="button"
          className="std-day"
          data-past={isPast ? "true" : undefined}
          data-today={isToday ? "true" : undefined}
          data-selected={isSelected ? "true" : undefined}
          data-engagement={isEngagementDate ? "true" : undefined}
          data-special={isSpecial ? "true" : undefined}
          data-target={isEngagementDate && !isSelected ? "true" : undefined}
          aria-label={label}
          aria-pressed={isSelected}
          aria-current={isToday ? "date" : undefined}
          onClick={() => selectDate(date)}
        >
          <span className="std-day__disc">{day}</span>
          {isToday && <span className="std-day__dot" aria-hidden="true" />}
          {isSpecial && !isToday && !isSelected && <span className="std-day__gem" aria-hidden="true" />}
          {isPast && (
            <svg className="std-day__strike" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
              <motion.path
                d="M8.5 31.5 C 14.5 27.5, 19.5 23.5, 24 18.5 S 29.5 13.5, 32 9.5"
                initial={{ pathLength: reduced ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduced ? 0 : 0.34, delay: reduced ? 0 : 0.08 + order * 0.045, ease: "easeOut" }}
              />
              <motion.path
                className="std-day__strike-echo"
                d="M9.5 29.5 C 15 26, 20.5 21.5, 30.5 11.5"
                initial={{ pathLength: reduced ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : 0.14 + order * 0.045, ease: "easeOut" }}
              />
            </svg>
          )}
        </button>,
      );
    }

    const trailing = (7 - ((leading + totalDays) % 7)) % 7;
    for (let index = 0; index < trailing; index += 1) {
      nodes.push(<span key={`trail-${index}`} className="std-day std-day--blank" aria-hidden="true" />);
    }
    const remainder = Math.ceil((leading + totalDays) / 7) * 7 - (leading + totalDays + trailing);
    for (let index = 0; index < remainder; index += 1) {
      nodes.push(<span key={`pad-${index}`} className="std-day std-day--blank" aria-hidden="true" />);
    }
    return nodes;
  }, [today, selected, view, reduced, selectDate]);

  const calendarRows = useMemo(() => {
    const totalDays = new Date(Date.UTC(view.year, view.month, 0)).getUTCDate();
    const leading = new Date(Date.UTC(view.year, view.month - 1, 1)).getUTCDay();
    return Math.ceil((leading + totalDays) / 7);
  }, [view]);

  const layoutRows = today ? calendarRows : 6;
  const cardStyle = {
    "--std-rows": layoutRows,
    "--std-grid-h": `calc(var(--std-cell-h) * ${layoutRows} + var(--std-row-gap) * ${layoutRows - 1})`,
    "--std-ring-top": `calc(var(--std-grid-top) + (var(--std-cell-h) * ${layoutRows} + var(--std-row-gap) * ${layoutRows - 1}) / 2)`,
  } as CSSProperties;

  const selectedTheme: DateTheme = selected ? getDateTheme(selected) : "regular";
  const viewHoldsSelected = selected !== null && view.year === selected.year && view.month === selected.month;
  const effectMode: EffectMode | null = viewHoldsSelected && selectedTheme !== "regular" ? selectedTheme : null;
  const canvasMode: "engagement" | "fireworks" | null =
    effectMode === "engagement" || effectMode === "fireworks" ? effectMode : null;
  const details = selected ? getDateDetails(selected, today) : null;
  const daysLeft = today ? toDayIndex(ENGAGEMENT) - toDayIndex(today) : null;
  const monthLabel = `${MONTHS[view.month - 1]} ${view.year}`;

  return (
    <section
      id="save-the-date"
      ref={sectionRef}
      className={`std-section${className ? ` ${className}` : ""}`}
      aria-labelledby={`${uid}-heading`}
    >
      <div className="std-shell">
        <header className="std-header">
          <p className="std-eyebrow">Manav &amp; Sakshi</p>
          <h2 id={`${uid}-heading`} className="std-title">
            Save the Date
          </h2>
          <span className="std-flourish" aria-hidden="true">
            <span className="std-flourish__line" />
            <span className="std-flourish__gem" />
            <span className="std-flourish__line" />
          </span>
        </header>

        <div className="std-card" data-effect={effectMode ?? "none"} style={cardStyle}>
          <div className="std-fx" aria-hidden="true">
            <div className="std-atmosphere std-atmosphere--engagement" />
            <div className="std-atmosphere std-atmosphere--fireworks" />
            <div className="std-atmosphere std-atmosphere--kites" />

            <div className="std-rings-position">
              <AnimatePresence>
                {effectMode === "engagement" && (
                  <motion.div
                    key={`rings-${replayToken}`}
                    className="std-rings"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.72, rotate: -7 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: reduced ? 0 : 0.32, ease: [0.4, 0, 1, 1] } }}
                    transition={{ duration: reduced ? 0.2 : 0.95, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <motion.div
                      className="std-rings__inner"
                      animate={reduced ? undefined : { rotate: [-3.5, 3.5, -3.5], y: [0, -5, 0] }}
                      transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <InterlockedRings uid={uid} />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <EffectsCanvas mode={canvasMode} replayToken={replayToken} active={inView} reduced={reduced} />

            <KitesLayer active={effectMode === "kites"} reduced={reduced} />
          </div>

          <div className="std-card__content">
            <div className="std-nav">
              <button type="button" className="std-nav-btn" onClick={() => goToMonth(-1)} aria-label="Previous month">
                <Chevron direction="left" />
              </button>
              <h3 id={`${uid}-month`} className="std-month">
                <motion.span
                  key={monthLabel}
                  className="std-month__label"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  {MONTHS[view.month - 1]} <span className="std-month__year">{view.year}</span>
                </motion.span>
              </h3>
              <button type="button" className="std-nav-btn" onClick={() => goToMonth(1)} aria-label="Next month">
                <Chevron direction="right" />
              </button>
            </div>

            <div className="std-today-row">
              <button
                type="button"
                className="std-today-btn"
                onClick={goToToday}
                aria-label={today ? `Go to today, ${formatLongDate(today)}` : "Go to today"}
              >
                <span className="std-today-btn__dot" aria-hidden="true" />
                Today
              </button>
            </div>

            <div className="std-weekdays" aria-hidden="true">
              {WEEKDAYS.map((weekday) => (
                <span key={weekday} className="std-weekday">
                  {weekday}
                </span>
              ))}
            </div>

            <div className="std-grid-viewport" role="group" aria-labelledby={`${uid}-month`}>
              <AnimatePresence initial={false} custom={direction}>
                {cells ? (
                  <motion.div
                    key={`${view.year}-${view.month}`}
                    className="std-grid"
                    custom={direction}
                    variants={gridVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: reduced ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {cells}
                  </motion.div>
                ) : (
                  <div key="calendar-skeleton" className="std-grid std-grid--skeleton" aria-hidden="true">
                    {Array.from({ length: 42 }, (_, index) => (
                      <span key={index} className="std-day std-day--blank">
                        <span className="std-day__bone" />
                      </span>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>

            <div className="std-details" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                {details && selected ? (
                  <motion.div
                    key={`${selected.year}-${selected.month}-${selected.day}`}
                    className="std-details__panel"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: reduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="std-details__top">
                      <span className="std-details__kicker">{details.kicker}</span>
                      {details.replay && (
                        <button
                          type="button"
                          className="std-replay"
                          onClick={handleReplay}
                          aria-label="Replay the engagement celebration"
                        >
                          <ReplayIcon />
                          <span>Replay</span>
                        </button>
                      )}
                    </div>
                    <p className="std-details__date">{details.date}</p>
                    {details.note && <p className="std-details__note">{details.note}</p>}
                  </motion.div>
                ) : (
                  <motion.div
                    key="details-empty"
                    className="std-details__panel std-details__panel--empty"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: reduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="std-details__top">
                      <span className="std-details__kicker">Our Calendar</span>
                    </div>
                    <p className="std-details__date">A golden day is waiting</p>
                    <p className="std-details__note">Tap a date to look closer.</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <span className="std-card__frame" aria-hidden="true" />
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
              <span className="std-countdown__label">Days Until Our Engagement</span>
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

          <p className="std-countdown__date">07 · 02 · 2027</p>
        </div>
      </div>
    </section>
  );
}

export default SaveTheDateSection;
