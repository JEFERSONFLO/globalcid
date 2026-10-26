import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
    Dimensions,
    Image,
    Modal,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native';

import Header from '@/components/Header';
import { useVehiclePhotos } from '@/features/passenger/panel/ride/hook/useVehiclePhotos';
import { TypePhoto, VehicleResponse } from '@/features/passenger/panel/ride/service/tripdetails.service';

// Mapeo de tipos de foto a español
const photoTypeMap: Record<TypePhoto, string> = {
    FRONT: 'Frontal',
    BACK: 'Trasera',
    LEFT_SIDE: 'Lado izquierdo',
    RIGHT_SIDE: 'Lado derecho',
    DASHBOARD: 'Tablero',
    FRONT_SEATS: 'Asientos delanteros',
    REAR_SEATS: 'Asientos traseros',
    LICENSE_PLATE: 'Placa'
};

export default function CarGalleryScreen() {
    const { vehicleId } = useLocalSearchParams();

    const [selectedImage, setSelectedImage] = useState<VehicleResponse | null>(null);
    const [modalVisible, setModalVisible] = useState(false);

    // Hook sin auto-refresh, recibiendo vehicleId
    const { data: vehiclePhotos, refreshing, refresh } = useVehiclePhotos(vehicleId as string);

    const openImage = (photo: VehicleResponse) => {
        setSelectedImage(photo);
        setModalVisible(true);
    };

    const closeImage = () => {
        setModalVisible(false);
        setSelectedImage(null);
    };

    return (
        <View style={styles.container}>
            <Header title='Fotos del vehículo' />
            <ScrollView
                contentContainerStyle={[
                    styles.galleryContainer,
                    vehiclePhotos.length === 0 && styles.emptyContainer
                ]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={refresh}
                        tintColor="#000"
                    />
                }
            >
                {vehiclePhotos.length > 0 ? (
                    vehiclePhotos.map((photo) => (
                        <TouchableOpacity
                            key={photo.id}
                            style={styles.photoContainer}
                            onPress={() => openImage(photo)}
                            activeOpacity={0.8}
                        >
                            <Image
                                source={photo.url ? { uri: photo.url } : require('../../../../assets/images/frontal.png')}
                                style={styles.photoImage}
                                resizeMode="cover"
                            />
                            <Text style={styles.photoDescription}>
                                {photoTypeMap[photo.type] || photo.description}
                            </Text>
                        </TouchableOpacity>
                    ))
                ) : (
                    <View style={styles.emptyState}>
                        <Ionicons name="images-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>No hay fotos disponibles</Text>
                        <Text style={styles.emptySubtext}>
                            No se encontraron imágenes para este vehículo
                        </Text>
                    </View>
                )}
            </ScrollView>

            <Modal
                visible={modalVisible}
                transparent
                onRequestClose={closeImage}
            >
                <TouchableWithoutFeedback onPress={closeImage}>
                    <View style={styles.modalOverlay}>
                        {selectedImage && (
                            <View style={styles.modalContent}>
                                <Image
                                    source={selectedImage.url ? { uri: selectedImage.url } : require('../../../../assets/images/frontal.png')}
                                    style={styles.enlargedImage}
                                    resizeMode="contain"
                                />
                                <Text style={styles.enlargedDescription}>
                                    {photoTypeMap[selectedImage.type] || selectedImage.description}
                                </Text>
                            </View>
                        )}
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
}

const { width, height } = Dimensions.get('window');
const imageWidth = width - 32;
const imageHeight = imageWidth * 0.6;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#000', borderBottomWidth: 0.5, borderBottomColor: '#ffffff20' },
    backButton: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '600', color: '#fff', letterSpacing: 0.5 },
    headerSpacer: { width: 24 },
    galleryContainer: { padding: 16, paddingBottom: 24 },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    photoContainer: { marginBottom: 20 },
    photoImage: { width: imageWidth, height: imageHeight, borderRadius: 8, backgroundColor: '#00000005', borderWidth: 1, borderColor: '#00000010' },
    photoDescription: { marginTop: 8, fontSize: 14, color: '#00000080', paddingHorizontal: 4 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.9)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { width: width - 40, alignItems: 'center' },
    enlargedImage: { width: width - 40, height: height - 200 },
    enlargedDescription: { marginTop: 16, fontSize: 16, color: '#fff', textAlign: 'center' },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 80
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#666',
        marginTop: 16,
        textAlign: 'center'
    },
    emptySubtext: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
        textAlign: 'center',
        paddingHorizontal: 20
    },
});