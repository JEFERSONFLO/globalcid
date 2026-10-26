import React from "react";
import { View, Text } from "react-native";
import { styles } from "../styles/styles.register";


type ProgressProps = {
    completed: number;
    total: number;
};

const Progress = ({ completed, total }: ProgressProps) => (
    <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
            {completed} de {total} documentos completos
        </Text>
        <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(completed / total) * 100}%` }]} />
        </View>
    </View>
);

export default Progress;
