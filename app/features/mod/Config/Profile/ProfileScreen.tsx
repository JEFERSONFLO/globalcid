import { colors } from "@/theme/colors";
import React from "react";
import { Text, View, StyleSheet } from "react-native"

export default function ProfileScreen() {
    return (
        <View>
            <Text style={style.text}>Profile</Text>
        </View>
    )
}


const style = StyleSheet.create({
    text: {
        color: colors.text
    }


})