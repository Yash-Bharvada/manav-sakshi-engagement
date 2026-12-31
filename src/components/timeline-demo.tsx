"use client";

import React from "react";
import { Timeline, type TimelineEntry } from "@/components/ui/timeline";
import { invitation } from "@/config/invitation";
import "@/components/sections/ceremony.css";

export default function TimelineDemo() {
  const { ceremony } = invitation;

  const data: TimelineEntry[] = ceremony.events.map((event) => ({
    title: event.time,
    content: (
      <article key={event.id} className="ceremony-card">
        <div className="ceremony-card__inner">
          <p className="ceremony-card__label">{event.label}</p>
          <h4 className="ceremony-card__title">{event.title}</h4>
          <p className="ceremony-card__description">{event.description}</p>
        </div>
      </article>
    ),
  }));

  return (
    <div className="relative w-full overflow-clip">
      <Timeline
        data={data}
        eyebrow={ceremony.eyebrow}
        heading={ceremony.title}
        headingId="ceremony-heading"
        subheading={ceremony.subtitle}
      />
    </div>
  );
}
