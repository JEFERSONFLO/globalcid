import { useMutation } from "@tanstack/react-query";
import { SunatSearchUserService } from "../services/sunat/sunat.service";

export const useSunatSearchUser = () => {
    return useMutation({
        mutationFn: SunatSearchUserService,
    });
};