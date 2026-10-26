import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";

import { useUpdateUserMe } from "./useUpdateUserMe";
import { useUserMe } from "./useUserMe";

function getInitials(firstName?: string, lastName?: string) {
  const firstInitial = firstName?.trim()?.[0] || "";
  const lastInitial = lastName?.trim()?.[0] || "";
  return (firstInitial + lastInitial).toUpperCase();
}

// Generar color estable a partir del nombre completo
function getRandomColor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return `hsl(${hash % 360}, 60%, 60%)`;
}

export function useAvatarPicker() {
  const { data } = useUserMe();
  const { mutate: updateAvatar, loading: loadingAvatar } = useUpdateUserMe();

  const [profileImage, setProfileImage] = useState<string>("");

  const [showPhotoModal, setShowPhotoModal] = useState(false);

  useEffect(() => {
    if (data?.avatar) {
      setProfileImage(data.avatar);
    }
  }, [data?.avatar]);

  const handlePhotoOption = async (option: "upload" | "take" | "remove") => {
    setShowPhotoModal(false);

    try {
      let result: ImagePicker.ImagePickerResult;

      if (option === "upload") {
        const { granted } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!granted) {
          alert("Se requiere permiso para acceder a la galería.");
          return;
        }

        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images", "videos"],
          allowsEditing: true,
          aspect: [8, 10],
          quality: 1,
          base64: true,
        });
      } else if (option === "take") {
        const { granted } = await ImagePicker.requestCameraPermissionsAsync();
        if (!granted) {
          alert("Se requiere permiso para acceder a la cámara.");
          return;
        }

        result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.3,
          base64: true,
        });
      } else if (option === "remove") {
        setProfileImage("");
        return;
      } else {
        return;
      }

      if (!result.canceled && result.assets?.length) {
        const uri = result.assets[0].uri;

        setProfileImage(uri);
        await updateAvatar({ avatar: uri });
      }
    } catch (error) {
      console.error("Error al seleccionar imagen:", error);
      alert("Hubo un error al intentar seleccionar la imagen.");
    }
  };
  const initials = getInitials(data?.first_name, data?.last_name);
  const avatarBgColor = getRandomColor(
    `${data?.first_name ?? ""} ${data?.last_name ?? ""}`
  );
  return {
    profileImage,
    setProfileImage,
    showPhotoModal,
    setShowPhotoModal,
    handlePhotoOption,
    loadingAvatar,
    initials,
    avatarBgColor,
  };
}
