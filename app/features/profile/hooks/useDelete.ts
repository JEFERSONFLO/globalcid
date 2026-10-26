import { useMutation } from "@tanstack/react-query";
import { DeleteAccount, ValidateDeleteAccount } from "../service/account.service";


export const useDeleteAccount = () => {
    return useMutation({
        mutationFn: DeleteAccount,
        onSuccess: (data) => {
            console.log(data.message);
        },
        onError: (error: any) => {
            console.error(error);
        },
    });
};
export const useValidateDeleteAccount = () => {
    return useMutation({
        mutationFn: (code: string) => ValidateDeleteAccount(code),
        onSuccess: (data) => {
            console.log(data.message);
        },
        onError: (error: any) => {
            console.error(error);
        },
    });
};