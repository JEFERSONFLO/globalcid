import { useMutation } from "@tanstack/react-query";
import { validateRuc, type dtoVlidate, type RucResponse } from "../services/validateruc.service";

export const useValidateRuc = () => {
    return useMutation<RucResponse, unknown, dtoVlidate>({
        mutationFn: (payload: dtoVlidate) => validateRuc(payload),
    });
};
