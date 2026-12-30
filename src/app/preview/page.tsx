import type { Metadata } from "next";
import SaveTheDateSection from "@/components/sections/SaveTheDateSection";

export const metadata: Metadata = {
  title: "Save the Date | Component Preview",
  description: "Standalone preview of the animated engagement calendar section.",
};

export default function SaveTheDatePreviewPage() {
  return (
    <main>
      <SaveTheDateSection />
    </main>
  );
}
