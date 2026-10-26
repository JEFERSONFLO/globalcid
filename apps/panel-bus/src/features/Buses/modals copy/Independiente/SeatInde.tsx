import { Armchair } from "lucide-react";
import { memo, useState, useEffect } from "react";

interface SeatProps {
  seatId: string;
  isSpecial: boolean;
  onToggle: () => void;
  isDriver?: boolean;
  seatLabel?: string;
  onLabelChange?: (seatId: string, label: string) => void;
  existingLabels?: string[];
  isLabelUnique?: (label: string, excludeSeatId?: string) => boolean;
  width?: number; // Nueva prop para controlar el ancho
}

/**
 * Componente de asiento individual
 */
export const SeatInde = memo(
  ({
    seatId,
    isSpecial,
    onToggle,
    isDriver = false,
    seatLabel = "",
    onLabelChange,
    isLabelUnique,
    width = 45, // Valor por defecto
  }: SeatProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [label, setLabel] = useState(seatLabel);
    const [error, setError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // Sincronizar el label cuando cambia la prop
    useEffect(() => {
      setLabel(seatLabel);
    }, [seatLabel]);

    const handleDoubleClick = (event: React.MouseEvent) => {
      event.stopPropagation();
      if (!isDriver) {
        setIsEditing(true);
        setError(false);
        setErrorMessage("");
      }
    };

    const handleLabelChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const newLabel = event.target.value;
      setLabel(newLabel);

      // Validar en tiempo real si el label es único
      if (newLabel.trim() && isLabelUnique) {
        const isUnique = isLabelUnique(newLabel, seatId);
        setError(!isUnique);
        setErrorMessage(isUnique ? "" : "Este número/letra ya está en uso");
      } else {
        setError(false);
        setErrorMessage("");
      }
    };

    const handleLabelBlur = () => {
      if (error) {
        // Si hay error, revertir al valor anterior
        setLabel(seatLabel);
        setError(false);
        setErrorMessage("");
      } else if (onLabelChange) {
        // Solo guardar si no hay error - ahora pasamos seatId y label
        onLabelChange(seatId, label);
      }
      setIsEditing(false);
    };

    const handleKeyPress = (event: React.KeyboardEvent) => {
      if (event.key === 'Enter') {
        if (!error && onLabelChange) {
          onLabelChange(seatId, label);
        }
        setIsEditing(false);
        setError(false);
        setErrorMessage("");
      } else if (event.key === 'Escape') {
        // Revertir cambios al presionar Escape
        setLabel(seatLabel);
        setIsEditing(false);
        setError(false);
        setErrorMessage("");
      }
    };

    const handleClick = (event: React.MouseEvent) => {
      event.stopPropagation();
      if (!isEditing && !isDriver) {
        onToggle();
      }
    };

    const tooltip = error
      ? errorMessage
      : isDriver
        ? "Asiento del conductor"
        : "Doble clic para editar";

    return (
      <div
        title={tooltip}
        aria-label={tooltip}
        role={isDriver ? undefined : "button"}
        tabIndex={isDriver ? undefined : 0}
        style={{ width, height: 45 }}
        className={`relative m-0.5 flex shrink-0 items-center justify-center overflow-hidden rounded
          transition-colors duration-200
          ${isSpecial
            ? isDriver ? "bg-amber-500" : "bg-amber-500 hover:bg-amber-600"
            : isDriver ? "bg-gray-300" : "bg-gray-300 hover:bg-gray-400"}
          ${isDriver ? "cursor-default border-2 border-gray-500" : "cursor-pointer"}`}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || isDriver) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onToggle();
          }
        }}
      >
        {isDriver ? (
          <>
              <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth="1.5"
                              stroke="currentColor"
                              className="h-6 w-6"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M16.712 4.33a9.027 9.027 0 0 1 1.652 1.306c.51.51.944 1.064 1.306 1.652M16.712 4.33l-3.448 4.138m3.448-4.138a9.014 9.014 0 0 0-9.424 0M19.67 7.288l-4.138 3.448m4.138-3.448a9.014 9.014 0 0 1 0 9.424m-4.138-5.976a3.736 3.736 0 0 0-.88-1.388 3.737 3.737 0 0 0-1.388-.88m2.268 2.268a3.765 3.765 0 0 1 0 2.528m-2.268-4.796a3.765 3.765 0 0 0-2.528 0m4.796 4.796c-.181.506-.475.982-.88 1.388a3.736 3.736 0 0 1-1.388.88m2.268-2.268l4.138 3.448m0 0a9.027 9.027 0 0 1-1.306 1.652c-.51.51-1.064.944-1.652 1.306m0 0-3.448-4.138m3.448 4.138a9.014 9.014 0 0 1-9.424 0m5.976-4.138a3.765 3.765 0 0 1-2.528 0m0 0a3.736 3.736 0 0 1-1.388-.88 3.737 3.737 0 0 1-.88-1.388m2.268 2.268L7.288 19.67m0 0a9.024 9.024 0 0 1-1.652-1.306 9.027 9.027 0 0 1-1.306-1.652m0 0l4.138-3.448M4.33 16.712a9.014 9.014 0 0 1 0-9.424m4.138 5.976a3.765 3.765 0 0 1 0-2.528m0 0c.181-.506.475-.982.88-1.388a3.736 3.736 0 0 1 1.388-.88m-2.268 2.268L4.33 7.288m6.406 1.18L7.288 4.33m0 0a9.024 9.024 0 0 0-1.652 1.306A9.025 9.025 0 0 0 4.33 7.288"
                              />
                            </svg>
            {seatLabel && (
              <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white/80 text-[10px] font-bold leading-none text-gray-900">
                {seatLabel}
              </span>
            )}
          </>
        ) : (
          <>
            <Armchair
              aria-hidden="true"
              className={`h-6 w-6 rotate-180 ${isSpecial ? "text-white" : "text-gray-800"}`}
            />
            {isEditing ? (
              <input
                type="text"
                value={label}
                onChange={handleLabelChange}
                onBlur={handleLabelBlur}
                onKeyDown={handleKeyPress}
                maxLength={3}
                autoFocus
                aria-label={`Etiqueta del asiento ${seatId}`}
                aria-invalid={error}
                className={`absolute left-1/2 top-1/2 w-[30px] -translate-x-1/2 -translate-y-1/2 rounded-sm
                  border px-px py-0.5 text-center text-[10px] leading-tight outline-none
                  ${error
                    ? "border-red-500 bg-red-50 text-red-900 focus:ring-1 focus:ring-red-500"
                    : "border-gray-300 bg-white/90 text-gray-900 focus:ring-1 focus:ring-blue-500"}`}
                onClick={(event) => event.stopPropagation()}
                onDoubleClick={(event) => event.stopPropagation()}
              />
            ) : (
              seatLabel && (
                <span
                  className={`absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full
                    text-[10px] font-bold leading-none
                    ${isSpecial
                      ? "border border-white/50 bg-black/30 text-white"
                      : "bg-white/80 text-gray-900"}`}
                >
                  {seatLabel}
                </span>
              )
            )}
          </>
        )}
      </div>
    );
  }
);

SeatInde.displayName = "Seat";