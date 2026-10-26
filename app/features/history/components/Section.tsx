// Section.tsx
import React from "react";
import { Text, View } from "react-native";
import { HistoryItem } from "../interface/history.interface";
import { styles } from "../styles/styles.history";
import TripItem from "./TripItem";

interface SectionProps {
    date: string;
    trips: HistoryItem[];
}

const Section = ({ date, trips }: SectionProps) => {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{date}</Text>
            {trips.map((trip, index) => (
                <TripItem key={`${trip.trip.id}-${index}`} item={trip} />
            ))}
        </View>
    );
};

export default Section;
