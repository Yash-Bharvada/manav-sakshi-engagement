import EventVenueDetails from "@/components/sections/EventVenueDetails";
import "./venue.css";

export default function VenueSection() {
  return (
    <section id="venue" className="venue-section" aria-labelledby="venue-heading">
      <EventVenueDetails />
    </section>
  );
}
