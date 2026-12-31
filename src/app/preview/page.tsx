import type { Metadata } from "next";
import SaveTheDateSection from "@/components/sections/SaveTheDateSection";

export const metadata: Metadata = {
  title: "Save the Date | Component Preview",
  description: "Standalone preview of the animated split-flap Save the Date section.",
};

export default function SaveTheDatePreviewPage() {
  return (
    <main>
      <SaveTheDateSection className="std-section--standalone" />
    </main>
  );
}
