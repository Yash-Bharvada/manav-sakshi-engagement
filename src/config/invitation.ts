export const invitation = {
  pageTitle: "Manav & Sakshi | Engagement Invitation",
  description: "An invitation to celebrate the engagement of Manav and Sakshi.",
  loaderText: "Loading invitation...",
  gateTopTagline: "An invitation is hiding under the glitter",
  monogram: "M & S",
  ctaLabel: "Tap To Reveal",
  ctaSubtitle: "tap once to begin",
  namesLeadIn: "Together with their families",
  groomName: "Manav",
  brideName: "Sakshi",
  nameConnector: "&",
  inviteText: "invite you to celebrate their engagement",
  date: "07 . 02 . 2027",
  venue: "Venue name, City",
  scrollCueText: "Scroll to continue",
  soundOnLabel: "Mute sound",
  soundOffLabel: "Unmute sound",
  startingLabel: "Starting invitation",
  sectionTitles: {
    saveTheDate: "Save the Date",
    ceremony: "Ceremony",
    venue: "Venue",
    rsvp: "RSVP",
  },
  media: {
    intro: "/media/intro-web.mp4",
    loop: "/media/dance-loop.mp4",
    poster: "/media/poster.jpg",
    posterEnd: "/media/poster-end.jpg",
    // The supplied original dance clip begins on closed curtains.
    // Set true only after replacing it with the matching seamless loop.
    loopMatchesIntro: false,
  },
  cues: {
    leadIn: 6.8,
    groom: 7.4,
    connector: 8.3,
    bride: 8.7,
    invitation: 9.8,
    date: 10.4,
    venue: 10.7,
    scroll: 12.0,
    handwritingDuration: 0.9,
    fadeDuration: 0.55,
    connectorDuration: 0.4,
    scrollCueDuration: 0.5,
    handoffFadeDuration: 0.12,
    playbackTimeoutMs: 14000,
    scrollPinScreens: 1,
    scrollScale: 1.08,
    scrollTextTravel: 55,
  },
} as const;

export function cueProgress(time: number, start: number, duration: number): number {
  const progress = Math.max(0, Math.min(1, (time - start) / duration));
  return progress * progress * (3 - 2 * progress);
}
