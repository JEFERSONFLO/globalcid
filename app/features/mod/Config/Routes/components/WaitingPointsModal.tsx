import React, { useEffect, useState } from "react";
import {
    Modal,
    SafeAreaView,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Assignpoint, GetPoint } from "../service/routes.service";
import { AssignPointDto, Points } from "../types/routes.type";
import { Route, WaitingPoint } from "../types/waitingPoint";
import { styles } from "./WaitingPointsModal.styles";
import { colors } from "@/theme/colors";


type Props = {
    visible: boolean;
    route: Route | null;
    onClose: () => void;
};

export default function WaitingPointsModal({ visible, route, onClose }: Props) {
    const [waitingPoints, setWaitingPoints] = useState<WaitingPoint[]>([]);
    const [newPointName, setNewPointName] = useState("");
    const [newPointAddress, setNewPointAddress] = useState("");
    const [selectedPointType, setSelectedPointType] = useState<
        "origin" | "destination"
    >("origin");
    const [editingPoint, setEditingPoint] = useState<WaitingPoint | null>(null);

    const canAddPointType = (type: "origin" | "destination") => {
        if (editingPoint && editingPoint.type === type) return true;
        return !waitingPoints.some((p) => p.type === type);
    };

    const resetForm = () => {
        setNewPointName("");
        setNewPointAddress("");
        setSelectedPointType("origin");
        setEditingPoint(null);
    };

    const onAddOrEditPoint = async () => {
        if (!route) return;
        if (!newPointName.trim() || !newPointAddress.trim()) return;

        const payload: AssignPointDto = {
            id: route.id,
            originStreetName:
                selectedPointType === "origin" ? newPointName.trim() : "",
            originAddress:
                selectedPointType === "origin" ? newPointAddress.trim() : "",
            destinationStreetName:
                selectedPointType === "destination" ? newPointName.trim() : "",
            destinationAddress:
                selectedPointType === "destination" ? newPointAddress.trim() : "",
        };

        try {
            await Assignpoint(payload);
            await fetchPoints(); // recargar puntos
            resetForm();
        } catch (error) {
            console.error("Error agregando punto:", error);
        }
    };

    const onEditPoint = (point: WaitingPoint) => {
        setEditingPoint(point);
        setNewPointName(point.name);
        setNewPointAddress(point.address);
        setSelectedPointType(point.type);
    };

    const fetchPoints = async () => {
        if (!route) return;
        try {
            const data: Points = await GetPoint(route.id);

            const points: WaitingPoint[] = [];
            if (data.originAddress && data.originStreetName) {
                points.push({
                    id: `${route.id}-origin`,
                    name: data.originStreetName,
                    address: data.originAddress,
                    type: "origin",
                    routeId: route.id,
                });
            }
            if (data.destinationAddress && data.destinationStreetName) {
                points.push({
                    id: `${route.id}-destination`,
                    name: data.destinationStreetName,
                    address: data.destinationAddress,
                    type: "destination",
                    routeId: route.id,
                });
            }

            setWaitingPoints(points);
        } catch (error) {
            console.error("Error cargando puntos:", error);
        }
    };

    useEffect(() => {
        if (visible && route) {
            fetchPoints();
        }
    }, [visible, route]);

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
            <SafeAreaView style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                        Puntos de Espera - {route?.name || "Sin ruta"}
                    </Text>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Text style={styles.closeButtonText}>✕</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalContent}>
                    <View style={styles.limitsInfo}>
                        <Text style={styles.limitsTitle}>Límites de Puntos</Text>
                        <Text style={styles.limitsText}>
                            • Solo 1 punto de origen permitido{"\n"}• Solo 1 punto de destino
                            permitido
                        </Text>
                    </View>

                    <View style={styles.addPointSection}>
                        <Text style={styles.sectionTitle}>
                            {editingPoint ? "Editar Punto" : "Agregar Nuevo Punto"}
                        </Text>

                        <TextInput
                            style={styles.textInput}
                            placeholder="Nombre del punto"
                            placeholderTextColor={colors.muted}
                            value={newPointName}
                            onChangeText={setNewPointName}
                        />

                        <TextInput
                            style={[styles.textInput, styles.textArea]}
                            placeholder="Dirección completa" placeholderTextColor={colors.muted}
                            value={newPointAddress}
                            onChangeText={setNewPointAddress}
                            multiline
                            numberOfLines={3}
                        />

                        <View style={styles.typeSelector}>
                            <Text style={styles.typeLabel}>Tipo de punto:</Text>
                            <View style={styles.typeButtons}>
                                {["origin", "destination"].map((type) => (
                                    <TouchableOpacity
                                        key={type}
                                        style={[
                                            styles.typeButton,
                                            selectedPointType === type &&
                                            styles.typeButtonSelected,
                                            !canAddPointType(type as "origin" | "destination") &&
                                            styles.typeButtonDisabled,
                                        ]}
                                        onPress={() =>
                                            setSelectedPointType(type as "origin" | "destination")
                                        }
                                        disabled={
                                            !canAddPointType(type as "origin" | "destination")
                                        }
                                    >
                                        <Text
                                            style={[
                                                styles.typeButtonText,
                                                selectedPointType === type &&
                                                styles.typeButtonTextSelected,
                                                !canAddPointType(type as "origin" | "destination") &&
                                                styles.typeButtonTextDisabled,
                                            ]}
                                        >
                                            {type === "origin" ? "Origen" : "Destino"}{" "}
                                            {!canAddPointType(type as "origin" | "destination") &&
                                                "(Límite)"}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[
                                styles.addButton,
                                (!newPointName.trim() ||
                                    !newPointAddress.trim() ||
                                    !canAddPointType(selectedPointType)) &&
                                styles.addButtonDisabled,
                            ]}
                            onPress={onAddOrEditPoint}
                            disabled={
                                !newPointName.trim() ||
                                !newPointAddress.trim() ||
                                !canAddPointType(selectedPointType)
                            }
                        >
                            <Text style={styles.addButtonText}>
                                {editingPoint
                                    ? "Guardar Cambios"
                                    : !canAddPointType(selectedPointType)
                                        ? "Límite Alcanzado"
                                        : "Agregar Punto"}
                            </Text>
                        </TouchableOpacity>

                        {editingPoint && (
                            <TouchableOpacity
                                style={[
                                    styles.addButton,
                                    { backgroundColor: "gray", marginTop: 10 },
                                ]}
                                onPress={resetForm}
                            >
                                <Text style={styles.addButtonText}>Cancelar Edición</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <View style={styles.pointsListSection}>
                        <Text style={styles.sectionTitle}>
                            Puntos de Espera Existentes ({waitingPoints.length}/2)
                        </Text>

                        {waitingPoints.length === 0 ? (
                            <Text style={styles.noPointsText}>
                                No hay puntos de espera configurados
                            </Text>
                        ) : (
                            waitingPoints.map((point) => (
                                <View key={point.id} style={styles.pointItem}>
                                    <View style={styles.pointInfo}>
                                        <View style={styles.pointHeader}>
                                            <Text style={styles.pointName}>{point.name}</Text>
                                            <View
                                                style={[
                                                    styles.pointTypeBadge,
                                                    point.type === "origin"
                                                        ? styles.originBadge
                                                        : styles.destinationBadge,
                                                ]}
                                            >
                                                <Text style={styles.pointTypeText}>
                                                    {point.type === "origin"
                                                        ? "Origen"
                                                        : "Destino"}
                                                </Text>
                                            </View>
                                        </View>
                                        <Text style={styles.pointAddress}>
                                            {point.address}
                                        </Text>
                                    </View>

                                    <TouchableOpacity
                                        style={styles.deletePointButton}
                                        onPress={() => onEditPoint(point)}
                                    >
                                        <Text style={{ color: "#007bff", fontWeight: "600" }}>
                                            Editar
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            ))
                        )}
                    </View>
                </ScrollView>
            </SafeAreaView>
        </Modal>
    );
}
