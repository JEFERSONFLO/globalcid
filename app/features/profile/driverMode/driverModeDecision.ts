import type {
  StatusValidDriver,
  Step,
} from "../service/statusDriver.service";

type RegistrationStep = Exclude<Step, "COMPLETED"> | "PROFILE_INITIAL";

export type DriverModeDecision =
  | { type: "dashboard" }
  | { type: "registration"; step: RegistrationStep }
  | { type: "alert"; title: string; message: string };

const registrationSteps: readonly RegistrationStep[] = [
  "SELECT_SEAT_VEHICLE",
  "FACE_VERIFICATION",
  "VEHICLE",
  "VEHICLE_DOCUMENTS",
  "VEHICLE_GALLERY",
  "ROUTES_VEHICLE",
];

export function getDriverModeDecision(
  driver: StatusValidDriver | { status?: string; step?: string } | undefined,
): DriverModeDecision {
  if (driver?.status === "Approved") {
    return { type: "dashboard" };
  }

  if (driver?.status === "Rejected") {
    return {
      type: "alert",
      title: "Cuenta rechazada",
      message: "Tu solicitud fue rechazada. Contacta soporte.",
    };
  }

  if (driver?.status === "noaccount") {
    return { type: "registration", step: "PROFILE_INITIAL" };
  }

  if (driver?.status === "Pending" && driver.step === "COMPLETED") {
    return {
      type: "alert",
      title: "Cuenta pendiente",
      message: "Tu cuenta aún está pendiente de aprobación.",
    };
  }

  if (
    driver?.status === "Pending" &&
    registrationSteps.includes(driver.step as RegistrationStep)
  ) {
    return {
      type: "registration",
      step: driver.step as RegistrationStep,
    };
  }

  return {
    type: "alert",
    title: "Error",
    message: "Estado desconocido del conductor.",
  };
}
