import React from "react";
import { ActivityIndicator, Modal, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/seat/styles";


type Props = {
    visible: boolean;
    onCancel: () => void;
};

export default function WaitingModal({ visible, onCancel }: Props) {
    return (
        <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <ActivityIndicator size="large" color="#000" />
                    <Text style={styles.modalText}>Esperando respuesta del conductor</Text>
                    <Text style={styles.modalSubText}>
                        Por favor espera mientras buscamos un conductor disponible
                    </Text>
                    <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                        <Text style={styles.cancelButtonText}>Cancelar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}
