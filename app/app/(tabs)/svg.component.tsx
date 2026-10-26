    import { useSeatsVehicleV2 } from "@/features/Driver/detailsDriver/hooks/useSeats";
import { XMLParser } from "fast-xml-parser";
import { memo, useCallback, useMemo } from "react";
import { Alert, View } from "react-native";
import Svg, {
    G,
    Path,
    Rect,
    Text as SvgText,
} from "react-native-svg";

    /* =======================
    Tipos API
    ======================= */

    type SeatApi = {
        id: string;
        name: string;
        svgSeatId: string;
        key_svg: string;
        isAvailable: boolean;
    };

    type SvgLayout = {
        id: string;
        svgMarkup: string;
    };

    type SeatsResponse = {
        seats: SeatApi[];
        svgLayout: SvgLayout;
    };

    /* =======================
    Tipos SVG
    ======================= */

    type SvgNode = {
        [key: string]: any;
    };

    /* =======================
    Renderer recursivo
    ======================= */

    const renderNode = (
        node: SvgNode,
        seatMap: Map<string, SeatApi>,
        onPress: (seat: SeatApi) => void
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
                                {renderNode(el, seatMap, onPress)}
                            </G>
                        );

                    case "path": {
                        const seat = id ? seatMap.get(id) : undefined;

                        return (
                            <Path
                                key={`${key}-${index}-${i}`}
                                d={el.d}
                                fill={
                                    seat
                                        ? seat.isAvailable
                                            ? "green"
                                            : "gray"
                                        : el.fill || "black"
                                }
                                stroke="transparent"   // mejora el touch
                                strokeWidth={10}       // área táctil
                                pointerEvents="auto"
                                onPress={
                                    seat ? () => onPress(seat) : undefined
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
                        return renderNode(el, seatMap, onPress);
                }
            });
        });
    };

    /* =======================
    Component
    ======================= */

    export default memo(function AppF() {
        const { seats, loading, errorMessage } =
            useSeatsVehicleV2("d7ca3e6e-c8ba-482f-ad27-170c814bfd45") as {
                seats: SeatsResponse | null;
                loading: boolean;
                errorMessage?: string;
            };

        const parser = useMemo(
            () =>
                new XMLParser({
                    ignoreAttributes: false,
                    attributeNamePrefix: "",
                }),
            []
        );

        const parsedSvg = useMemo<SvgNode | null>(() => {
            if (!seats?.svgLayout?.svgMarkup) return null;

            try {
                return parser.parse(seats.svgLayout.svgMarkup);
            } catch {
                return null;
            }
        }, [seats, parser]);

        const seatMap = useMemo<Map<string, SeatApi>>(() => {
            const map = new Map<string, SeatApi>();

            seats?.seats?.forEach((s) => {
                map.set(s.key_svg, s);
            });

            return map;
        }, [seats]);

        const handleSeatPress = useCallback((seat: SeatApi) => {
            Alert.alert("Seat ID", seat.id);
        }, []);

        if (!parsedSvg?.svg) return null;

        const { viewBox } = parsedSvg.svg;

        return (
            <View style={{ flex: 1 }}>
                <Svg
                    width={300}
                    height={500}
                    viewBox={viewBox || "0 0 100 100"}
                >
                    {renderNode(parsedSvg.svg, seatMap, handleSeatPress)}
                </Svg>
            </View>
        );
    });