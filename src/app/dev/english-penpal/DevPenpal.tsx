"use client";

import { PenpalSession } from "@/components/english/PenpalSession";
import { PENPALS } from "@/lib/english/penpal";

export function DevPenpal() {
  const pal = PENPALS[0]!;
  return <PenpalSession pal={pal} letterIndex={0} saved={[]} submit={async () => ({ status: "done", reply: pal.letters[0]!.reply })} />;
}
