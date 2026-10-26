import React, { ReactNode } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from '@/theme/colors';

interface OptionItem {
    label: string;
    icon?: ReactNode; // Aquí recibimos un componente de ícono
    onPress: () => void;
}

interface OptionsModalProps {
    visible: boolean;
    onClose: () => void;
    title?: string;
    options: OptionItem[];
}

const OptionsModal: React.FC<OptionsModalProps> = ({ visible, onClose, title, options }) => {
    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    {title && <Text style={styles.modalTitle}>{title}</Text>}

                    {options.map((option, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.optionButton}
                            onPress={option.onPress}
                        >
                            {option.icon && (
                                <View style={styles.optionIcon}>
                                    {option.icon}
                                </View>
                            )}
                            <Text style={styles.optionText}>{option.label}</Text>
                        </TouchableOpacity>
                    ))}

                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={onClose}
                    >
                        <Text style={styles.cancelButtonText}>Cancelar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalContent: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        alignItems: "center",
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 20,
        color: colors.text,
    },
    optionButton: {
        flexDirection: "row",
        alignItems: "center",
        padding: 15,
        width: "100%",
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    optionIcon: {
        marginRight: 15,
    },
    optionText: {
        fontSize: 16,
        color: colors.text,
    },
    cancelButton: {
        padding: 15,
        width: "100%",
        alignItems: "center",
        marginTop: 10,
    },
    cancelButtonText: {
        fontSize: 16,
        color: colors.error,
        fontWeight: "bold",
    },
});

export default OptionsModal;
