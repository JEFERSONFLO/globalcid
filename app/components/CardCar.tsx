import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import RandomAvatar from './RandomAvatar';

type CardCarProps = {
  id?: string;
  title: string;
  subtitle: string;
  range: string;
  avatar: string | null;
  onPress?: () => void;
  isConnected: boolean;
};



export default function CardCar({ isConnected, title, subtitle, range, avatar, onPress }: CardCarProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.cardCar}>
      <View />
      <View style={[styles.logoPlaceholder,]}>
        {avatar ? (
          <Image
            source={{ uri: avatar }}
            style={styles.logoImage}
          />
        ) : (
          <RandomAvatar name={title} avatar={avatar} />
        )}
      </View>

      <View style={styles.textContainer}>
        <Text
          style={styles.titleCard}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {title}
        </Text>

        <View style={styles.textsCard}>
          {isConnected ? (
            <View style={styles.connectedDot} />
          ) : (
            <View style={styles.disconnectedDot} />
          )}
          <Text
            style={styles.subtitleCard}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {subtitle || 'sin destino'}
          </Text>
        </View>
      </View>

      <View style={styles.rangeCar}>
        <Text style={styles.rangeText}>Rango</Text>
        <Text style={styles.rangePrice}>{range}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  logoPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 9999,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  initialsText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  cardCar: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 24,
    borderRadius: 16,
    backgroundColor: '#fff',
    width: '100%',
  },
  textContainer: {
    flex: 1,
    minWidth: 0, // para permitir truncamiento
  },
  titleCard: {
    fontSize: 16,
    fontWeight: 'semibold',
    color: '#000',
    marginBottom: 8,
  },
  textsCard: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subtitleCard: {
    fontSize: 14,
    fontWeight: 'semibold',
    color: '#666',
    flexShrink: 1,
    minWidth: 0,
  },
  rangeCar: {
    marginLeft: 'auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },
  rangeText: {
    fontSize: 14,
    fontWeight: 'semibold',
    color: '#000',
  },
  rangePrice: {
    padding: 10,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: '#000',
    backgroundColor: 'transparent',
    fontSize: 14,
    fontWeight: 'semibold',
    color: '#000',
    minWidth: 60,
    textAlign: 'center',
  },
  connectedDot: {
    width: 16,
    height: 16,
    backgroundColor: 'limegreen',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#fff',
  },
  disconnectedDot: {
    width: 16,
    height: 16,
    backgroundColor: '#ccc',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#fff',
  },
});