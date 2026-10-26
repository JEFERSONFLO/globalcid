import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../features/Driver/regiset-coount/", import.meta.url);

async function source(relativePath) {
  return readFile(new URL(relativePath, root), "utf8");
}

test("the active driver-account flow contains no private IP or legacy endpoint", async () => {
  const activeFiles = [
    "services/upload.service.ts",
    "services/driver.service.ts",
    "components/steps/driver/Account-driver/service/Account.service.ts",
    "components/steps/driver/Face-driver/services/Face.service.ts",
    "components/steps/driver/Vehicle-driver/services/Vehicle.service.ts",
    "components/steps/driver/Seat-driver/services/Seat.v2.service.ts",
    "components/steps/driver/Document-vehicles/services/Documents.service.ts",
    "components/steps/driver/photos-driver/services/Photos.service.ts",
    "components/steps/driver/Routes-driver/services/routerDriver.service.ts",
  ];
  const sources = await Promise.all(activeFiles.map(source));
  const tree = sources.join("\n");

  assert.doesNotMatch(tree, /192\.168\./);
  assert.doesNotMatch(tree, /["']\/register-driver(?:\/|["'])/);
});

test("the protected registration endpoints remain explicit in the active services", async () => {
  const serviceSources = await Promise.all([
    "components/steps/driver/Account-driver/service/Account.service.ts",
    "components/steps/driver/Face-driver/services/Face.service.ts",
    "components/steps/driver/Vehicle-driver/services/Vehicle.service.ts",
    "components/steps/driver/Seat-driver/services/Seat.v2.service.ts",
    "components/steps/driver/Document-vehicles/services/Documents.service.ts",
    "components/steps/driver/photos-driver/services/Photos.service.ts",
    "components/steps/driver/Routes-driver/services/routerDriver.service.ts",
  ].map(source));
  const tree = serviceSources.join("\n");
  for (const endpoint of [
    "/register-driver-account-guard/create/profile/driver/account",
    "/register-driver-account-guard/step/postion",
    "/register-driver-account-guard/photos/face/user",
    "/register-driver-account-guard/create/vehicle",
    "/register-driver-account-guard/seat/v2/vehicles",
    "/register-driver-account-guard/upload/document/vehicle",
    "/register-driver-account-guard/addGalleryPhotos",
    "/register-driver-account-guard/Routes",
  ]) {
    assert.match(tree, new RegExp(endpoint.replaceAll("/", "\\/")));
  }
});

test("multipart field names match the backend controller", async () => {
  const [profile, face, document, photo] = await Promise.all([
    source("components/steps/driver/Account-driver/screen/Account-driver.Step.tsx"),
    source("components/steps/driver/Face-driver/hooks/useFaceDriverStep.ts"),
    source("components/steps/driver/Document-vehicles/screen/Document-vehicle.Step.tsx"),
    source("components/steps/driver/photos-driver/screen/Photos-driver.Step.tsx"),
  ]);

  assert.match(profile, /append\(["']avatarUrl["']/);
  assert.match(face, /append\(["']faceurl["']/);
  assert.match(document, /append\(["']documenturl["']/);
  assert.match(photo, /append\(["']phofile["']/);
});

test("active services rely on the shared authenticated client and preserve API errors", async () => {
  const serviceFiles = [
    "components/steps/driver/Account-driver/service/Account.service.ts",
    "components/steps/driver/Face-driver/services/Face.service.ts",
    "components/steps/driver/Vehicle-driver/services/Vehicle.service.ts",
    "components/steps/driver/Seat-driver/services/Seat.v2.service.ts",
    "components/steps/driver/Document-vehicles/services/Documents.service.ts",
    "components/steps/driver/photos-driver/services/Photos.service.ts",
    "components/steps/driver/Routes-driver/services/routerDriver.service.ts",
  ];
  const tree = (await Promise.all(serviceFiles.map(source))).join("\n");
  const errorHelper = await source("utils/driverRegistrationError.ts");

  assert.doesNotMatch(tree, /Authorization\s*:/);
  assert.doesNotMatch(tree, /handleApiError/);
  assert.match(tree, /getDriverRegistrationError/);
  assert.match(errorHelper, /response\?\.data\?\.message/);
  assert.match(errorHelper, /request/);
});

test("the wizard does not pass volatile driver or vehicle ownership ids", async () => {
  const wizard = await source("screen/DriverRegistrationScreen.tsx");
  const seatService = await source("components/steps/driver/Seat-driver/services/Seat.v2.service.ts");

  assert.doesNotMatch(wizard, /\b(?:userId|vehicleId)\b/);
  assert.doesNotMatch(seatService, /\b(?:driverId|vehicleId)\??\s*:/);
});

test("alias validation and resume state are deterministic and backend-owned", async () => {
  const [accountScreen, accountService, faceHook, wizard] = await Promise.all([
    source("components/steps/driver/Account-driver/screen/Account-driver.Step.tsx"),
    source("components/steps/driver/Account-driver/service/Account.service.ts"),
    source("components/steps/driver/Face-driver/hooks/useFaceDriverStep.ts"),
    source("screen/DriverRegistrationScreen.tsx"),
  ]);

  assert.doesNotMatch(accountScreen, /Math\.random|setTimeout/);
  assert.match(accountScreen, /\/\^\[A-Za-z0-9_\]\+\$\//);
  assert.doesNotMatch(accountService, /check-alias/);
  assert.doesNotMatch(faceHook, /AsyncStorage|step_face_driver/);
  assert.match(wizard, /invalidateQueries\(\{\s*queryKey:\s*\["step"\]/);
});

test("documents upload once and gallery completion uses local confirmed results", async () => {
  const [documents, gallery] = await Promise.all([
    source("components/steps/driver/Document-vehicles/screen/Document-vehicle.Step.tsx"),
    source("components/steps/driver/photos-driver/screen/Photos-driver.Step.tsx"),
  ]);

  assert.doesNotMatch(documents, /onUpload=\{\(\) => \{[\s\S]*uploadSingleDocument\(current\)/);
  assert.match(documents, /onUpload=\{\(\) => openDocumentOptions\(doc\.type\)\}/);
  assert.match(gallery, /const confirmedTypes = new Set/);
  assert.match(gallery, /confirmedTypes\.add\(photo\.type\)/);
  assert.match(gallery, /confirmedTypes\.size === photoTypes\.length/);
});
