import { RNFile } from "../hooks/useUploadPhoto";

export const uploadPhoto = async (files: RNFile[]) => {
    void files;
    throw new Error(
        "Este cargador heredado no forma parte del registro activo. Usa PhotoService con phofile y type.",
    );
};
