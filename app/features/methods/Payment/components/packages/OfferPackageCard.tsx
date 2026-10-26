// components/packages/OfferPackageCard.tsx
import { format } from "date-fns";
import { es } from "date-fns/locale";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { CreditPackage } from "../../interfaces/CreditPackage.interface";
import { styles } from "../../styles/styles.payments";

interface OfferPackageCardProps {
    pkg: CreditPackage;
    isSelected: boolean;
    setSelectedPackage: (id: string) => void;
    showOfferDetails: (pkg: CreditPackage) => void;
}

const OfferPackageCard: React.FC<OfferPackageCardProps> = ({
    pkg,
    isSelected,
    setSelectedPackage,
    showOfferDetails,
}) => {
    const absoluteSaving = pkg.basePrice - pkg.finalPrice;
    const percentageSaving =
        ((pkg.basePrice - pkg.finalPrice) / pkg.basePrice) * 100;

    const formatDate = (date: string) =>
        format(new Date(date), "dd MMM yyyy", { locale: es });

    return (
        <TouchableOpacity
            style={[
                styles.packageCard,
                isSelected && styles.packageCardActive,
            ]}
            onPress={() => setSelectedPackage(pkg.id)}
            onLongPress={() => showOfferDetails(pkg)}
            activeOpacity={0.8}
        >
            {/* Badge */}
            <View style={styles.offerBadge}>
                <Text style={styles.offerBadgeText}>
                    {pkg.offerType === "bonus" && "BONUS"}
                    {pkg.offerType === "discount" && `-${pkg.activeOffer?.discountPct}%`}
                    {pkg.offerType === "mixed" && "OFERTA ESPECIAL"}
                </Text>
            </View>

            <Text style={styles.packageName}>{pkg.name}</Text>
            <Text style={styles.baseCredits}>{pkg.baseCredits} créditos</Text>
            <Text style={styles.packageCredits}>{pkg.finalCredits} créditos</Text>

            {pkg.activeOffer?.bonusCredits ? (
                <View style={styles.bonusContainer}>
                    <Text style={styles.bonusText}>
                        + {pkg.activeOffer?.bonusCredits} créditos extra
                    </Text>
                </View>
            ) : null}

            <View style={styles.priceContainer}>
                {pkg.activeOffer?.discountPct ? (
                    <>
                        <Text style={styles.packageOldPrice}>
                            S/ {pkg.basePrice.toFixed(2)}
                        </Text>
                        <Text style={styles.packagePrice}>
                            S/ {pkg.finalPrice.toFixed(2)}
                        </Text>
                        <View style={styles.savingsBadge}>
                            <Text style={styles.savingsText}>
                                Ahorras S/ {absoluteSaving.toFixed(2)} (
                                {percentageSaving.toFixed(0)}%)
                            </Text>
                        </View>
                    </>
                ) : (
                    <Text style={styles.packagePrice}>
                        S/ {pkg.finalPrice.toFixed(2)}
                    </Text>
                )}
            </View>

            <View style={styles.offerInfo}>
                <Text style={styles.offerValidText}>
                    Oferta válida hasta: {formatDate(pkg.activeOffer!.validTo)}
                </Text>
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

export default OfferPackageCard;
