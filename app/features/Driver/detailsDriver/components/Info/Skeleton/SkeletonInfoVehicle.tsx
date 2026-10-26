import { Ionicons } from '@expo/vector-icons';
import { Skeleton } from 'moti/skeleton';
import React from 'react';
import { StyleSheet, View } from 'react-native';

type Props = {
    isLoading: boolean;
};

export function SkeletonInfoVehicle({ isLoading }: Props) {
    if (!isLoading) return null;

    return (
        <View style={styles.section}>
            <Skeleton.Group show >
                <View style={styles.sectionHeader}>
                    <Ionicons name="car-sport" size={22} color="#000" />
                    <Skeleton height={20} width={210} radius={6} colorMode="light" />
                    <View style={styles.viewPhotosButton}>
                        <Skeleton height={18} width={60} radius={4} colorMode="light" />
                    </View>
                </View>

                <View style={styles.detailGrid}>
                    {Array.from({ length: 7 }).map((_, idx) => (
                        <View style={styles.detailItem} key={idx}>
                            <Skeleton height={12} width={50} radius={4} colorMode="light" />
                            <Skeleton height={16} width="70%" radius={4} colorMode="light" />
                        </View>
                    ))}
                </View>
            </Skeleton.Group>
        </View>
    );
}

const styles = StyleSheet.create({
    section: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginHorizontal: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 3,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        justifyContent: 'space-between',
    },
    viewPhotosButton: {
        paddingVertical: 4,
        paddingHorizontal: 8,
    },
    detailGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    detailItem: {
        width: '48%',
        marginBottom: 16,
        display: 'flex',
        gap: '4'
    },
});
