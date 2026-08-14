import type { Metadata } from "next";
import { RosterExperience } from "@/components/roster-experience";

export const metadata: Metadata = {
  title: "Class Roster | Ottodot",
  description: "View confirmed students for Ottodot trial classes.",
};

export default function RosterPage() {
  return <RosterExperience />;
}
