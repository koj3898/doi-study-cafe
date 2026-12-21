"use client";

import { PenpalSession } from "@/components/english/PenpalSession";
import type { Penpal } from "@/lib/english/penpal";

export function DevPenpal({ pal, pals }: { pal: Penpal; pals: Penpal[] }) {
  return <PenpalSession pal={pal} pals={pals} letterIndex={0} saved={[]} submit={async () => ({ status: "done", reply: pal.letters[0]!.reply })} />;
}
