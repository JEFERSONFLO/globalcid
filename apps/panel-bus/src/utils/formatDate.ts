type FormatDateType = "time" | "date" | "datetime" | "relative";

export const formatDate = (
  date: string | Date,
  format: FormatDateType = "relative"
) => {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  if (Number.isNaN(dateObj.getTime())) {
    return "";
  }

  const formatter = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("es-PE", {
      timeZone: "America/Lima",
      ...options,
    }).format(dateObj);

  switch (format) {
    case "time":
      return formatter({
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

    case "date":
      return formatter({
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
      });

    case "datetime":
      return formatter({
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

    case "relative":
    default: {
      const now = new Date();
      const diffInHours =
        (now.getTime() - dateObj.getTime()) / (1000 * 60 * 60);

      if (diffInHours < 24) {
        return formatter({
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });
      }

      if (diffInHours < 48) {
        return "Ayer";
      }

      return formatter({
        day: "2-digit",
        month: "short",
      });
    }
  }
};

export const formatDateNoti = (dateInput: string | Date) => {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const now = new Date();

  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 24) {
    // Mostrar solo la hora (ej. "23:15")
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } else if (diffInHours < 48) {
    return "Ayer";
  } else {
    // Mostrar día y mes abreviado (ej. "7 nov")
    return date.toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
    });
  }
};
export const formatDateForDisplay = (dateString: string) => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("es-PE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};
