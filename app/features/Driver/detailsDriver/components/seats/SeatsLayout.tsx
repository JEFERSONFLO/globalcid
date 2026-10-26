import { renderSvgNode, SeatApi, SvgNode } from "@/helper/svgSeatRenderer";
import { XMLParser } from "fast-xml-parser";
import React, { useMemo } from "react";
import { View } from "react-native";
import Svg from "react-native-svg";

type SeatResponseV2 = {
    seats: SeatApi[];
    svgLayout: {
        id: string;
        svgMarkup: string;
    };
};

type Props = {
    seatsData: SeatResponseV2;
    selectedSeats: string[];
    toggleSeatSelection: (
        id: string,
        index: number,
        isAvailable: boolean
    ) => void;
};

export default function SeatsLayout({
    seatsData,
    selectedSeats,
    toggleSeatSelection,
}: Props) {
    const parser = useMemo(
        () =>
            new XMLParser({
                ignoreAttributes: false,
                attributeNamePrefix: "",
            }),
        []
    );

    const parsedSvg = useMemo<SvgNode | null>(() => {
        if (!seatsData?.svgLayout?.svgMarkup) return null;

        try {
            return parser.parse(seatsData.svgLayout.svgMarkup);
        } catch {
            return null;
        }
    }, [seatsData, parser]);

    const seatMap = useMemo(() => {
        const map = new Map<string, SeatApi>();
        seatsData?.seats?.forEach((s) => {
            map.set(s.key_svg, s);
        });
        return map;
    }, [seatsData]);

    if (!parsedSvg?.svg) return null;

    const { viewBox } = parsedSvg.svg;

    return (
        <View style={{ flex: 1 }}>
            <Svg width={300} height={500} viewBox={viewBox}>
                {renderSvgNode(
                    parsedSvg.svg,
                    seatMap,
                    selectedSeats,
                    toggleSeatSelection
                )}
            </Svg>
        </View>
    );
}