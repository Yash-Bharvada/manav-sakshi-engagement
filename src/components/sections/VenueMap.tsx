"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

export interface VenueMapProps {
  latitude: number;
  longitude: number;
  zoom: number;
  venueName: string;
  popupAddress: string;
  directionsUrl: string;
  directionsLabel: string;
}

export default function VenueMap({
  latitude,
  longitude,
  zoom,
  venueName,
  popupAddress,
  directionsUrl,
  directionsLabel,
}: VenueMapProps) {
  const position = useMemo<[number, number]>(
    () => [latitude, longitude],
    [latitude, longitude],
  );

  // Custom divIcon eliminates broken default Leaflet PNG paths under Next.js bundling.
  const pinIcon = useMemo(
    () =>
      L.divIcon({
        className: "venue-map-pin-wrapper",
        iconSize: [34, 42],
        iconAnchor: [17, 40],
        popupAnchor: [0, -34],
        html: `
          <div class="venue-map-pin" aria-hidden="true">
            <svg viewBox="0 0 34 42" width="34" height="42" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 1.5C8.99 1.5 2.5 7.99 2.5 16c0 10.67 12.18 22.84 13.73 24.33a1.1 1.1 0 0 0 1.54 0C19.32 38.84 31.5 26.67 31.5 16 31.5 7.99 25.01 1.5 17 1.5Z" fill="var(--primary)" stroke="var(--primary-foreground)" stroke-width="2"/>
              <circle cx="17" cy="15.5" r="5.5" fill="var(--primary-foreground)"/>
            </svg>
          </div>
        `,
      }),
    [],
  );

  return (
    <MapContainer
      center={position}
      zoom={zoom}
      scrollWheelZoom={false}
      className="z-0 h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={position} icon={pinIcon}>
        <Popup>
          <div className="min-w-[170px] space-y-1.5 font-serif">
            <p className="m-0 text-sm font-semibold leading-tight text-foreground">
              {venueName}
            </p>
            <p className="m-0 text-xs leading-snug text-muted-foreground">
              {popupAddress}
            </p>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block pt-1 text-xs font-semibold uppercase tracking-wider text-primary underline underline-offset-4"
            >
              {directionsLabel}
            </a>
          </div>
        </Popup>
      </Marker>
    </MapContainer>
  );
}
