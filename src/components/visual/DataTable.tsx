"use client";

import { MathText } from "@/components/ui/MathText";

export type DataTableConfig = {
  /** 표 제목, 예: "물의 온도에 따라 녹은 설탕의 양" */
  caption?: string;
  /** 첫 줄 (항목 이름과 단위), 예: ["물의 온도(°C)", "녹은 설탕(g)"] */
  headers: string[];
  /** 한 줄에 한 번의 측정. 모르는 칸은 "?" 로 쓴다 */
  rows: (string | number)[][];
};

/** 실험 결과표 (T113 과학): 측정값을 줄·칸으로 보여 준다. 글자는 18px 이상 */
export function DataTable({ config }: { config: DataTableConfig }) {
  const { caption, headers, rows } = config;
  return (
    <div className="w-full overflow-x-auto" data-testid="data-table">
      <table className="w-full min-w-[320px] border-collapse text-center text-lg">
        {caption && <caption className="mb-2 text-left text-lg font-semibold">{caption}</caption>}
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} scope="col" className="border-2 border-line bg-retry-soft px-3 py-2 font-semibold">
                <MathText md={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c} className={`border-2 border-line px-3 py-2 ${c === 0 ? "font-semibold" : ""}`}>
                  <MathText md={String(cell)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
