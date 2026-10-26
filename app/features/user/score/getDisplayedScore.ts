export function getDisplayedScore(score: number | null): string {
  return score === null ? "0" : String(score);
}
