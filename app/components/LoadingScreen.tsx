// components/LoadingScreen.tsx
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

export default function LoadingScreen() {
    const [fillProgress] = useState(new Animated.Value(0));

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(fillProgress, {
                    toValue: 1,
                    duration: 2000,
                    useNativeDriver: false,
                }),
                Animated.timing(fillProgress, {
                    toValue: 0,
                    duration: 2000,
                    useNativeDriver: false,
                }),
            ])
        ).start();
    }, []);

    const iconColor = fillProgress.interpolate({
        inputRange: [0, 1],
        outputRange: ['rgba(0,0,0,0.1)', 'rgba(0,0,0,1)'],
    });

    return (
        <View style={styles.container}>
            <Animated.View style={{ opacity: fillProgress }}>
                <Ionicons name="car-sport" size={45} color="black" />
                <Animated.View
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: '#000',
                        opacity: Animated.subtract(1, fillProgress),
                    }}
                />
            </Animated.View>
            <Text style={styles.text}>Cargando...</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#ffffff',
    },
    text: {
        marginTop: 16,
        fontSize: 16,
        color: '#000',
    },
});