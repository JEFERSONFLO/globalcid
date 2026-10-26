export function convertScoreToStars(currentScore: number): number {
    return Math.round((currentScore / 100) * 5 * 10) / 10;
}