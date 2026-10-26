// components/payments/PurchaseSummary.tsx
import React from "react";
import { Text, View } from "react-native";
import { styles } from "../styles/styles.payments";


interface Props {
    selectedPkg: any;
}

const PurchaseSummary: React.FC<Props> = ({ selectedPkg }) => {
    if (!selectedPkg) return null;

    return (
        <View style={styles.summaryCard} >
            <Text style={styles.summaryTitle}> Resumen de compra </Text>

            < View style={styles.summaryRow} >
                <Text style={styles.summaryText}> Paquete: </Text>
                < Text style={styles.summaryValue} >
                    {selectedPkg.finalCredits} créditos
                </Text>
            </View>

            {selectedPkg.activeOffer?.bonusCredits > 0 && (
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryText}> Bonificación: </Text>
                    <Text style={[styles.summaryValue, styles.bonusText]}>
                        + {selectedPkg.activeOffer.bonusCredits} créditos
                    </Text>
                </View>
            )}


            <View style={[styles.summaryRow, styles.summaryTotal]}>
                <Text style={styles.summaryText}> Total créditos: </Text>
                < Text style={[styles.summaryValue, styles.totalCredits]} >
                    {selectedPkg.finalCredits}
                </Text>
            </View>

            < View style={styles.summaryRow} >
                <Text style={styles.summaryText}> Precio base: </Text>
                < Text style={styles.summaryValue} >
                    S / {selectedPkg.basePrice.toFixed(2)}
                </Text>
            </View>

            < View style={[styles.summaryRow, styles.summaryFinal]} >
                <Text style={[styles.summaryText, styles.finalText]}>
                    Total a pagar:
                </Text>
                < Text style={[styles.summaryValue, styles.finalPrice]} >
                    S / {selectedPkg.finalPrice.toFixed(2)}
                </Text>
            </View>
        </View>
    );
};

export default PurchaseSummary;
