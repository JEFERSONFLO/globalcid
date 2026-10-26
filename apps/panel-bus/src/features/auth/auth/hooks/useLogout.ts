import { useMutation } from "@tanstack/react-query";
import { logoutService } from "../service/logout.service";


export function useLogout() {
  return useMutation({
    mutationFn: logoutService,
    onSuccess: () => {
      window.location.reload();
    },
  });
}