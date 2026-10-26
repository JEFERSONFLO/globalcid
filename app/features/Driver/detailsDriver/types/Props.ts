import { DriverDetail } from "./DriverDetailType";

export type InfoProps = {
  driver?: DriverDetail | null;
  isLoading?: boolean;
  route?: string
  origin?: string
  destination?: string
};
