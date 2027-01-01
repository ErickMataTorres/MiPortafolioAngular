export interface DefectLine {
  defects: number;
  inspected: number;
}

export const IPD_SAMPLE = {
  a: { defects: 10, inspected: 50 },
  b: { defects: 2, inspected: 50 },
} as const;

export function defectRatio(defects: number, inspected: number): number {
  return inspected > 0 ? (defects / inspected) * 100 : 0;
}

export function summarizeDefects(lines: readonly DefectLine[]) {
  const defects = lines.reduce((total, line) => total + line.defects, 0);
  const inspected = lines.reduce((total, line) => total + line.inspected, 0);
  return { defects, inspected, ratio: defectRatio(defects, inspected) };
}
