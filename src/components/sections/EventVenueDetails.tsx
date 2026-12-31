"use client";

import { useState } from "react";
import {
  Calendar,
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Shirt,
  Sparkles,
} from "lucide-react";

export interface VenueScheduleItem {
  id: string;
  title: string;
  timeRange: string;
}

export interface VenueDetailsConfig {
  sectionEyebrow: string;
  heading: string;
  themeBanner: {
    imageUrl: string;
    imageAlt: string;
    subtitle: string;
    headline: string;
  };
  locationsBarTitle: string;
  venue: {
    eyebrow: string;
    name: string;
    addressLine1: string;
    addressLine2: string;
    dateLabel: string;
    mobileSummary: string;
    schedule: VenueScheduleItem[];
  };
  attire: {
    title: string;
    headline: string;
    description: string;
  };
  map: {
    iframeSrc: string;
    iframeTitle: string;
    directionsUrl: string;
    directionsLabel: string;
  };
}

export const VENUE_CONFIG: VenueDetailsConfig = {
  sectionEyebrow: "Venue",
  heading: "Event Details",
  themeBanner: {
    imageUrl: "/media/venue-banner.jpg",
    imageAlt: "Thakar Banquet grand hall prepared with warm lighting and stage seating",
    subtitle: "EVENT THEME",
    headline: "Our theme is vintage and rustic.",
  },
  locationsBarTitle: "LOCATION & TIMES",
  venue: {
    eyebrow: "All Celebrations at One Venue",
    name: "Thakar Banquet (TGT Banquet)",
    addressLine1: "Jawahar Road, Opp. Jubilee Garden",
    addressLine2: "Rajkot, Gujarat 360001",
    dateLabel: "Sunday, 7 February 2027",
    mobileSummary: "7 Feb 2027 · 10:30 AM – 3:30 PM",
    schedule: [
      {
        id: "engagement-ceremony",
        title: "Engagement Ceremony",
        timeRange: "10:30 AM – 1:45 PM",
      },
      {
        id: "celebration-lunch",
        title: "Celebration Lunch & Toast",
        timeRange: "1:45 PM – 3:30 PM",
      },
    ],
  },
  attire: {
    title: "ATTIRE / DRESS CODE",
    headline: "Ethnic Indian Wear",
    description:
      "Traditional Indian festive attire — graceful sarees, lehengas, kurtas, and sherwanis.",
  },
  map: {
    iframeSrc:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14766.484021812024!2d70.77309494381326!3d22.292341929150243!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3959ca02b957e8cd%3A0x2cdf903cac186c61!2sTGT%20BANQUET!5e0!3m2!1sen!2sin!4v1798701309168!5m2!1sen!2sin",
    iframeTitle: "Map showing TGT Banquet in Rajkot",
    directionsUrl:
      "https://www.google.com/maps/search/?api=1&query=TGT+BANQUET+Rajkot",
    directionsLabel: "Get Directions",
  },
};

export function EventVenueDetails() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const {
    sectionEyebrow,
    heading,
    themeBanner,
    locationsBarTitle,
    venue,
    attire,
    map,
  } = VENUE_CONFIG;

  return (
    <div className="mx-auto max-w-4xl rounded-2xl border border-border bg-card/90 p-4 shadow-2xl sm:p-8 md:p-12">
      {/* Header */}
      <header className="mb-6 text-center sm:mb-8">
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-px w-28 bg-gradient-to-r from-transparent via-primary/50 to-transparent sm:mb-5"
        />
        <p className="mb-1.5 text-xs font-medium uppercase tracking-[0.34em] text-primary/80 sm:mb-2">
          {sectionEyebrow}
        </p>
        <h2
          id="venue-heading"
          className="font-serif text-3xl italic tracking-wide text-foreground md:text-4xl"
        >
          {heading}
        </h2>
        <div
          aria-hidden="true"
          className="mt-3 flex items-center justify-center gap-2.5"
        >
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-primary/70" />
          <span className="h-1.5 w-1.5 rotate-45 bg-primary" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-primary/70" />
        </div>
      </header>

      {/* Theme Banner */}
      <div className="relative mb-6 h-48 w-full overflow-hidden rounded-xl border border-border sm:mb-8 sm:h-56 md:h-64">
        <img
          src={themeBanner.imageUrl}
          alt={themeBanner.imageAlt}
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/10 to-background/30"
        />
        <div className="relative z-10 flex h-full flex-col items-center justify-end px-3 pb-3 text-center sm:px-6 sm:pb-5">
          <div className="rounded-xl border border-border bg-background/70 px-4 py-2 shadow-lg backdrop-blur-sm sm:px-6 sm:py-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-primary sm:text-[11px]">
              {themeBanner.subtitle}
            </p>
            <p className="mt-0.5 font-serif text-base italic text-foreground sm:mt-1 sm:text-xl md:text-2xl">
              {themeBanner.headline}
            </p>
          </div>
        </div>
      </div>

      {/* Section Divider Bar */}
      <div className="mb-5 w-full rounded-md bg-primary px-4 py-2.5 text-center text-xs font-bold uppercase tracking-[0.24em] text-primary-foreground shadow-sm sm:mb-8 sm:text-sm sm:tracking-[0.26em]">
        {locationsBarTitle}
      </div>

      {/* Mobile: collapsible dropdown above full-width map; Desktop: side-by-side */}
      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 md:gap-8">
        {/* Unified Venue, Ceremony/Lunch Schedule & Attire Card */}
        <article className="min-w-0 rounded-xl border border-border bg-background/60 transition-colors duration-200 [@media(hover:hover)_and_(pointer:fine)]:hover:border-primary/45">
          {/* Mobile Dropdown Toggle */}
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="venue-details-panel"
            onClick={() => setMobileOpen((open) => !open)}
            className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-primary">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em]">
                  Ceremony &amp; Lunch Details
                </span>
              </div>
              <p className="mt-1 truncate font-serif text-lg font-semibold text-foreground">
                {venue.name}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {venue.mobileSummary}
              </p>
            </div>
            <ChevronDown
              aria-hidden="true"
              className={`h-5 w-5 shrink-0 text-primary transition-transform duration-300 motion-reduce:transition-none ${
                mobileOpen ? "rotate-180" : "rotate-0"
              }`}
            />
          </button>

          {/* Collapsible panel on mobile; always open on desktop */}
          <div
            id="venue-details-panel"
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none md:grid-rows-[1fr] md:opacity-100 ${
              mobileOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="space-y-5 border-t border-border/70 px-4 pb-5 pt-4 md:border-t-0 md:p-6">
                {/* Unified Venue Header */}
                <div>
                  <div className="flex items-center gap-2 text-primary">
                    <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em]">
                      {venue.eyebrow}
                    </p>
                  </div>

                  <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-foreground md:text-2xl">
                    {venue.name}
                  </h3>

                  <address className="mt-2 flex items-start gap-2 text-sm not-italic leading-relaxed text-muted-foreground sm:text-base">
                    <MapPin
                      className="mt-1 h-4 w-4 shrink-0 text-primary/80"
                      aria-hidden="true"
                    />
                    <span>
                      {venue.addressLine1}
                      <br />
                      {venue.addressLine2}
                    </span>
                  </address>

                  <p className="mt-2 flex items-center gap-2 text-sm font-medium text-foreground/90 sm:text-base">
                    <Calendar
                      className="h-4 w-4 shrink-0 text-primary/80"
                      aria-hidden="true"
                    />
                    <span>{venue.dateLabel}</span>
                  </p>
                </div>

                {/* Combined Schedule inside the same container */}
                <div className="space-y-3 border-t border-border/70 pt-4">
                  {venue.schedule.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-lg border border-border/60 bg-secondary/40 px-3.5 py-2.5"
                    >
                      <span className="text-xs font-bold uppercase tracking-[0.16em] text-primary sm:text-[13px]">
                        {item.title}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium tabular-nums text-foreground/90">
                        <Clock
                          className="h-3.5 w-3.5 shrink-0 text-primary/80"
                          aria-hidden="true"
                        />
                        {item.timeRange}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Attire / Dress Code inside the same tidy card */}
                <div className="border-t border-border/70 pt-4">
                  <div className="flex items-center gap-2 text-primary">
                    <Shirt className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <h4 className="text-xs font-bold uppercase tracking-[0.2em]">
                      {attire.title}
                    </h4>
                  </div>
                  <p className="mt-1.5 font-serif text-lg font-semibold italic text-foreground">
                    {attire.headline}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {attire.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Right Column: Embedded Google Map + Full-Width Get Directions */}
        <div className="flex h-full min-w-0 flex-col gap-3 sm:gap-4">
          <div className="venue-map-frame relative h-64 w-full overflow-hidden rounded-xl border border-border bg-background/60 shadow-inner sm:h-72 md:h-auto md:min-h-[22rem] md:flex-1">
            <iframe
              src={map.iframeSrc}
              title={map.iframeTitle}
              className="absolute inset-0 h-full w-full border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>

          <a
            href={map.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-secondary/70 px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-colors duration-200 hover:bg-primary hover:text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
          >
            <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{map.directionsLabel}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default EventVenueDetails;
