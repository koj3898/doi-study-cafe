"use server";

import { getCurrentProfile } from "@/lib/auth/session";
import { createServiceClient } from "@/lib/db/server";
import { dayKey } from "@/lib/english/daily";
import { PENPAL_TEST_ID, validLetter } from "@/lib/english/penpal";
import { loadPenpalBook } from "@/lib/english/penpal-content";
import { loadPenpalRows } from "@/lib/english/penpal-server";

export type PenpalSubmit = { status: "locked" | "invalid" } | { status: "done"; reply: string };

export async function submitPenpalLetter(palId: string, letter: number, text: string): Promise<PenpalSubmit> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "child" || typeof text !== "string") return { status: "locked" };
  const pal = loadPenpalBook().pals.find((p) => p.id === palId);
  if (!pal) return { status: "locked" };
  const saved = await loadPenpalRows(me.client, me.profile.id);
  if (!validLetter(pal, letter, text, saved)) return { status: "invalid" };
  const { error } = await createServiceClient().from("unit_test_results").insert({
    child_id: me.profile.id,
    test_id: PENPAL_TEST_ID,
    round: letter + 1,
    score: 100,
    correct: 1,
    items: [{ pal: pal.id, letter, text: text.trim(), day: dayKey(new Date()), level: "basic", correct: true, answered: true }],
  });
  return error ? { status: "locked" } : { status: "done", reply: pal.letters[letter]!.reply };
}
