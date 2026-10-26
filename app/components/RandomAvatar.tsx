// components/RandomAvatar.tsx
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
    name: string;
    avatar: string | null;
    size?: number; // opcional, default 56
};

// Lista de colores predefinidos
const colors = [
    '#FF6B6B', '#6BCB77', '#4D96FF', '#FFD93D', '#6A4C93',
    '#FFADAD', '#9BF6FF', '#BDB2FF', '#FFDAC1', '#A0C4FF',
    '#FDFFB6', '#CAFFBF', '#FFC6FF', '#FF9F1C', '#2EC4B6',
    '#E71D36', '#FFB5A7', '#D0F4DE', '#B5EAD7', '#C7CEEA',
    '#FFAAA7', '#A8DADC', '#F4A261', '#3D5A80', '#98C1D9',
    '#E0FBFC', '#FFBCBC', '#CDB4DB', '#FFDE7D', '#84A59D',
    '#FF595E', '#1982C4', '#6A0572', '#3C1642', '#0096C7',
    '#8338EC', '#FF006E', '#FFB703', '#FB5607', '#06D6A0',
];

// Mapa en memoria para almacenar colores por nombre
const nameColorMap = new Map<string, string>();

const getColorForName = (name: string) => {
    if (nameColorMap.has(name)) {
        return nameColorMap.get(name)!;
    }
    const color = colors[Math.floor(Math.random() * colors.length)];
    nameColorMap.set(name, color);
    return color;
};

const getInitials = (name: string) => {
    const names = name.trim().split(' ');
    if (names.length >= 2) {
        return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return names[0][0].toUpperCase();
};

export default function RandomAvatar({ name, avatar, size = 56 }: Props) {
    const backgroundColor = getColorForName(name);

    return (
        <View style={[styles.avatar, { backgroundColor, width: size, height: size, borderRadius: size / 2 }]}>
            {avatar ? (
                <Image source={{ uri: avatar }} style={styles.image} />
            ) : (
                <Text style={styles.initials}>{getInitials(name)}</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    avatar: {
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    initials: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
});
