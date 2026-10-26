type TimeConversion = "toHours" | "toMinutes" | "toText";

export const convertTime = (
    value: number | string,
    type: TimeConversion
): number | string => {
    const time = Number(value);

    if (isNaN(time)) return "";

    switch (type) {
        case "toHours":
            return time / 60;

        case "toMinutes":
            return time * 60;

        case "toText": {
            const hours = Math.floor(time / 60);
            const minutes = time % 60;

            if (hours > 0 && minutes > 0) {
                return `${hours} h ${minutes} min`;
            }

            if (hours > 0) {
                return `${hours} h`;
            }

            return `${minutes} min`;
        }
    }
};