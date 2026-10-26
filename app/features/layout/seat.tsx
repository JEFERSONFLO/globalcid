import React, { useState, useRef } from 'react';
import { PanResponder, View } from 'react-native';
import { G, Path, Rect, Circle, Text as SvgText } from 'react-native-svg';
import { Lock, Unlock } from 'lucide-react-native';

type SeatProps = {
    id: string;
    x: number;
    y: number;
    scale?: number;
    label?: string;
    isSelected?: boolean;
    isLocked?: boolean;
    showControls?: boolean;
    onPress?: (id: string) => void;
    onDrag?: (id: string, dx: number, dy: number) => void;
    onToggleLock?: (id: string) => void;
};

const Seat = ({
    x,
    y,
    scale = 3,
    label = '1',
    isSelected = false,
    isLocked = false,
    showControls = false,
    onPress,
    onDrag,
    onToggleLock,
}: SeatProps) => {
    const [position, setPosition] = useState({ x, y });
    const startPosition = useRef({ x, y });

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,

            onPanResponderGrant: () => {
                startPosition.current = position;
                onPress?.(label);
            },

            onPanResponderMove: (_, gestureState) => {
                if (!isLocked) {
                    const newX = startPosition.current.x + gestureState.dx;
                    const newY = startPosition.current.y + gestureState.dy;
                    setPosition({ x: newX, y: newY });

                    if (onDrag) {
                        onDrag(label, gestureState.dx, gestureState.dy);
                    }
                }
            },

            onPanResponderRelease: () => {
                // Actualizar posición final si es necesario
            },
        })
    ).current;

    const seatColor = isLocked ? '#6B7280' : (isSelected ? '#3B82F6' : '#EF4444');
    const seatStroke = isSelected ? '#1D4ED8' : '#374151';

    return (
        <G>
            {/* Asiento principal */}
            <G
                translateX={position.x}
                translateY={position.y}
                scale={scale}
                {...panResponder.panHandlers}
            >
                {/* Fondo del asiento */}
                <Rect
                    x="0"
                    y="0"
                    width="35"
                    height="35"
                    rx="8"
                    fill={seatColor}
                    stroke={seatStroke}
                    strokeWidth="2"
                />

                {/* Icono de asiento */}
                <Path
                    d="M8 12C8 10.8954 8.89543 10 10 10H25C26.1046 10 27 10.8954 27 12V23C27 24.1046 26.1046 25 25 25H10C8.89543 25 8 24.1046 8 23V12Z"
                    fill="#FFFFFF"
                    opacity="0.9"
                />

                {/* Número del asiento */}
                <SvgText
                    x="17.5"
                    y="20"
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="bold"
                    fill="#1F2937"
                >
                    {label}
                </SvgText>

                {/* Indicador de selección */}
                {isSelected && (
                    <Rect
                        x="-2"
                        y="-2"
                        width="39"
                        height="39"
                        rx="10"
                        fill="none"
                        stroke="#3B82F6"
                        strokeWidth="3"
                        strokeDasharray="4,4"
                    />
                )}

                {/* Indicador de bloqueado */}
                {isLocked && (
                    <Circle
                        cx="28"
                        cy="7"
                        r="4"
                        fill="#6B7280"
                    />
                )}
            </G>

            {/* Controles flotantes (si está seleccionado) */}
            {showControls && (
                <G>
                    {/* Botón de bloqueo */}
                    <G
                        translateX={position.x + 45}
                        translateY={position.y}
                        onPress={() => onToggleLock?.(label)}
                    >
                        <Circle
                            cx="0"
                            cy="0"
                            r="16"
                            fill={isLocked ? "#DC2626" : "#10B981"}
                        />
                        {isLocked ? (
                            <Lock x="-6" y="-8" width="12" height="16" fill="#FFFFFF" />
                        ) : (
                            <Unlock x="-6" y="-8" width="12" height="16" fill="#FFFFFF" />
                        )}
                    </G>

                    {/* Indicador de posición */}
                    <SvgText
                        x={position.x}
                        y={position.y - 10}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#6B7280"
                    >
                        ({Math.round(position.x)}, {Math.round(position.y)})
                    </SvgText>
                </G>
            )}
        </G>
    );
};

export default Seat;