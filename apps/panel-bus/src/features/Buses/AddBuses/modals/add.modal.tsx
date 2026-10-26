import { useState } from "react";
import type { CreateAvailable } from "../interfaces/Available.interface";
import { useCreateAvailable } from "../hook/useAvailable";
import { buildAvailabilityPayload } from "../utils/availabilitySchedule";
import AvailabilityForm from "./AvailabilityForm";

interface AddModalProps {
  open: boolean;
  handleClose: () => void;
}

const emptyForm = (): CreateAvailable => ({
  busId: "", routeId: "", departureTerminalId: "", arrivalTerminalId: "",
  departureTime: "", arrivalTime: "", durationMinutes: "",
  startDate: "", endDate: "", price: 0,
});

export default function AddModal({ open, handleClose }: AddModalProps) {
  const [form, setForm] = useState<CreateAvailable>(emptyForm);
  const mutation = useCreateAvailable();

  const handleSave = () => {
    const payload = buildAvailabilityPayload(form);
    if (!payload || !payload.busId || !payload.routeId ||
        !payload.departureTerminalId || !payload.arrivalTerminalId ||
        payload.departureTerminalId === payload.arrivalTerminalId ||
        !Number.isFinite(payload.price) || payload.price <= 0) return;
    mutation.mutate(payload, {
      onSuccess: () => {
        setForm(emptyForm());
        handleClose();
      },
    });
  };

  return (
    <AvailabilityForm
      open={open}
      mode="create"
      form={form}
      onChange={(name, value) => {
        setForm((prev) => ({ ...prev, [name]: name === "price" ? Number(value) : value }));
      }}
      onClose={handleClose}
      onSave={handleSave}
      isSaving={mutation.isPending}
    />
  );
}
