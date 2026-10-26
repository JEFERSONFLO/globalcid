import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

type CardOptionsProps = {
  trips: string;
  cars: string;
};

export default function CardOptions({ trips, cars }: CardOptionsProps) {
  return (
    <View style={styles.cardOption}>
      <Image
        source={require('../assets/images/destination.png')}
        style={{ width: 42, height: 42 }}
      />
      <Text style={styles.titleCard}>{trips}</Text>
      <View style={styles.textsCard}>
        <View style={styles.circleCard}></View>
        <Text style={styles.subtitleCard}>{cars}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardOption: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    gap: 8,
    padding: 24,
    borderRadius: 16,
    backgroundColor: '#fff',
    width: 160,
    height: 160,
    aspectRatio: 1 / 1,
    zIndex:10
  },
  titleCard: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: 'semibold',
    color: '#000',
  },
  textsCard: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circleCard: {
    width: 6,
    height: 6,
    borderRadius: 9999,
    backgroundColor: '#089f1a',
  },
  subtitleCard: {
    fontSize: 14,
    fontWeight: 'semibold',
    color: '#666',
  },
});
