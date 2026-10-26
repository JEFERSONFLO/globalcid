import { colors } from "@/theme/colors";
import { useEffect, useRef } from "react";
import { Animated, TouchableOpacity } from "react-native";

type Props = {
    onClose?: () => void;
    children: React.ReactNode;
};

export default function NotificationWrapper({ onClose, children }: Props) {
    const slideAnim = useRef(new Animated.Value(-100)).current;
    const fadeAnim = useRef(new Animated.Value(1)).current;

    const handleClose = () => {
        Animated.timing(slideAnim, {
            toValue: -100,
            duration: 300,
            useNativeDriver: true,
        }).start();

        setTimeout(() => {
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 150,
                useNativeDriver: true,
            }).start(() => {
                if (onClose) onClose();
            });
        }, 150);
    };

    useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start();

        const timeout = setTimeout(() => handleClose(), 4000);
        return () => clearTimeout(timeout);
    }, []);

    return (
        <Animated.View
            style={{
                position: "absolute",
                top: 40,
                left: "2%",
                transform: [{ translateY: slideAnim }],
                opacity: fadeAnim,
                backgroundColor: colors.dark,
                padding: 12,
                zIndex: 9999,
                elevation: 10,
                width: "95%",
                borderRadius: 8,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
                borderWidth: 1,
                borderColor: colors.primary,
            }}
        >
            <TouchableOpacity onPress={handleClose} style={{ width: "100%" }}>
                {children}
            </TouchableOpacity>
        </Animated.View>
    );
}
