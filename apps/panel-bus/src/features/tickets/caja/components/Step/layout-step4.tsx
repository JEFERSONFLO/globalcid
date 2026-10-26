import { useEffect, useRef, useMemo } from "react";
import { useTheme } from "@mui/material";
import type { BusAvailabilityResponse } from "../../interface/busAvailability";

interface LayoutAsientosProps {
  data: BusAvailabilityResponse;
  seleccionarAsiento: (seatId: string, seatName: string) => void;
  asientosSeleccionados: string[];
}

export const LayoutAsientos = ({
  data,
  seleccionarAsiento,
  asientosSeleccionados,
}: LayoutAsientosProps) => {
  const theme = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);

  const floors = data.bus.svgLayout?.floors || [];

  if (floors.length === 0) return <p>Layout no definido</p>;

  // Crear un mapa: svgElementId (como "seat-1") -> BusSeat
  const seatMap = useMemo(() => {
    const map = new Map();

    // Paso 1: Crear un mapa de UUID (de SvgFloorSeat.id) -> svgElementId (de SvgFloorSeat.svgSeatId)
    const uuidToSvgElementId = new Map();
    floors.forEach((floor) => {
      (floor.seats || []).forEach((svgSeat) => {
        uuidToSvgElementId.set(svgSeat.id, svgSeat.svgSeatId);
      });
    });

    // Paso 2: Recorrer bus.seats y conectar usando el UUID
    data.bus.seats.forEach((busSeat) => {
      const svgElementId = uuidToSvgElementId.get(busSeat.svgSeatId);
      if (svgElementId) {
        map.set(svgElementId, busSeat);
      } else {
        console.warn(
          `No se encontró elemento SVG para el asiento con UUID: ${busSeat.svgSeatId}`,
        );
      }
    });

    console.log("Mapa creado con", map.size, "asientos");
    return map;
  }, [data.bus.seats, floors]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const svgs = container.querySelectorAll("svg");
    if (svgs.length === 0) return;

    // MODIFICAR WIDTH Y HEIGHT DEL SVG DIRECTAMENTE A 500
    svgs.forEach((svg) => {
      svg.setAttribute("width", "500");
      svg.setAttribute("height", "500");
      svg.style.width = "500px";
      svg.style.height = "500px";
    });

    if (seatMap.size === 0) {
      console.warn("seatMap está vacío");
      return;
    }

    svgs.forEach((svg) => {
      seatMap.forEach((seat, svgElementId) => {
        // Buscar por el ID del elemento SVG (ej: "seat-1")
        const seatPath = svg.querySelector(
          `#${svgElementId}`,
        ) as SVGElement | null;

        if (!seatPath) return;

        seatPath.style.cursor = "pointer";

        if (asientosSeleccionados.includes(seat.id)) {
          seatPath.setAttribute("fill", "#4caf50");
        } else if (seat.bookingStatus === "RESERVED") {
          seatPath.setAttribute("fill", "#f44336");
        } else {
          seatPath.setAttribute("fill", "#2196f3");
        }

        const seatGroup = seatPath.closest("g");
        if (seatGroup) {
          const textElement = seatGroup.querySelector("text");
          if (textElement) {
            const tspan = textElement.querySelector("tspan");
            if (tspan) {
              tspan.textContent = seat.name;
            } else {
              textElement.textContent = seat.name;
            }
          }
        }
      });
    });
  }, [seatMap, asientosSeleccionados]);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as Element;
    const seatPath = target.closest('path[id^="seat-"]') as Element | null;

    if (!seatPath) return;

    const svgElementId = seatPath.getAttribute("id");
    if (!svgElementId) return;

    const seat = seatMap.get(svgElementId);
    if (!seat) {
      console.warn(`Asiento no encontrado para ID: ${svgElementId}`);
      return;
    }

    if (seat.bookingStatus === "RESERVED") return;

    seleccionarAsiento(seat.id, seat.name);
  };

  return (
    <div className="">
      <div
        className="p-6 rounded-xl select-none flex  justify-center"
        style={{
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <div ref={containerRef} onClick={handleClick}>
          {floors.map((floor, index) => (
            <div
              key={floor.id}
              dangerouslySetInnerHTML={{ __html: floor.svgMarkup }}
              className="mb-6"
              style={{ marginBottom: index !== floors.length - 1 ? "2rem" : 0 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
