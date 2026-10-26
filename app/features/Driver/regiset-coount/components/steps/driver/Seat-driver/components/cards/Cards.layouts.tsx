import { LayoutResponse } from "@/features/Driver/layouts/types/layout";
import { colors } from "@/theme/colors";
import { Check, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { styles } from "../../styles/card.styles.component";
import ModelModal, { SeatData } from "../modals/ModelModal";

interface CardLyoutProps {
    layout: LayoutResponse[] | undefined;
    setSelectedModel: (id: string | null) => void;
    setSeats: (seat: SeatData[]) => void;
}

const CardLyout = ({ setSelectedModel, layout, setSeats }: CardLyoutProps) => {
    const [isModelModalVisible, setIsModelModalVisible] = useState(false);
    const [selectedSvg, setSelectedSvg] = useState<string | null>(null);
    const [selectedTitle, setSelectedTitle] = useState<string>("");

    const [selectedLayoutId, setSelectedLayoutId] = useState<string | null>(null);

    if (!layout || layout.length === 0) return null;

    const handleOpenModal = (svgMarkup: string, title: string) => {
        setSelectedSvg(svgMarkup);
        setSelectedTitle(title);
        setIsModelModalVisible(true);
    };

    const handleSelectLayout = (id: string) => {
        const newSelectedId = selectedLayoutId === id ? null : id;
        setSelectedLayoutId(newSelectedId);
        if (setSelectedModel) setSelectedModel(newSelectedId);
    };

    return (
        <>
            {layout.map((item) => (
                <View key={item.id} style={styles.card}>
                    {/* Header */}
                    <View style={styles.viewTitle}>
                        <Text style={styles.title}>{item.name}</Text>

                        <TouchableOpacity onPress={() => handleSelectLayout(item.id)}>
                            {selectedLayoutId === item.id ? (
                                <Check color={colors.primary} />
                            ) : (
                                <ChevronRight />
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* SVG */}
                    {item.floors?.[0]?.svgMarkup && (
                        <TouchableOpacity
                            onPress={() =>
                                handleOpenModal(item.floors[0].svgMarkup, item.name)
                            }
                        >
                            <View style={styles.contentSvg}>
                                <SvgXml
                                    xml={item.floors[0].svgMarkup}
                                    width={120}
                                    height={120}
                                />
                            </View>
                        </TouchableOpacity>
                    )}

                    {/* Detalles */}
                    <View style={styles.contentDetails}>
                        <View style={styles.detailsColumn}>
                            <Text style={styles.detailText}>Piso: {item.floor}</Text>
                            <Text style={styles.detailText}>
                                Tipo: {item.vehicleTypes}
                            </Text>
                        </View>
                    </View>

                    {/* Descripción */}
                    <Text style={styles.description}>{item.description}</Text>
                </View>
            ))}

            {/* MODAL */}
            <ModelModal
                visible={isModelModalVisible}
                onClose={() => setIsModelModalVisible(false)}
                svgMarkup={selectedSvg || ""}
                title={selectedTitle}
                onChangeSeats={(data) => setSeats(data)} // 👈 AQUÍ RECIBES TODO
            />
        </>
    );
};

export default CardLyout;