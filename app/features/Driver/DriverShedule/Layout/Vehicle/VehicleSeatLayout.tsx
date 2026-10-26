import { AutoLayout } from "../AutoLayout";
import { CamionetaLayout } from "../CamionetaLayout";
import { MicrobusLayout } from "../MicrobusLayout";
import { MinivanLayout } from "../MinivanLayout";
import { StationWagonLayout } from "../StationWagonLayout";
import { SUVDayout } from "../SUVDayout";
import { VanLayout } from "../VanLayout";

export const VehicleSeatLayout = ({
  typeVehicle,
  busDriver,
  onSeatSelect,
}: {
  typeVehicle: string;
  busDriver: any;
  onSeatSelect: (seatIds: string[]) => void;
}) => {
  if (!busDriver) return null;

  switch (typeVehicle) {
    case "auto":
      return <AutoLayout data={busDriver} onSeatSelect={onSeatSelect} />;
    case "station-wagon":
      return (
        <StationWagonLayout data={busDriver} onSeatSelect={onSeatSelect} />
      );
    case "suv":
      return <SUVDayout data={busDriver} onSeatSelect={onSeatSelect} />;
    case "minivan":
      return <MinivanLayout data={busDriver} onSeatSelect={onSeatSelect} />;
    case "van":
      return <VanLayout data={busDriver} onSeatSelect={onSeatSelect} />;
    case "camioneta":
      return <CamionetaLayout data={busDriver} onSeatSelect={onSeatSelect} />;
    case "microbus":
      return <MicrobusLayout data={busDriver} onSeatSelect={onSeatSelect} />;
    default:
      return <AutoLayout data={busDriver} onSeatSelect={onSeatSelect} />;
  }
};
