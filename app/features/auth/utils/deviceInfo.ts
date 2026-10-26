export type AuthDeviceInput = {
  brand?: string | null;
  modelName?: string | null;
  osName: string;
  osVersion?: string | null;
};

export type AuthDeviceInfo = {
  deviceBrand: string;
  deviceModel: string;
  deviceOs: string;
  browserName: string;
  browserVersion: string;
};

const knownOrFallback = (value?: string | null) =>
  value?.trim() || "Desconocido";

export function buildAuthDeviceInfo(
  input: AuthDeviceInput,
): AuthDeviceInfo {
  const osName = knownOrFallback(input.osName);
  const osVersion = input.osVersion?.trim();

  return {
    deviceBrand: knownOrFallback(input.brand),
    deviceModel: knownOrFallback(input.modelName),
    deviceOs: osVersion ? `${osName} ${osVersion}` : osName,
    browserName: "Desconocido",
    browserVersion: "Desconocido",
  };
}
