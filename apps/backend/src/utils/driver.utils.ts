
/**
 * Convierte un score numérico (0-100) en una calificación de 0 a 5 estrellas
 * redondeada a un decimal.
 */
export function convertScoreToStars(currentScore: number): number {
    return Math.round((currentScore / 100) * 5 * 10) / 10;
}
