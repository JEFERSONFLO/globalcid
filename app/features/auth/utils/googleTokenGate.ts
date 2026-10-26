export function getProcessableGoogleToken(
  idToken: string | null,
  lastProcessedToken: string | null,
): string | null {
  const normalizedToken = idToken?.trim();

  if (!normalizedToken || normalizedToken === lastProcessedToken) {
    return null;
  }

  return normalizedToken;
}
