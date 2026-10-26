import { colors } from '@/theme/colors';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface LoadingStateProps {
  /** Texto a mostrar durante la carga */
  message?: string;
  /** Mensaje secundario o subtítulo */
  subMessage?: string;
  /** Tipo de indicador de carga */
  indicatorType?: 'wave' | 'pulse' | 'bounce' | 'ripple' | 'flip' | 'modern';
  /** Color principal del indicador */
  primaryColor?: string;
  /** Color secundario del indicador */
  secondaryColor?: string;
  /** Tamaño del indicador de carga */
  indicatorSize?: 'small' | 'medium' | 'large' | number;
  /** Estilos personalizados para el contenedor */
  containerStyle?: StyleProp<ViewStyle>;
  /** Estilos personalizados para el indicador */
  indicatorStyle?: StyleProp<ViewStyle>;
  /** Estilos personalizados para el mensaje */
  messageStyle?: StyleProp<TextStyle>;
  /** Estilos personalizados para el sub-mensaje */
  subMessageStyle?: StyleProp<TextStyle>;
  /** Mostrar el componente centrado verticalmente */
  centered?: boolean;
  /** Padding horizontal */
  paddingHorizontal?: number;
  /** Altura mínima del contenedor */
  minHeight?: number;
  /** Ancho máximo del contenido */
  maxWidth?: number;
  /** Oscurecer fondo */
  dimBackground?: boolean;
  /** Mostrar animación de fondo */
  withBackgroundAnimation?: boolean;
  /** Velocidad de animación (1 = normal, 2 = rápido, 0.5 = lento) */
  speed?: number;
}

const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Cargando...',
  subMessage,
  indicatorType = 'modern',
  primaryColor = colors.primary,
  secondaryColor = '#F0F4FF',
  indicatorSize = 'medium',
  containerStyle,
  indicatorStyle,
  messageStyle,
  subMessageStyle,
  centered = true,
  paddingHorizontal = 24,
  minHeight = 280,
  maxWidth = SCREEN_WIDTH * 0.8,
  dimBackground = false,
  withBackgroundAnimation = true,
  speed = 1,
}) => {
  // Animaciones
  const waveAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const rippleAnim = useRef(new Animated.Value(0)).current;
  const flipAnim = useRef(new Animated.Value(0)).current;
  const modernAnim1 = useRef(new Animated.Value(0)).current;
  const modernAnim2 = useRef(new Animated.Value(0)).current;
  const modernAnim3 = useRef(new Animated.Value(0)).current;
  const bgAnim = useRef(new Animated.Value(0)).current;

  // Convertir tamaño a número
  const getIndicatorSize = () => {
    if (typeof indicatorSize === 'number') return indicatorSize;
    switch (indicatorSize) {
      case 'small': return 60;
      case 'large': return 120;
      case 'medium':
      default: return 80;
    }
  };

  const indicatorSizeNum = getIndicatorSize();
  const dotSize = indicatorSizeNum / 4;

  // Animación de fondo
  useEffect(() => {
    if (withBackgroundAnimation) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(bgAnim, {
            toValue: 1,
            duration: 3000 / speed,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(bgAnim, {
            toValue: 0,
            duration: 3000 / speed,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
        ])
      ).start();
    }
  }, [speed, withBackgroundAnimation]);

  // Animaciones según el tipo
  useEffect(() => {
    switch (indicatorType) {
      case 'wave':
        Animated.loop(
          Animated.sequence([
            Animated.timing(waveAnim, {
              toValue: 1,
              duration: 1000 / speed,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(waveAnim, {
              toValue: 0,
              duration: 1000 / speed,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        ).start();
        break;

      case 'pulse':
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.2,
              duration: 800 / speed,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 800 / speed,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        ).start();
        break;

      case 'bounce':
        Animated.loop(
          Animated.sequence([
            Animated.spring(bounceAnim, {
              toValue: 1,
              tension: 100,
              friction: 6,
              useNativeDriver: true,
            }),
            Animated.spring(bounceAnim, {
              toValue: 0,
              tension: 100,
              friction: 6,
              useNativeDriver: true,
            }),
          ])
        ).start();
        break;

      case 'ripple':
        Animated.loop(
          Animated.timing(rippleAnim, {
            toValue: 1,
            duration: 1500 / speed,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          })
        ).start();
        break;

      case 'flip':
        Animated.loop(
          Animated.sequence([
            Animated.timing(flipAnim, {
              toValue: 1,
              duration: 1200 / speed,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(flipAnim, {
              toValue: 0,
              duration: 1200 / speed,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        ).start();
        break;

      case 'modern':
        const createModernSequence = (anim: Animated.Value, delay: number) => {
          return Animated.loop(
            Animated.sequence([
              Animated.delay(delay),
              Animated.timing(anim, {
                toValue: 1,
                duration: 600,
                easing: Easing.inOut(Easing.ease),
                useNativeDriver: true,
              }),
              Animated.timing(anim, {
                toValue: 0,
                duration: 600,
                easing: Easing.inOut(Easing.ease),
                useNativeDriver: true,
              }),
            ])
          );
        };

        createModernSequence(modernAnim1, 100).start();
        createModernSequence(modernAnim2, 200).start();
        createModernSequence(modernAnim3, 300).start();
        break;
    }

    return () => {
      waveAnim.stopAnimation();
      pulseAnim.stopAnimation();
      bounceAnim.stopAnimation();
      rippleAnim.stopAnimation();
      flipAnim.stopAnimation();
      modernAnim1.stopAnimation();
      modernAnim2.stopAnimation();
      modernAnim3.stopAnimation();
    };
  }, [indicatorType, speed]);

  // Interpolaciones
  const waveTranslateY = waveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const rippleScale = rippleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2],
  });

  const rippleOpacity = rippleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const flipRotation = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const bounceTranslateY = bounceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -30],
  });

  const bgColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(240, 244, 255, 0.3)', 'rgba(240, 244, 255, 0.7)'],
  });

  // Renderizar indicador según tipo
  const renderIndicator = () => {
    switch (indicatorType) {
      case 'wave':
        return (
          <Animated.View
            style={[
              styles.waveContainer,
              {
                width: indicatorSizeNum,
                height: indicatorSizeNum,
                transform: [{ translateY: waveTranslateY }],
              },
              indicatorStyle,
            ]}
          >
            <View style={[styles.wave, { backgroundColor: primaryColor }]} />
            <View style={[styles.wave, {
              backgroundColor: primaryColor,
              opacity: 0.7,
              transform: [{ translateY: 10 }]
            }]} />
            <View style={[styles.wave, {
              backgroundColor: primaryColor,
              opacity: 0.4,
              transform: [{ translateY: 20 }]
            }]} />
          </Animated.View>
        );

      case 'pulse':
        return (
          <Animated.View
            style={[
              styles.pulse,
              {
                width: indicatorSizeNum,
                height: indicatorSizeNum,
                backgroundColor: primaryColor,
                transform: [{ scale: pulseAnim }],
              },
              indicatorStyle,
            ]}
          />
        );

      case 'bounce':
        return (
          <Animated.View
            style={[
              styles.bounceContainer,
              {
                width: indicatorSizeNum,
                height: indicatorSizeNum,
                transform: [{ translateY: bounceTranslateY }],
              },
              indicatorStyle,
            ]}
          >
            <View style={[styles.bounceCircle, { backgroundColor: primaryColor }]} />
          </Animated.View>
        );

      case 'ripple':
        return (
          <View style={[styles.rippleContainer, { width: indicatorSizeNum, height: indicatorSizeNum }]}>
            <Animated.View
              style={[
                styles.ripple,
                {
                  width: indicatorSizeNum,
                  height: indicatorSizeNum,
                  borderColor: primaryColor,
                  transform: [{ scale: rippleScale }],
                  opacity: rippleOpacity,
                },
              ]}
            />
            <View style={[
              styles.rippleCenter,
              {
                width: indicatorSizeNum / 2,
                height: indicatorSizeNum / 2,
                backgroundColor: primaryColor
              }
            ]} />
          </View>
        );

      case 'flip':
        return (
          <Animated.View
            style={[
              styles.flip,
              {
                width: indicatorSizeNum,
                height: indicatorSizeNum,
                backgroundColor: primaryColor,
                transform: [{ rotateY: flipRotation }],
              },
              indicatorStyle,
            ]}
          />
        );

      case 'modern':
      default:
        return (
          <View style={[styles.modernContainer, { width: indicatorSizeNum }]}>
            <Animated.View
              style={[
                styles.modernDot,
                {
                  width: dotSize,
                  height: dotSize,
                  backgroundColor: primaryColor,
                  transform: [{
                    translateY: modernAnim1.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -dotSize * 1.5],
                    })
                  }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.modernDot,
                {
                  width: dotSize,
                  height: dotSize,
                  backgroundColor: primaryColor,
                  transform: [{
                    translateY: modernAnim2.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -dotSize * 1.5],
                    })
                  }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.modernDot,
                {
                  width: dotSize,
                  height: dotSize,
                  backgroundColor: primaryColor,
                  transform: [{
                    translateY: modernAnim3.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -dotSize * 1.5],
                    })
                  }],
                },
              ]}
            />
          </View>
        );
    }
  };

  return (
    <View
      style={[
        styles.container,
        centered && styles.centered,
        dimBackground && styles.dimmed,
        { paddingHorizontal, minHeight },
        containerStyle,
      ]}
    >
      {withBackgroundAnimation && (
        <Animated.View
          style={[
            styles.backgroundAnimation,
            { backgroundColor: bgColor },
          ]}
        />
      )}

      <View style={[styles.contentWrapper, { maxWidth }]}>
        {/* Indicador de carga */}
        <View style={styles.indicatorWrapper}>
          {renderIndicator()}
        </View>

        {/* Contenido de texto */}
        <View style={styles.textContainer}>
          {message && (
            <Text style={[styles.message, messageStyle]}>
              {message}
            </Text>
          )}

          {subMessage && (
            <Text style={[styles.subMessage, subMessageStyle]}>
              {subMessage}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  centered: {
    flex: 1,
  },
  dimmed: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  backgroundAnimation: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  contentWrapper: {
    width: '100%',
    alignItems: 'center',
    zIndex: 1,
  },
  indicatorWrapper: {
    marginBottom: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Wave styles
  waveContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wave: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    position: 'absolute',
  },
  // Pulse styles
  pulse: {
    borderRadius: 50,
  },
  // Bounce styles
  bounceContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bounceCircle: {
    width: '80%',
    height: '80%',
    borderRadius: 50,
  },
  // Ripple styles
  rippleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ripple: {
    position: 'absolute',
    borderRadius: 50,
    borderWidth: 2,
  },
  rippleCenter: {
    borderRadius: 50,
  },
  // Flip styles
  flip: {
    borderRadius: 12,
  },
  // Modern styles
  modernContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 80,
  },
  modernDot: {
    borderRadius: 50,
  },
  // Text styles
  textContainer: {
    alignItems: 'center',
  },
  message: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  subMessage: {
    fontSize: 15,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: '80%',
  },
});

export default LoadingState;