import { api } from "@/services/axiosInstance";
import { handleApiError } from "@/utils/error";
import { UseDataUpdate } from "../types/user.update.dto";

export const Me = async () => {
  try {
    const response = await api.get("/user/me");
    return response.data;
  } catch (error: any) {
    handleApiError(error);
  }
};
export const logout = async () => {
  try {
    const response = await api.post("/logout");
    return response.data;
  } catch (error: any) {
    handleApiError(error);
  }
};
export const updateUserMe = async (data: UseDataUpdate) => {
  try {
    const formData = new FormData();

    if (data.dni) formData.append("dni", data.dni);
    if (data.first_name) formData.append("first_name", data.first_name);
    if (data.last_name) formData.append("last_name", data.last_name);
    if (data.phone) formData.append("phone", data.phone);
    if (data.email) formData.append("email", data.email);

    if (data.avatar) {
      const localUri = data.avatar;
      const filename = localUri.split("/").pop() || "avatar.jpg";
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image`;

      const file = {
        uri: localUri,
        name: filename,
        type,
      };

      formData.append("avatar", file as any);
    }

    const response = await api.patch("/user/me/update", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error: any) {
    handleApiError(error);
  }
};
