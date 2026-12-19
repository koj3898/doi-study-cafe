"use client";

import { PenpalSession } from "@/components/english/PenpalSession";
import type { Penpal } from "@/lib/english/penpal";

export function DevPenpal({ pal }: { pal: Penpal }) {
  return <PenpalSession pal={pal} letterIndex={0} saved={[]} submit={async () => ({ status: "done", reply: pal.letters[0]!.reply })} />;
}
