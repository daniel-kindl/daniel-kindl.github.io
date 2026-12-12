interface ProjectDates {
  start: Date;
  end: Date | null;
}

export function getProjectTimelineLabel({ start, end }: ProjectDates): string {
  const startYear = start.getUTCFullYear();
  if (!end) return `${String(startYear)}–Present`;
  const endYear = end.getUTCFullYear();
  return endYear === startYear ? String(startYear) : `${String(startYear)}–${String(endYear)}`;
}
