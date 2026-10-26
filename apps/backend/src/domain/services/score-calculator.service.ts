// domain/services/score-calculator.service.ts
export class ScoreCalculator {
    static toStars(score: number | null): number | null {
        if (score === null || score === undefined) return null;
        if (score <= 10) return 2;
        return Math.round(((Math.min(score, 100) - 10) / 90) * 2 + 3);
    }
}
