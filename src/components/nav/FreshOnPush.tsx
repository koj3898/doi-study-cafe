"use client";

import { useRouter } from "next/navigation";
import { Fragment, type ReactNode } from "react";

/**
 * 학습처럼 매번 처음부터 시작해야 하는 화면을 감싼다 (T339).
 * cacheComponents 는 떠난 화면을 숨겨 두었다가 다시 들어오면 상태 그대로 보여 준다. 그래서 같은 개념을 다시 열면
 * 지난번 "다 했어" 화면이나 예전 진도가 남는다. 링크·버튼으로 새로 들어올 때(push·replace)는 새로 그리고,
 * 브라우저 뒤로·앞으로 가기에서는 하던 화면을 그대로 둔다.
 */
export function FreshOnPush({ children }: { children: ReactNode }) {
  const { bfcacheId } = useRouter();
  return <Fragment key={bfcacheId}>{children}</Fragment>;
}
