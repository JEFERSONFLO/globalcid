/**
 * Genera un Index ID único de 10 dígitos como string.
 */
export function generateIndexId(): string {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
}
