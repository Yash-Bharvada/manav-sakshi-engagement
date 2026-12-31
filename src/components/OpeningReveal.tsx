"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cueProgress, invitation } from "@/config/invitation";

type Phase = "loading" | "gate" | "waiting" | "intro" | "handoff" | "loop" | "complete" | "fallback";
const { cues, media } = invitation;

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      {muted ? <path d="m17 9 5 6m0-6-5 6" /> : <><path d="M16 9a4 4 0 0 1 0 6" /><path d="M19 6a8 8 0 0 1 0 12" /></>}
    </svg>
  );
}

/** Wait for a decoded frame to be submitted for painting, not merely metadata. */
function afterPaint(video: HTMLVideoElement, callback: () => void) {
  if (typeof video.requestVideoFrameCallback === "function") {
    const handle = video.requestVideoFrameCallback(() => {
      requestAnimationFrame(callback);
    });
    return () => video.cancelVideoFrameCallback(handle);
  }
  let second = 0;
  const first = requestAnimationFrame(() => {
    second = requestAnimationFrame(callback);
  });
  return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
}

export default function OpeningReveal() {
  const [phase, setPhase] = useState<Phase>("loading");
  const phaseRef = useRef<Phase>("loading");
  const [unlocked, setUnlocked] = useState(false);
  const unlockedRef = useRef(false);
  const reducedRef = useRef(false);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const intro = useRef<HTMLVideoElement>(null);
  const loop = useRef<HTMLVideoElement>(null);
  const bgMusic = useRef<HTMLAudioElement>(null);
  const introMutedRef = useRef(false);
  const bgmActiveRef = useRef(false);
  const bgmFadeFrame = useRef(0);
  const secondaryPreloadedRef = useRef(false);
  const cueElsRef = useRef<Record<string, HTMLElement | null>>({});
  const lastCueValuesRef = useRef<Record<string, string>>({});
  const hero = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const mediaLayer = useRef<HTMLDivElement>(null);
  const captionLayer = useRef<HTMLDivElement>(null);
  const revealRoot = useRef<HTMLDivElement>(null);
  const cueRoot = useRef<HTMLButtonElement>(null);
  const fadeLayer = useRef<HTMLDivElement>(null);
  const readingShade = useRef<HTMLDivElement>(null);
  const paintCleanup = useRef<(() => void) | null>(null);
  const watchdog = useRef<number | undefined>(undefined);
  const frame = useRef(0);

  const changePhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const unlock = useCallback(() => {
    if (!unlockedRef.current) {
      unlockedRef.current = true;
      setUnlocked(true);
    }
  }, []);

  /** Every reveal is evaluated against the actual media clock with cached DOM refs. */
  const draw = useCallback((time: number) => {
    const root = revealRoot.current;
    if (!root) return;
    const els = cueElsRef.current;
    const last = lastCueValuesRef.current;
    const getEl = (key: string) => {
      if (!(key in els)) {
        els[key] = root.querySelector<HTMLElement>('[data-cue="' + key + '"]');
      }
      return els[key];
    };
    const setOpacity = (key: string, el: HTMLElement | null | undefined, value: string) => {
      const k = key + ":o";
      if (el && last[k] !== value) {
        last[k] = value;
        el.style.opacity = value;
      }
    };
    const show = (key: string, at: number, duration: number = cues.fadeDuration) => {
      const progress = cueProgress(time, at, duration);
      const el = getEl(key);
      setOpacity(key, el, String(progress));
      return { progress, el };
    };
    show("lead", cues.leadIn);
    const revealName = (key: string, at: number) => {
      const { progress, el } = show(key, at, cues.handwritingDuration);
      if (!el) return;
      if (reducedRef.current) {
        const k = key + ":c";
        if (last[k] !== "none") {
          last[k] = "none";
          el.style.clipPath = "none";
        }
      } else {
        setOpacity(key, el, progress > 0 ? "1" : "0");
        const clip = "inset(-35% " + (100 - 125 * progress) + "% -35% -25%)";
        const k = key + ":c";
        if (last[k] !== clip) {
          last[k] = clip;
          el.style.clipPath = clip;
        }
      }
    };
    revealName("groom", cues.groom);
    const connector = show("connector", cues.connector, cues.connectorDuration);
    if (connector.el) {
      const tf = reducedRef.current ? "none" : "scale(" + (0.82 + 0.18 * connector.progress) + ")";
      if (last["connector:t"] !== tf) {
        last["connector:t"] = tf;
        connector.el.style.transform = tf;
      }
    }
    revealName("bride", cues.bride);
    show("invitation", cues.invitation);
    setOpacity("scroll", cueRoot.current, String(cueProgress(time, cues.scroll, cues.scrollCueDuration)));
    setOpacity("shade", readingShade.current, String(cueProgress(time, cues.leadIn - 0.35, 0.7)));
    if (time >= cues.scroll) unlock();
  }, [unlock]);

  const clearWatchdog = useCallback(() => {
    window.clearTimeout(watchdog.current);
    watchdog.current = undefined;
  }, []);

  const muteIntroAudio = useCallback(() => {
    introMutedRef.current = true;
    if (intro.current) {
      intro.current.muted = true;
    }
  }, []);

  const startBgMusic = useCallback(() => {
    // Always silence the intro video's original dancing music once the swap point is reached.
    muteIntroAudio();
    const audio = bgMusic.current;
    if (!audio || bgmActiveRef.current) return;
    bgmActiveRef.current = true;
    cancelAnimationFrame(bgmFadeFrame.current);
    audio.currentTime = 0;
    audio.muted = mutedRef.current;
    audio.volume = 0;
    const playPromise = audio.play();
    const fadeIn = () => {
      const target = media.bgMusicVolume;
      const startTime = performance.now();
      const durationMs = cues.bgMusicFadeMs;
      const step = (now: number) => {
        if (!bgmActiveRef.current || !bgMusic.current) return;
        const progress = Math.min(1, (now - startTime) / durationMs);
        bgMusic.current.volume = target * progress;
        if (progress < 1) {
          bgmFadeFrame.current = requestAnimationFrame(step);
        }
      };
      bgmFadeFrame.current = requestAnimationFrame(step);
    };
    if (playPromise) {
      void playPromise.then(fadeIn).catch(() => {
        // Keep bgmActiveRef true so the sound toggle button can start playback on tap if blocked.
      });
    } else {
      fadeIn();
    }
  }, [muteIntroAudio]);

  const fallback = useCallback(() => {
    clearWatchdog();
    paintCleanup.current?.();
    paintCleanup.current = null;
    cancelAnimationFrame(frame.current);
    intro.current?.pause();
    loop.current?.pause();
    draw(Infinity);
    unlock();
    changePhase("fallback");
    startBgMusic();
  }, [changePhase, clearWatchdog, draw, startBgMusic, unlock]);

  const armWatchdog = useCallback(() => {
    clearWatchdog();
    watchdog.current = window.setTimeout(fallback, cues.playbackTimeoutMs);
  }, [clearWatchdog, fallback]);

  useEffect(() => {
    const oldRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => { reducedRef.current = motion.matches; };
    updateMotion();
    motion.addEventListener("change", updateMotion);
    let active = true;
    const image = new Image();
    const posterReady = new Promise<void>((resolve) => {
      image.onload = () => resolve();
      image.onerror = () => resolve(); // Even a missing poster must not trap the guest.
      image.src = media.poster;
      if (image.complete) resolve();
    });
    const fontsReady = "fonts" in document
      ? Promise.allSettled([
          document.fonts.load('400 20px "Cormorant Garamond"'),
          document.fonts.load('italic 400 20px "Cormorant Garamond"'),
          document.fonts.load('400 72px "Allura"'),
          document.fonts.ready,
        ])
      : Promise.resolve();
    const introReady = new Promise<void>((resolve) => {
      const video = intro.current;
      if (!video || video.readyState >= 3) {
        resolve();
        return;
      }
      const finish = () => {
        window.clearTimeout(timer);
        video.removeEventListener("canplay", finish);
        video.removeEventListener("canplaythrough", finish);
        video.removeEventListener("error", finish);
        resolve();
      };
      const timer = window.setTimeout(finish, 2500);
      video.addEventListener("canplay", finish, { once: true });
      video.addEventListener("canplaythrough", finish, { once: true });
      video.addEventListener("error", finish, { once: true });
    });
    void Promise.all([posterReady, fontsReady, introReady]).then(() => {
      if (active) changePhase("gate");
    });
    return () => {
      active = false;
      history.scrollRestoration = oldRestoration;
      motion.removeEventListener("change", updateMotion);
      clearWatchdog();
      paintCleanup.current?.();
      cancelAnimationFrame(frame.current);
      cancelAnimationFrame(bgmFadeFrame.current);
    };
  }, [changePhase, clearWatchdog]);

  useEffect(() => {
    const html = document.documentElement;
    if (!unlocked) {
      html.classList.add("scroll-locked");
      window.scrollTo(0, 0);
    } else {
      html.classList.remove("scroll-locked");
    }
    return () => { html.classList.remove("scroll-locked"); };
  }, [unlocked]);

  useEffect(() => {
    if (!unlocked || !hero.current || !stage.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: hero.current,
          start: "top top",
          end: () => "+=" + (stage.current?.clientHeight ?? window.innerHeight) * cues.scrollPinScreens,
          pin: stage.current,
          pinSpacing: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      timeline.to(captionLayer.current, { y: -cues.scrollTextTravel, opacity: 0, duration: 1 }, 0);
      timeline.to(mediaLayer.current, { scale: cues.scrollScale, duration: 1 }, 0);
      timeline.to(fadeLayer.current, { opacity: 1, duration: 1 }, 0);
      ScrollTrigger.refresh();
    });
    return () => mm.revert();
  }, [unlocked]);

  const tick = useCallback(function tick() {
    if (phaseRef.current !== "intro") return;
    const video = intro.current;
    if (video) {
      draw(video.currentTime);
      if (video.currentTime >= cues.introMuteAt) {
        muteIntroAudio();
      }
      if (video.currentTime >= cues.bgMusicStart) {
        startBgMusic();
      }
    }
    frame.current = requestAnimationFrame(tick);
  }, [draw, muteIntroAudio, startBgMusic]);

  function start() {
    if (phaseRef.current !== "gate") return;
    const video = intro.current;
    if (!video) { fallback(); return; }
    // Deliberately synchronous: do not move play() into an effect or await before it.
    introMutedRef.current = false;
    video.muted = false;
    video.volume = 1;
    mutedRef.current = false;
    setMuted(false);
    // Prime the background audio element during the user gesture so mobile Safari allows playback after the intro ends.
    const bgm = bgMusic.current;
    if (bgm) {
      bgm.muted = true;
      bgm.volume = 0;
      const prime = bgm.play();
      if (prime) {
        void prime
          .then(() => {
            if (!bgmActiveRef.current && bgMusic.current) {
              bgMusic.current.pause();
              bgMusic.current.currentTime = 0;
            }
          })
          .catch(() => {});
      }
    }
    changePhase("waiting");
    armWatchdog();
    try {
      const playback = video.play();
      void playback.catch(fallback);
    } catch {
      fallback();
    }
  }

  function onIntroPlaying() {
    if (phaseRef.current === "intro") {
      armWatchdog();
      return;
    }
    if (phaseRef.current !== "waiting" || !intro.current) return;
    const video = intro.current;
    paintCleanup.current?.();
    paintCleanup.current = afterPaint(video, () => {
      if (phaseRef.current !== "waiting") return;
      changePhase("intro");
      armWatchdog();
      // Begin preloading the seamless dance loop only after the intro is already playing.
      if (!secondaryPreloadedRef.current && loop.current) {
        secondaryPreloadedRef.current = true;
        loop.current.preload = "auto";
        loop.current.load();
      }
      draw(video.currentTime);
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(tick);
    });
  }

  function onTimeUpdate() {
    if (phaseRef.current !== "intro" || !intro.current) return;
    draw(intro.current.currentTime);
    if (intro.current.currentTime >= cues.introMuteAt) {
      muteIntroAudio();
    }
    if (intro.current.currentTime >= cues.bgMusicStart) {
      startBgMusic();
    }
    if (!intro.current.paused) armWatchdog();
  }

  function onIntroEnded() {
    if (phaseRef.current !== "intro" && phaseRef.current !== "waiting") return;
    clearWatchdog();
    cancelAnimationFrame(frame.current);
    draw(Infinity);
    unlock();
    startBgMusic();
    const next = loop.current;
    if (!media.loopMatchesIntro || !next) {
      // The original intro stays visible on its last frame. Never flash a mismatched curtain.
      changePhase("complete");
      return;
    }
    changePhase("handoff");
    next.muted = true;
    try {
      next.currentTime = 0;
      armWatchdog();
      void next.play().catch(() => {
        clearWatchdog();
        changePhase("complete");
      });
    } catch {
      clearWatchdog();
      changePhase("complete");
    }
  }

  function onLoopPlaying() {
    if (phaseRef.current !== "handoff" || !loop.current) return;
    paintCleanup.current?.();
    paintCleanup.current = afterPaint(loop.current, () => {
      if (phaseRef.current !== "handoff") return;
      clearWatchdog();
      changePhase("loop");
    });
  }

  function toggleSound() {
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    if (intro.current) {
      // Keep the intro video's original dancing music muted after the curtain-opening sound ends.
      intro.current.muted = introMutedRef.current || bgmActiveRef.current ? true : nextMuted;
    }
    if (bgMusic.current) {
      bgMusic.current.muted = nextMuted;
      if (!nextMuted && bgmActiveRef.current) {
        if (bgMusic.current.volume < media.bgMusicVolume) {
          bgMusic.current.volume = media.bgMusicVolume;
        }
        if (bgMusic.current.paused) {
          void bgMusic.current.play().catch(() => {});
        }
      }
    }
  }

  const showIntro = phase === "intro" || phase === "handoff" || phase === "complete" || phase === "loop";
  const gateVisible = phase === "gate";
  const waiting = phase === "waiting";
  const bgmPhase = phase === "handoff" || phase === "loop" || phase === "complete" || phase === "fallback";
  const showMute = waiting || phase === "intro" || bgmPhase;

  return (
    <section ref={hero} className="opening-hero" aria-label={invitation.pageTitle} data-phase={phase} data-locked={!unlocked}>
      <div ref={stage} className="opening-stage stage-width">
        <div ref={mediaLayer} className="media-stack" aria-hidden="true">
          <img className="stage-media" src={media.poster} alt="" fetchPriority="high" />
          <img className="stage-media ending-poster" src={media.posterEnd} alt="" data-visible={phase === "fallback"} />
          <video
            ref={intro}
            className="stage-media intro-video"
            data-visible={showIntro}
            src={media.intro}
            poster={media.poster}
            playsInline
            preload="auto"
            disablePictureInPicture
            onPlaying={onIntroPlaying}
            onTimeUpdate={onTimeUpdate}
            onEnded={onIntroEnded}
            onError={() => { if (phaseRef.current === "waiting" || phaseRef.current === "intro") fallback(); }}
          />
          <video
            ref={loop}
            className="stage-media dance-video"
            data-visible={phase === "loop"}
            style={{ transitionDuration: cues.handoffFadeDuration + "s" }}
            src={media.loop}
            poster={media.posterEnd}
            muted
            loop
            playsInline
            preload="none"
            disablePictureInPicture
            onPlaying={onLoopPlaying}
            onError={() => { if (phaseRef.current === "handoff" || phaseRef.current === "loop") { clearWatchdog(); changePhase("complete"); } }}
          />
        </div>

        <div className="stage-vignette" aria-hidden="true" />
        <div ref={readingShade} className="reading-shade" aria-hidden="true" />

        <div ref={captionLayer} className="caption-layer">
          <div ref={revealRoot} className="reveal-copy" aria-hidden={!unlocked}>
            <p className="lead-in" data-cue="lead">{invitation.namesLeadIn}</p>
            <h1 className="names" aria-label={invitation.groomName + " and " + invitation.brideName}>
              <span className="script-name" data-cue="groom">{invitation.groomName}</span>
              <span className="connector" data-cue="connector">{invitation.nameConnector}</span>
              <span className="script-name" data-cue="bride">{invitation.brideName}</span>
            </h1>
            <p className="invite-text" data-cue="invitation">{invitation.inviteText}</p>
          </div>
          <button ref={cueRoot} className="scroll-cue" type="button" disabled={!unlocked} aria-hidden={!unlocked}
            onClick={() => document.getElementById("save-the-date")?.scrollIntoView({ behavior: reducedRef.current ? "auto" : "smooth" })}>
            <span>{invitation.scrollCueText}</span>
            <svg viewBox="0 0 24 18" width="24" height="18" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <path d="m3 4 9 9 9-9" />
            </svg>
          </button>
        </div>

        <div ref={fadeLayer} className="scroll-fade" aria-hidden="true" />

        <div className="opening-gate" data-visible={gateVisible} aria-hidden={!gateVisible}>
          <div className="gate-top">
            <p>{invitation.gateTopTagline}</p>
          </div>
          <div className="gate-bottom">
            <button type="button" className="reveal-button" disabled={!gateVisible} onClick={start}>{invitation.ctaLabel}</button>
            <p>{invitation.ctaSubtitle}</p>
            <span className="gate-rule" aria-hidden="true" />
          </div>
        </div>

        {phase === "loading" && (
          <div className="loader-overlay" role="status">
            <span className="spinner" aria-hidden="true" />
            <p>{invitation.loaderText}</p>
          </div>
        )}
        {waiting && <div className="playback-spinner" role="status" aria-label={invitation.startingLabel}><span className="spinner" aria-hidden="true" /></div>}
        <audio
          ref={bgMusic}
          src={media.bgMusic}
          loop
          preload="none"
          aria-hidden="true"
        />
        {showMute && (
          <button
            className={`sound-button${bgmPhase ? " sound-button--floating" : ""}`}
            type="button"
            onClick={toggleSound}
            aria-label={muted ? invitation.soundOffLabel : invitation.soundOnLabel}
            aria-pressed={muted}
          >
            <SoundIcon muted={muted} />
          </button>
        )}
      </div>
    </section>
  );
}

