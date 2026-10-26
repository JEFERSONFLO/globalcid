import { colors } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import {
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { Bus } from "../../types/Bus.type";

interface ModalsBusProps {
    photosModalVisible: boolean;
    closePhotosModal: () => void;
    busImages: string[];
    selectedBus: Bus | null;
}

const ModalsBus = ({
    photosModalVisible,
    closePhotosModal,
    busImages,
    selectedBus,
}: ModalsBusProps) => {
    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={photosModalVisible}
            onRequestClose={closePhotosModal}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Fotos del {selectedBus?.type}</Text>
                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={closePhotosModal}
                        >
                            <MaterialIcons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        style={styles.photosContainer}
                        contentContainerStyle={styles.photosContent}
                        showsVerticalScrollIndicator={true}
                    >
                        {busImages.map((image, index) => (
                            <View key={index} style={styles.photoItem}>
                                <Image
                                    source={{ uri: image }}
                                    style={styles.photoImage}
                                    resizeMode="cover"
                                />
                                <Text style={styles.photoLabel}>Vista {index + 1}</Text>
                            </View>
                        ))}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

export default ModalsBus;

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.8)",
    },
    modalContent: {
        flex: 1,
        backgroundColor: colors.white,
    },
    safeArea: {
        flex: 1,
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.text,
        flex: 1,
    },
    closeButton: {
        padding: 4,
    },
    photosContainer: {
        flex: 1,
    },
    photosContent: {
        padding: 16,
        paddingBottom: 32,
    },
    photoItem: {
        marginBottom: 16,
    },
    photoImage: {
        width: "100%",
        height: 200,
        borderRadius: 12,
    },
    photoLabel: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "center",
        marginTop: 8,
    },
});
