export const invitation = {
  pageTitle: "Manav & Sakshi | Engagement Invitation",
  description: "An invitation to celebrate the engagement of Manav and Sakshi.",
  loaderText: "Loading invitation...",
  gateTopTagline: "An invitation is hiding under the glitter",
  ctaLabel: "Tap To Reveal",
  ctaSubtitle: "tap once to begin",
  namesLeadIn: "Together with their families",
  groomName: "Manav",
  brideName: "Sakshi",
  nameConnector: "&",
  inviteText: "invite you to celebrate their engagement",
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
  ceremony: {
    eyebrow: "Sunday · 07 February 2027",
    title: "Ceremony",
    subtitle: "Follow the celebration as each chapter unfolds.",
    events: [
      {
        id: "arrival",
        time: "10:30 AM",
        label: "Arrival",
        title: "Guest Arrival",
        description:
          "Warm welcomes, floral greetings, and refreshments as everyone gathers.",
      },
      {
        id: "entry",
        time: "11:30 AM",
        label: "Engagement",
        title: "Bride & Groom Entry",
        description:
          "Manav and Sakshi arrive together for blessings and the ring exchange.",
      },
      {
        id: "performances",
        time: "12:30 PM",
        label: "Performances",
        title: "Performances & Sangeet",
        description:
          "Music, joyful dances, and heartfelt moments with family and friends.",
      },
      {
        id: "lunch",
        time: "1:45 PM",
        label: "Lunch",
        title: "Celebration Lunch",
        description:
          "A festive afternoon feast and traditional sweets shared together.",
      },
    ],
  },
  rsvp: {
    endpoint: "https://usebasin.com/f/b5ab2c574fec",
    eyebrow: "Kindly Respond",
    title: "RSVP",
    subtitle: "Please let us know if you will be joining our celebration.",
    attendingOption: "Joyfully Attending",
    decliningOption: "Regretfully Declining",
    submitLabel: "Send RSVP",
    submittingLabel: "Sending...",
    successTitle: "Thank You",
    attendingSuccessMessage:
      "We have received your response and look forward to celebrating with you.",
    decliningSuccessMessage:
      "We have received your response. You will be warmly missed on our special day.",
    anotherResponseLabel: "Submit another response",
  },
  media: {
    intro: "/media/intro-web.mp4",
    loop: "/media/dance-loop.mp4",
    poster: "/media/poster.jpg",
    posterEnd: "/media/poster-end.jpg",
    bgMusic: "/media/background-song.mp3",
    bgMusicVolume: 0.75,
    // Seamless silent ping-pong loop matched to the intro's final open-curtain dancing frame.
    loopMatchesIntro: true,
  },
  cues: {
    leadIn: 6.8,
    groom: 7.4,
    connector: 8.3,
    bride: 8.7,
    invitation: 9.8,
    scroll: 10.9,
    introMuteAt: 7.15,
    bgMusicStart: 7.8,
    bgMusicFadeMs: 800,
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
