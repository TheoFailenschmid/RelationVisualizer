export type PanelSize = {
  width: number;
  height: number;
};

const clampMin = (value: number, min: number) => (value < min ? min : value);

export const graphPanelSize = (
  nodeCount: number,
  baseWidth: number,
  baseHeight: number
): PanelSize => {
  const extra = Math.max(0, nodeCount - 6);
  const width = Math.round(baseWidth + extra * 26);
  const height = Math.round(baseHeight + extra * 22);
  return { width, height };
};

export const mappingPanelSize = (
  leftCount: number,
  rightCount: number,
  baseWidth: number,
  baseHeight: number,
  topMargin: number,
  bottomMargin: number
): PanelSize => {
  const maxNodes = Math.max(leftCount, rightCount, 1);
  const minGap = 28;
  const usableMin = minGap * (maxNodes + 1);
  const height = clampMin(usableMin + topMargin + bottomMargin, baseHeight);
  const width = Math.round(baseWidth + Math.max(0, maxNodes - 6) * 16);
  return { width, height };
};
