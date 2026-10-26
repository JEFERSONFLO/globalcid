// components/packages/NormalPackageCard.tsx
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { CreditPackage } from "../../interfaces/CreditPackage.interface";
import { styles } from "../../styles/styles.payments";

interface NormalPackageCardProps {
    pkg: CreditPackage;
    isSelected: boolean;
    setSelectedPackage: (id: string) => void;
}

const NormalPackageCard: React.FC<NormalPackageCardProps> = ({
    pkg,
    isSelected,
    setSelectedPackage,
}) => {
    return (
        <TouchableOpacity
            style={[styles.packageCard, isSelected && styles.packageCardActive]}
            onPress={() => setSelectedPackage(pkg.id)}
            activeOpacity={0.8}
        >
            <Text style={styles.packageName}>{pkg.name}</Text>
            <Text style={styles.packageCredits}>{pkg.finalCredits} créditos</Text>

            <View style={styles.priceContainer}>
                <Text style={styles.packagePrice}>S/ {pkg.finalPrice.toFixed(2)}</Text>
            </View>

            <View style={styles.creditPriceContainer}>
                <Text style={styles.creditPriceText}>
                    Precio por crédito: S/{" "}
                    {(pkg.finalPrice / pkg.finalCredits).toFixed(4)}
                </Text>
            </View>

            {isSelected && (
                <View style={styles.packageSelectedIndicator}>
                    <Text style={styles.selectedText}>SELECCIONADO</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

export default NormalPackageCard;
