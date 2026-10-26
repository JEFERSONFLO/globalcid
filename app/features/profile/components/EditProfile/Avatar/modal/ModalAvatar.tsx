import { colors } from '@/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native';
interface ModalAvatarProps {
    showPhotoModal: boolean;
    setShowPhotoModal: (value: boolean) => void;
    handlePhotoOption: (option: 'upload' | 'take' | 'remove') => void;
    profileImage: string;
}

export default function ModalAvatar({
    showPhotoModal,
    setShowPhotoModal,
    handlePhotoOption,
    profileImage,
}: ModalAvatarProps) {

    return (
        <Modal
            visible={showPhotoModal}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setShowPhotoModal(false)}
        >
            <TouchableWithoutFeedback onPress={() => setShowPhotoModal(false)}>
                <View style={styles.modalOverlay} />
            </TouchableWithoutFeedback>

            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Cambiar foto de perfil</Text>

                    <TouchableOpacity
                        style={styles.modalOption}
                        onPress={() => handlePhotoOption('upload')}
                    >
                        <Ionicons name="image-outline" size={24} color="#000" />
                        <Text style={styles.modalOptionText}>Subir desde galería</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.modalOption}
                        onPress={() => handlePhotoOption('take')}
                    >
                        <Ionicons name="camera-outline" size={24} color="#000" />
                        <Text style={styles.modalOptionText}>Tomar una foto</Text>
                    </TouchableOpacity>

                    {profileImage && (
                        <TouchableOpacity
                            style={[styles.modalOption, styles.modalOptionDanger]}
                            onPress={() => handlePhotoOption('remove')}
                        >
                            <Ionicons name="trash-outline" size={24} color="#FF3B30" />
                            <Text style={[styles.modalOptionText, styles.modalOptionTextDanger]}>Eliminar foto</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        style={styles.modalCancel}
                        onPress={() => setShowPhotoModal(false)}
                    >
                        <Text style={styles.modalCancelText}>Cancelar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>


    )
}
const styles = StyleSheet.create({
    // Estilos para el modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        padding: 20,
        paddingBottom: 30,
    },
    modalContent: {
        width: '100%',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 20,
        textAlign: 'center',
        color: colors.text,
    },
    modalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    modalOptionText: {
        fontSize: 16,
        marginLeft: 12,
        color: colors.text,
    },
    modalOptionDanger: {
        borderBottomWidth: 0,
    },
    modalOptionTextDanger: {
        color: colors.error,
    },
    modalCancel: {
        marginTop: 16,
        padding: 16,
        alignItems: 'center',
        backgroundColor: colors.light,
        borderRadius: 12,
    },
    modalCancelText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.info,
    },
})