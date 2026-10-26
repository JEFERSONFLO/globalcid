import { Skeleton } from 'moti/skeleton';
import React from 'react';
import { StyleSheet, View } from 'react-native';

type SkeletonInfoProps = {
    isLoading: boolean;
};

export function SkeletonInfo({ isLoading }: SkeletonInfoProps) {
    if (!isLoading) return null;

    return (
        <View style={styles.profileCard}>
            <Skeleton.Group show={isLoading} >
                <View style={styles.avatarContainer}>
                    <Skeleton width={72} height={72} radius="round" colorMode="light" />
                </View>
                <View style={styles.driverInfo}>
                    <View style={styles.SkeletonName}>
                        <Skeleton height={20} width="60%" radius={4} colorMode="light" />
                    </View>
                    <View style={styles.contentSkeletom} >
                        <View style={styles.Skeleton} >
                            <Skeleton height={16} width={40} radius={4} colorMode="light" />
                        </View>
                        <Skeleton height={16} width={80} radius={4} colorMode="light" />
                    </View>
                </View>
            </Skeleton.Group>
        </View>
    );
}

const styles = StyleSheet.create({
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginHorizontal: 16,
        marginVertical: 8,
        elevation: 4,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
    },
    avatarContainer: {
        marginRight: 12,
    },
    driverInfo: {
        display: 'flex',
        flex: 1,
        flexDirection: 'column',
        columnGap: 10
    },
    contentSkeletom: {
        display: 'flex',
        flexDirection: 'row',
        rowGap: 10
    },
    Skeleton: {
        marginEnd: 10
    },
    SkeletonName: {
        marginBottom: 10
    }
});
