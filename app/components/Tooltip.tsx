import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
    Platform,
    StyleProp,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle
} from 'react-native';

type TooltipPosition =
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | 'top-left'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-right'
    | 'center';

type TooltipProps = {
    content: string;
    iconSize?: number;
    iconColor?: string;
    activeColor?: string;
    inactiveColor?: string;
    isActive?: boolean;
    width?: number;
    duration?: number;
    showIcon?: boolean;
    backgroundColor?: string;
    textColor?: string;
    position?: TooltipPosition;
    customStyle?: StyleProp<ViewStyle>;
};

const Tooltip: React.FC<TooltipProps> = ({
    content,
    iconSize = 20,
    iconColor,
    activeColor = '#fff',
    inactiveColor = '#000',
    isActive,
    width = 200,
    duration = 1500,
    showIcon = true,
    backgroundColor = 'rgba(30, 30, 30, 0.9)',
    textColor = '#fff',
    position = 'top',
    customStyle
}) => {
    // ⛔ Evita renderizar en iOS
    if (Platform.OS !== 'android') return null;

    const [visible, setVisible] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const getIconColor = () => {
        if (iconColor) return iconColor;
        return isActive ? activeColor : inactiveColor;
    };

    const showTooltip = () => {
        setVisible(true);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setVisible(false);
        }, duration);
    };

    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const getPositionStyles = (): ViewStyle => {
        const baseStyles: ViewStyle = {
            position: 'absolute',
            zIndex: 99999,
            margin: 8,
        };

        switch (position) {
            case 'top':
                return { ...baseStyles, bottom: '100%', left: 0, right: 0, alignItems: 'center' };
            case 'bottom':
                return { ...baseStyles, top: '100%', left: 0, right: 0, alignItems: 'center' };
            case 'left':
                return { ...baseStyles, right: '100%', top: 0, bottom: 0, justifyContent: 'center' };
            case 'right':
                return { ...baseStyles, left: '100%', top: 0, bottom: 0, justifyContent: 'center' };
            case 'top-left':
                return { ...baseStyles, bottom: '100%', right: 0 };
            case 'top-right':
                return { ...baseStyles, bottom: '100%', left: 0 };
            case 'bottom-left':
                return { ...baseStyles, top: '100%', right: 0 };
            case 'bottom-right':
                return { ...baseStyles, top: '100%', left: 0 };
            case 'center':
                return {
                    ...baseStyles,
                    bottom: '50%',
                    left: 0,
                    right: 0,
                    alignItems: 'center',
                    transform: [{ translateY: 20 }],
                };
            default:
                return { ...baseStyles, bottom: '100%', left: 0, right: 0, alignItems: 'center' };
        }
    };

    const getArrowStyles = (): ViewStyle => {
        const common: ViewStyle = {
            borderLeftWidth: 8,
            borderRightWidth: 8,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
        };

        switch (position) {
            case 'top':
            case 'top-left':
            case 'top-right':
            case 'center':
                return {
                    ...common,
                    top: '100%',
                    left: position === 'top-left' ? 15 : position === 'top-right' ? undefined : '50%',
                    right: position === 'top-right' ? 15 : undefined,
                    marginLeft: position === 'top' || position === 'center' ? -8 : undefined,
                    borderTopColor: backgroundColor,
                    borderTopWidth: 8,
                    borderBottomWidth: 0,
                } as ViewStyle;
            case 'bottom':
            case 'bottom-left':
            case 'bottom-right':
                return {
                    ...common,
                    bottom: '100%',
                    left: position === 'bottom-left' ? 15 : position === 'bottom-right' ? undefined : '50%',
                    right: position === 'bottom-right' ? 15 : undefined,
                    marginLeft: position === 'bottom' ? -8 : undefined,
                    borderBottomColor: backgroundColor,
                    borderBottomWidth: 8,
                    borderTopWidth: 0,
                } as ViewStyle;
            case 'left':
                return {
                    left: '100%',
                    top: '50%',
                    marginTop: -8,
                    borderLeftColor: backgroundColor,
                    borderLeftWidth: 8,
                    borderTopWidth: 8,
                    borderBottomWidth: 8,
                    borderTopColor: 'transparent',
                    borderBottomColor: 'transparent',
                    borderRightWidth: 0,
                };
            case 'right':
                return {
                    right: '100%',
                    top: '50%',
                    marginTop: -8,
                    borderRightColor: backgroundColor,
                    borderRightWidth: 8,
                    borderTopWidth: 8,
                    borderBottomWidth: 8,
                    borderTopColor: 'transparent',
                    borderBottomColor: 'transparent',
                    borderLeftWidth: 0,
                };
            default:
                return {
                    top: '100%',
                    left: '50%',
                    marginLeft: -8,
                    borderTopColor: backgroundColor,
                    borderTopWidth: 8,
                    borderLeftWidth: 8,
                    borderRightWidth: 8,
                    borderLeftColor: 'transparent',
                    borderRightColor: 'transparent',
                    borderBottomWidth: 0,
                };
        }
    };

    if (!showIcon) return null;

    return (
        <View style={styles.wrapper}>
            <TouchableOpacity
                onPress={showTooltip}
                activeOpacity={0.8}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
                <Ionicons
                    name="information-circle-outline"
                    size={iconSize}
                    color={getIconColor()}
                />
            </TouchableOpacity>

            {visible && (
                <View style={[styles.tooltipOuterContainer, getPositionStyles(), customStyle]}>
                    <View
                        style={[
                            styles.tooltip,
                            {
                                width,
                                backgroundColor,
                                ...Platform.select({
                                    ios: {
                                        shadowColor: '#000',
                                        shadowOffset: { width: 0, height: 4 },
                                        shadowOpacity: 0.3,
                                        shadowRadius: 4,
                                    },
                                    android: {
                                        elevation: 6,
                                    },
                                }),
                            },
                        ]}
                    >
                        <Text style={[styles.tooltipText, { color: textColor }]}>{content}</Text>
                    </View>
                    <View style={[styles.tooltipArrow, getArrowStyles()]} />

                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 6,
        zIndex: 20
    },
    tooltipOuterContainer: {
        // Posición dinámica
        zIndex: 20
    },
    tooltip: {
        borderRadius: 8,
        padding: 12, zIndex: 20
    },
    tooltipText: {
        fontSize: 13,
        lineHeight: 18,
        textAlign: 'center', zIndex: 20
    },
    tooltipArrow: {
        position: 'absolute',
        width: 0,
        height: 0, zIndex: 20
        // Se asignan dinámicamente
    },
});

export default Tooltip;
