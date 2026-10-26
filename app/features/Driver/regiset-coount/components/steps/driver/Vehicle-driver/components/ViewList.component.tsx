import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { styles } from "../styles/Step3.styles.component";

export type VehicleType = {
    id: string
    name: string
    icon: string
    description: string
    defaultFloors: string
}

interface ViewListComponentProps {
    isSmallScreen: any
    vehicleTypes: VehicleType[]
    selectedVehicleType: string | null
    handleVehicleTypeSelect: (typeId: string) => void
}

export const ViewListComponent = ({ isSmallScreen, vehicleTypes, selectedVehicleType, handleVehicleTypeSelect }: ViewListComponentProps) => {

    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={isSmallScreen ? { padding: 12 } : {}}
            >
                {/* Selector de tipo de vehículo */}
                <View style={styles.vehicleTypeContainer}>
                    {vehicleTypes.map((type) => (
                        <TouchableOpacity
                            key={type.id}
                            style={[
                                styles.vehicleTypeButton,
                                selectedVehicleType === type.id &&
                                styles.vehicleTypeButtonSelected,
                                isSmallScreen && { padding: 12 },
                            ]}
                            onPress={() => handleVehicleTypeSelect(type.id)}
                        >
                            <View
                                style={[
                                    styles.vehicleTypeIconContainer,
                                    isSmallScreen && {
                                        width: 40,
                                        height: 40,
                                        borderRadius: 20,
                                    },
                                ]}
                            >
                                <Ionicons
                                    name={type.icon as any}
                                    size={isSmallScreen ? 20 : 24}
                                    color={
                                        selectedVehicleType === type.id
                                            ? colors.white
                                            : colors.primary
                                    }
                                />
                            </View>
                            <Text
                                style={[
                                    styles.vehicleTypeName,
                                    selectedVehicleType === type.id &&
                                    styles.vehicleTypeNameSelected,
                                    isSmallScreen && { fontSize: 16 },
                                ]}
                            >
                                {type.name}
                            </Text>
                            <Text
                                style={[
                                    styles.vehicleTypeDescription,
                                    isSmallScreen && { fontSize: 12 },
                                ]}
                            >
                                {type.description}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </View>
    )
}
