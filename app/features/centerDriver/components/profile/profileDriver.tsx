import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React from "react";

import { Image, ScrollView, Text, View } from "react-native";
import { Driver } from "../../interface/profile.interface";
import { styles } from "../../styles/centerdriver.styles";
import { colors } from "@/theme/colors";
interface ProfileDriverProps {
    profile: Driver;
}
const StarRating = ({ rating }: { rating: number }) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
        stars.push(
            <Ionicons
                key={i}
                name={
                    i <= Math.floor(rating)
                        ? "star"
                        : i - rating < 1
                            ? "star-half"
                            : "star-outline"
                }
                size={20}
                color="#FFD700"
            />
        );
    }
    return (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
            {stars}
            <Text style={{ marginLeft: 5 }}>({rating.toFixed(1)})</Text>
        </View>
    );
};
const ProfileDriver: React.FC<ProfileDriverProps> = ({ profile }) => {
    return (
        <>
            <ScrollView contentContainerStyle={styles.profileContent}>
                <View style={styles.profileHeader}>
                    <View style={styles.profileAvatar}>
                        {profile?.avatar ? (
                            <Image
                                source={{ uri: profile.avatar }}
                                style={styles.profilePhoto}
                            />
                        ) : (
                            <Ionicons name="person" size={80} color={colors.primary} />
                        )}
                    </View>

                    <Text style={styles.profileName}>
                        {profile?.first_name} {profile?.last_name}
                    </Text>

                    <View>
                        <StarRating rating={profile?.starRating || 0} />
                    </View>
                </View>

                <View style={styles.profileSection}>
                    <Text style={styles.sectionTitle}>Información del Vehículo</Text>
                    <View style={styles.infoItem}>
                        <Ionicons name="car" size={20} color="#666" />
                        <Text style={styles.infoText}>
                            {profile?.driverProfile.vehicles[0]?.brand}{" "}
                            {profile?.driverProfile.vehicles[0]?.model}{" "}
                            {profile?.driverProfile.vehicles[0]?.year}
                        </Text>
                    </View>
                    <View style={styles.infoItem}>
                        <MaterialIcons name="confirmation-number" size={20} color="#666" />
                        <Text style={styles.infoText}>
                            {profile?.driverProfile.vehicles[0]?.plate}
                        </Text>
                    </View>
                </View>

                <View style={styles.profileSection}>
                    <Text style={styles.sectionTitle}>Estadísticas</Text>
                    <View style={styles.statsContainer}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>156</Text>
                            <Text style={styles.statLabel}>Viajes</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>4.8</Text>
                            <Text style={styles.statLabel}>Rating</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>98%</Text>
                            <Text style={styles.statLabel}>Puntualidad</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </>
    );
};

export default ProfileDriver;
