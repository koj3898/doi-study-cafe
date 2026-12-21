import { DevPenpal } from "./DevPenpal";
import { loadPenpalBook } from "@/lib/english/penpal-content";

export const metadata = { title: "가상 펜팔 점검 | DOI STUDY CAFE" };

export default function DevPenpalPage() {
  const pals = loadPenpalBook().pals;
  return <DevPenpal pal={pals[0]!} pals={pals} />;
}
