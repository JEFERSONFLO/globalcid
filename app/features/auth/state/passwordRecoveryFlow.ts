let validatedRecoveryCode: string | null = null;

export const setValidatedRecoveryCode = (code: string) => {
  validatedRecoveryCode = code.trim().toUpperCase();
};

export const getValidatedRecoveryCode = () => validatedRecoveryCode;

export const clearValidatedRecoveryCode = () => {
  validatedRecoveryCode = null;
};
