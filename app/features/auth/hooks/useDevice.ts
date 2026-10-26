import { useMutation } from "@tanstack/react-query";
import { DeviceInfo, getDeviceInfo } from "../service/device.service";


export const useDeviceInfo = () => {
    return useMutation({
        mutationFn: (data: DeviceInfo) => getDeviceInfo(data),
    });
};
