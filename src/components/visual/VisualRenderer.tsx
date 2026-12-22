"use client";

import type { VisualBlock } from "@/lib/content/types";
import { AreaModel, type AreaModelConfig } from "./AreaModel";
import { BoxPlot, type BoxPlotConfig } from "./BoxPlot";
import { CoordPlane, type CoordPlaneConfig } from "./CoordPlane";
import { DataTable, type DataTableConfig } from "./DataTable";
import { GridFigure, type GridFigureConfig } from "./GridFigure";
import { FractionBar, type FractionBarConfig } from "./FractionBar";
import { NumberLine, type NumberLineConfig } from "./NumberLine";
import { PercentGraph, type PercentGraphConfig } from "./PercentGraph";
import { ScienceScene } from "./ScienceScene";
import type { SceneConfig } from "@/lib/content/scene";

/** 콘텐츠 JSON의 visual 블록을 알맞은 시각 도구로 그린다. */
export function VisualRenderer({ block, onChange }: { block: VisualBlock; onChange?: (state: unknown) => void }) {
  const config = (block.config ?? {}) as Record<string, unknown>;
  switch (block.tool) {
    case "fraction-bar":
      return <FractionBar config={config as FractionBarConfig} onChange={onChange} />;
    case "number-line":
      return <NumberLine config={config as NumberLineConfig} onChange={onChange} />;
    case "area-model":
      return <AreaModel config={config as AreaModelConfig} onChange={onChange} />;
    case "grid-figure":
      return <GridFigure config={config as GridFigureConfig} onChange={onChange} />;
    case "percent-graph":
      return <PercentGraph config={config as PercentGraphConfig} />;
    case "coord-plane":
      return <CoordPlane config={config as CoordPlaneConfig} />;
    case "data-table":
      return <DataTable config={config as unknown as DataTableConfig} />;
    case "box-plot":
      return <BoxPlot config={config as unknown as BoxPlotConfig} />;
    case "science-scene":
      return <ScienceScene config={config as unknown as SceneConfig} />;
  }
}
