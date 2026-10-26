import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/colors";
import { styles } from "../styles/styles.register";


const InfoBox = () => (
    <View style={styles.infoContainer}>
        <Ionicons
            name="information-circle-outline"
            size={18}
            color={colors.info}
            style={{ marginRight: 8 }}
        />
        <Text style={styles.infoText}>
            Asegúrate de que los documentos estén vigentes, sean claramente visibles y que ingreses correctamente los números de documento.
        </Text>
    </View>
);

export default InfoBox;
