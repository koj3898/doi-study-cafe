import { isPhonicsArea } from "@/lib/english/phonics";
import { loadPhonicsCheck } from "@/lib/english/phonics-content";
import { DevPhonicsCheck } from "./DevPhonicsCheck";

/** 소리·철자 진단 화면 점검용 (T243). ?area=short 면 그 영역 보충 카드 */
export default async function DevEnglishCheckPage({ searchParams }: PageProps<"/dev/english-check">) {
  const sp = await searchParams;
  const area = isPhonicsArea(sp.area) ? sp.area : undefined;
  return <DevPhonicsCheck check={loadPhonicsCheck()} area={area} />;
}
