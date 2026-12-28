import OpeningReveal from "@/components/OpeningReveal";
import SaveTheDateSection from "@/components/sections/SaveTheDateSection";
import CeremonySection from "@/components/sections/CeremonySection";
import VenueSection from "@/components/sections/VenueSection";
import RsvpSection from "@/components/sections/RsvpSection";

export default function Home() {
  return (
    <main className="invitation-shell">
      <OpeningReveal />
      <SaveTheDateSection />
      <CeremonySection />
      <VenueSection />
      <RsvpSection />
    </main>
  );
}
