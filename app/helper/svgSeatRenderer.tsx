import { colors } from "@/theme/colors";
import React from "react";
import {
    G,
    Path,
    Rect,
    Text as SvgText,
} from "react-native-svg";

export type SeatApi = {
    id: string;
    name: string;
    svgSeatId: string;
    key_svg: string;
    isAvailable: boolean;
};

export type SvgNode = {
    [key: string]: any;
};

type ToggleFn = (
    id: string,
    index: number,
    isAvailable: boolean
) => void;

export const renderSvgNode = (
    node: SvgNode,
    seatMap: Map<string, SeatApi>,
    selectedSeats: string[],
    toggleSeatSelection: ToggleFn
): React.ReactNode => {
    if (!node) return null;

    return Object.entries(node).map(([key, value], index) => {
        if (typeof value !== "object") return null;

        const elements = Array.isArray(value) ? value : [value];

        return elements.map((el, i) => {
            const id = el.id as string | undefined;

            switch (key) {
                case "g":
                    return (
                        <G key={`${key}-${index}-${i}`}>
                            {renderSvgNode(
                                el,
                                seatMap,
                                selectedSeats,
                                toggleSeatSelection
                            )}
                        </G>
                    );

                case "path": {
                    const seat = id ? seatMap.get(id) : undefined;

                    const isSelected =
                        seat && selectedSeats.includes(seat.id);

                    return (
                        <Path
                            key={`${key}-${index}-${i}`}
                            d={el.d}
                            fill={
                                seat
                                    ? !seat.isAvailable
                                        ? colors.error
                                        : isSelected
                                            ? "#4ADE80" // seleccionado
                                            : colors.primary
                                    : el.fill || "black"
                            }
                            stroke="transparent"
                            strokeWidth={10}
                            pointerEvents="auto"
                            onPress={
                                seat
                                    ? () =>
                                        toggleSeatSelection(
                                            seat.id,
                                            i,
                                            seat.isAvailable
                                        )
                                    : undefined
                            }
                        />
                    );
                }

                case "rect":
                    return (
                        <Rect
                            key={`${key}-${index}-${i}`}
                            x={Number(el.x)}
                            y={Number(el.y)}
                            width={Number(el.width)}
                            height={Number(el.height)}
                            rx={Number(el.rx)}
                            fill={el.fill}
                        />
                    );

                case "text":
                    return (
                        <SvgText
                            key={`${key}-${index}-${i}`}
                            x={Number(el.tspan?.x)}
                            y={Number(el.tspan?.y)}
                            fontSize={Number(el["font-size"]) || 4}
                            fill={el.fill || "black"}
                        >
                            {el.tspan?.["#text"] || ""}
                        </SvgText>
                    );

                default:
                    return renderSvgNode(
                        el,
                        seatMap,
                        selectedSeats,
                        toggleSeatSelection
                    );
            }
        });
    });
};