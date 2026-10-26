import type { BusAvailability, CreateAvailable } from "../interfaces/Available.interface";
import AvailabilityForm from "./AvailabilityForm";

interface AcctionsModalProps {
  open: boolean;
  handleClose: () => void;
  editing?: BusAvailability | null;
  form: CreateAvailable;
  handleSelectChange: (name: keyof CreateAvailable, value: string) => void;
  handleTextChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleNumberChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSave: () => void;
  isSaving?: boolean;
}

export default function AcctionsModal({
  open, handleClose, editing, form, handleSelectChange, handleSave, isSaving = false,
}: AcctionsModalProps) {
  return (
    <AvailabilityForm
      open={open}
      mode="edit"
      editing={editing}
      form={form}
      onChange={handleSelectChange}
      onClose={handleClose}
      onSave={handleSave}
      isSaving={isSaving}
    />
  );
}
