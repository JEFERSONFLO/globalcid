import type { LucideProps } from "lucide-react-native";
import * as LucideIcons from "lucide-react-native";
import React, { type JSX } from "react";

/**
 * Retorna un componente de ícono de Lucide a partir del nombre del servicio
 * @param iconName nombre del icono en formato backend (ej: 'wifi_icon', 'snowflake_icon')
 * @param size tamaño opcional del ícono (default 20)
 * @returns JSX.Element
 */
export const getServiceIcon = (
  iconName?: string | null,
  size: number = 20
): JSX.Element => {
  const key =
    iconName
      ?.replace(/_icon$/, "")
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join("") + "Icon";

  const IconComponent = key
    ? (LucideIcons[
      key as keyof typeof LucideIcons
    ] as React.ForwardRefExoticComponent<
      LucideProps & React.RefAttributes<SVGSVGElement>
    >)
    : null;

  if (IconComponent) return <IconComponent size={size} />;

  return <LucideIcons.HelpCircle size={size} />;
};
