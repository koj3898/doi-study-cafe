import { notFound } from "next/navigation";
import { UnitTestList } from "@/components/unit-test/UnitTestList";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { DevUnitTest } from "./DevUnitTest";

/** 단원 평가 화면 점검용 (예시). ?list=1 이면 목록, ?round=2 면 2회 */
export default async function DevUnitTestPage({ searchParams }: PageProps<"/dev/unit-test">) {
  const test = loadUnitTest("m.e5.ut.mixed-calc")!;
  const sp = await searchParams;
  if (sp.list === "1") {
    const base = { id: test.id, title: test.title, unit: test.unit };
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-8">
        <h1 className="text-3xl font-bold">📝 단원 평가</h1>
        <UnitTestList
          items={[
            { ...base, access: { open: true }, best: [84, null, null] },
            { ...base, id: "locked", title: "약수와 배수 단원 평가", access: { open: false, reasons: ["단원 개념을 모두 익히면 열려요. 남은 개념: 공배수와 최소공배수"] }, best: [null, null, null] },
          ]}
        />
      </main>
    );
  }
  const round = Number(sp.round ?? 1);
  const r = test.rounds.find((x) => x.round === round);
  if (!r) notFound();
  return <DevUnitTest title={test.title} round={round} problems={r.problems} />;
}
