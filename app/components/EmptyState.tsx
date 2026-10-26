import { colors } from '@/theme/colors';
import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import {
    Image,
    ImageSourcePropType,
    StyleProp,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle
} from 'react-native';

interface EmptyStateProps {
    /** Icono a mostrar (nombre del icono de MaterialIcons) */
    iconName?: keyof typeof MaterialIcons.glyphMap;
    /** O usar una imagen personalizada (prioridad sobre iconName) */
    imageSource?: ImageSourcePropType;
    /** Tamaño del icono */
    iconSize?: number;
    /** Color del icono */
    iconColor?: string;
    /** Título principal */
    title?: string;
    /** Descripción o subtítulo */
    description?: string;
    /** Texto del botón principal (opcional) */
    buttonText?: string;
    /** Texto del botón secundario (opcional) */
    secondaryButtonText?: string;
    /** Función a ejecutar al presionar el botón principal */
    onButtonPress?: () => void;
    /** Función a ejecutar al presionar el botón secundario */
    onSecondaryButtonPress?: () => void;
    /** Estilos personalizados para el contenedor */
    containerStyle?: StyleProp<ViewStyle>;
    /** Estilos personalizados para el icono */
    iconStyle?: StyleProp<ViewStyle>;
    /** Estilos personalizados para el título */
    titleStyle?: StyleProp<TextStyle>;
    /** Estilos personalizados para la descripción */
    descriptionStyle?: StyleProp<TextStyle>;
    /** Estilos personalizados para el botón principal */
    buttonStyle?: StyleProp<ViewStyle>;
    /** Estilos personalizados para el texto del botón principal */
    buttonTextStyle?: StyleProp<TextStyle>;
    /** Estilos personalizados para el botón secundario */
    secondaryButtonStyle?: StyleProp<ViewStyle>;
    /** Estilos personalizados para el texto del botón secundario */
    secondaryButtonTextStyle?: StyleProp<TextStyle>;
    /** Mostrar el componente centrado verticalmente */
    centered?: boolean;
    /** Padding horizontal del contenedor */
    paddingHorizontal?: number;
    /** Padding vertical del contenedor */
    paddingVertical?: number;
    /** Altura mínima del contenedor */
    minHeight?: number;
    /** Ancho máximo del contenido */
    maxWidth?: number;
    /** Variante de diseño */
    variant?: 'default' | 'compact' | 'detailed';
    /** Mostrar icono con fondo circular */
    withIconBackground?: boolean;
    /** Color de fondo del icono */
    iconBackgroundColor?: string;
    /** Tamaño del contenedor del icono */
    iconContainerSize?: number;
}

const EmptyState: React.FC<EmptyStateProps> = ({
    iconName = 'search-off',
    imageSource,
    iconSize = 72,
    iconColor = colors.muted,
    title,
    description,
    buttonText,
    secondaryButtonText,
    onButtonPress,
    onSecondaryButtonPress,
    containerStyle,
    iconStyle,
    titleStyle,
    descriptionStyle,
    buttonStyle,
    buttonTextStyle,
    secondaryButtonStyle,
    secondaryButtonTextStyle,
    centered = true,
    paddingHorizontal = 24,
    paddingVertical = 32,
    minHeight = 280,
    maxWidth = 320,
    variant = 'default',
    withIconBackground = true,
    iconBackgroundColor = colors.light + '40', // 40 = 25% opacity en hex
    iconContainerSize = 100,
}) => {
    const isCompact = variant === 'compact';
    const isDetailed = variant === 'detailed';

    return (
        <View
            style={[
                styles.container,
                centered && styles.centered,
                {
                    paddingHorizontal,
                    paddingVertical,
                    minHeight
                },
                containerStyle,
            ]}
        >
            <View style={[styles.contentWrapper, { maxWidth }]}>
                {/* Icono/Imagen */}
                {imageSource ? (
                    <View style={[
                        styles.imageContainer,
                        withIconBackground && styles.iconWithBackground,
                        withIconBackground && {
                            backgroundColor: iconBackgroundColor,
                            width: iconContainerSize,
                            height: iconContainerSize,
                            borderRadius: iconContainerSize / 2,
                        },
                        iconStyle,
                    ]}>
                        <Image
                            source={imageSource}
                            style={[
                                styles.image,
                                { width: iconSize, height: iconSize }
                            ]}
                            resizeMode="contain"
                        />
                    </View>
                ) : (
                    <View style={[
                        styles.iconContainer,
                        withIconBackground && styles.iconWithBackground,
                        withIconBackground && {
                            backgroundColor: iconBackgroundColor,
                            width: iconContainerSize,
                            height: iconContainerSize,
                            borderRadius: iconContainerSize / 2,
                        },
                        iconStyle,
                    ]}>
                        <MaterialIcons
                            name={iconName}
                            size={isCompact ? iconSize * 0.8 : iconSize}
                            color={iconColor}
                        />
                    </View>
                )}

                {/* Contenido de texto */}
                {(title || description) && (
                    <View style={styles.textContainer}>
                        {title && (
                            <Text style={[
                                styles.title,
                                isCompact && styles.compactTitle,
                                isDetailed && styles.detailedTitle,
                                titleStyle,
                            ]}>
                                {title}
                            </Text>
                        )}

                        {description && (
                            <Text style={[
                                styles.description,
                                isCompact && styles.compactDescription,
                                isDetailed && styles.detailedDescription,
                                descriptionStyle,
                            ]}>
                                {description}
                            </Text>
                        )}
                    </View>
                )}

                {/* Botones */}
                {(buttonText || secondaryButtonText) && (
                    <View style={styles.buttonsContainer}>
                        {buttonText && onButtonPress && (
                            <TouchableOpacity
                                style={[
                                    styles.button,
                                    isCompact && styles.compactButton,
                                    buttonStyle,
                                ]}
                                onPress={onButtonPress}
                                activeOpacity={0.7}
                            >
                                <Text style={[
                                    styles.buttonText,
                                    buttonTextStyle,
                                ]}>
                                    {buttonText}
                                </Text>
                            </TouchableOpacity>
                        )}

                        {secondaryButtonText && onSecondaryButtonPress && (
                            <TouchableOpacity
                                style={[
                                    styles.secondaryButton,
                                    isCompact && styles.compactSecondaryButton,
                                    secondaryButtonStyle,
                                ]}
                                onPress={onSecondaryButtonPress}
                                activeOpacity={0.7}
                            >
                                <Text style={[
                                    styles.secondaryButtonText,
                                    secondaryButtonTextStyle,
                                ]}>
                                    {secondaryButtonText}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    centered: {
        flex: 1,
    },
    contentWrapper: {
        width: '100%',
        alignItems: 'center',
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    imageContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    image: {
        tintColor: colors.muted,
    },
    iconWithBackground: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    textContainer: {
        marginBottom: 24,
        alignItems: 'center',
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
        textAlign: 'center',
        marginBottom: 8,
        letterSpacing: -0.2,
    },
    compactTitle: {
        fontSize: 18,
        marginBottom: 6,
    },
    detailedTitle: {
        fontSize: 22,
        fontWeight: '800',
        marginBottom: 12,
    },
    description: {
        fontSize: 16,
        color: colors.muted,
        textAlign: 'center',
        lineHeight: 24,
    },
    compactDescription: {
        fontSize: 14,
        lineHeight: 20,
    },
    detailedDescription: {
        fontSize: 17,
        lineHeight: 26,
        color: colors.text + 'CC', // 80% opacity
    },
    buttonsContainer: {
        width: '100%',
        gap: 12,
    },
    button: {
        backgroundColor: colors.primary,
        paddingHorizontal: 32,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    compactButton: {
        paddingVertical: 12,
        paddingHorizontal: 28,
    },
    buttonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 0.2,
    },
    secondaryButton: {
        backgroundColor: 'transparent',
        paddingHorizontal: 32,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    compactSecondaryButton: {
        paddingVertical: 12,
        paddingHorizontal: 28,
    },
    secondaryButtonText: {
        color: colors.text,
        fontSize: 16,
        fontWeight: '500',
    },
});

export default EmptyState;