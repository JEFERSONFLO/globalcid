import { Ionicons } from '@expo/vector-icons';

import { router } from 'expo-router';
import React from 'react';
import {
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';
const Header = () => {
    return (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
        </View>

    )
}
const styles = StyleSheet.create({

    header: {
        backgroundColor: 'black',
        padding: 10,
        paddingTop: 10,
        paddingBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 10,
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
        marginLeft: 16,
    },
    backButton: {
        padding: 10,


        borderRadius: 100,
        alignItems: 'center'
    },
})
export default Header