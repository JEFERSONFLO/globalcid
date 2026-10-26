/* /Subjecttocompany/list/buses */

import { api } from "../../../services/axiosInstance";
import type { BusSeatResponse } from "../types/Seat.type";


export const FetchSeats = async (busId: string): Promise<BusSeatResponse> => {
    try {
        const response = await api.get(`/Subjecttocompany/seats/${busId}`);
        console.log('data de los asientos: ', response.data)
        return response.data;
    } catch (error) {
        console.error("Error fetchSeats:", error);
        throw error;
    }
};
