import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Button,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
  ScrollView,
} from "react-native";

import SeatItemEditable from "./SeatItemEditable";
import { stylesEdit } from "./stylesEdit";

type Seat = {
  id: number;
  seatIndex: number;
  position: string;
  isAvailable: boolean;
  width?: number;
};

type Props = {
  seats: Seat[];
  selectedSeats: number[];
  toggleSeatSelection: (
    id: number,
    seatIndex: number,
    isAvailable: boolean
  ) => void;
};

export default function EditableLayout({
  seats,
  selectedSeats,
  toggleSeatSelection,
}: Props) {
  const [rowConfig, setRowConfig] = useState<number[]>([]);
  const [editingSeat, setEditingSeat] = useState<Seat | null>(null);

  const renderSeat = (seat: Seat) => (
    <SeatItemEditable
      key={seat.id}
      seat={seat}
      isSelected={selectedSeats.includes(seat.id)}
      toggleSeatSelection={toggleSeatSelection}
      onEdit={() => setEditingSeat(seat)} // abrir modal de edición
    />
  );

  const renderCustomLayout = () => {
    let seatIndex = 0;
    return (
      <View style={stylesEdit.layoutDefault}>
        <View style={stylesEdit.row}>
          <View style={stylesEdit.driverBox}>
            <MaterialCommunityIcons name="steering" size={24} color="white" />
            <Text style={stylesEdit.driverText}>Conductor</Text>
          </View>
          {rowConfig.length > 0 &&
            Array.from({ length: rowConfig[0] }).map(() => {
              const seat = seats[seatIndex];
              seatIndex++;
              return seat ? renderSeat(seat) : null;
            })}
        </View>

        {rowConfig.slice(1).map((cols, rowIdx) => (
          <View style={stylesEdit.row} key={`row-${rowIdx + 1}`}>
            {Array.from({ length: cols }).map(() => {
              const seat = seats[seatIndex];
              seatIndex++;
              return seat ? renderSeat(seat) : null;
            })}
          </View>
        ))}
      </View>
    );
  };

  const addRow = () => setRowConfig((prev) => [...prev, 1]);

  const updateRowCols = (index: number, cols: number) => {
    if (cols < 0) cols = 0;
    if (cols > 10) cols = 10;
    const newConfig = [...rowConfig];
    newConfig[index] = cols;
    setRowConfig(newConfig);
  };

  const removeRow = (index: number) =>
    setRowConfig((prev) => prev.filter((_, i) => i !== index));

  return (
    <View style={{ flex: 1 }}>
      <ScrollView>
        <Text style={{ fontWeight: "bold", marginBottom: 8 }}>
          Personaliza el modelo (filas y columnas)
        </Text>

        {/* Configuración de filas */}
        {rowConfig.map((cols, i) => (
          <View
            key={`row-config-${i}`}
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 6,
            }}
          >
            <Text style={{ marginRight: 8 }}>Fila {i + 1}:</Text>
            <TextInput
              placeholder="Columnas"
              keyboardType="numeric"
              value={String(cols)}
              style={{
                borderWidth: 1,
                borderColor: "#ccc",
                padding: 6,
                borderRadius: 6,
                width: 80,
                marginRight: 8,
              }}
              onChangeText={(val) => updateRowCols(i, Number(val))}
            />
            <TouchableOpacity
              style={{
                backgroundColor: "red",
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 6,
              }}
              onPress={() => removeRow(i)}
            >
              <Text style={{ color: "white" }}>Eliminar</Text>
            </TouchableOpacity>
          </View>
        ))}

        <Button title="Agregar fila" onPress={addRow} />

        {/* Render del layout */}
        {rowConfig.length > 0 && renderCustomLayout()}
      </ScrollView>

      {/* Modal para editar ancho */}
      <Modal visible={!!editingSeat} transparent animationType="slide">
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View
            style={{
              backgroundColor: "white",
              padding: 20,
              borderRadius: 10,
              width: "80%",
            }}
          >
            <Text style={{ fontWeight: "bold", marginBottom: 12 }}>
              Editar asiento {editingSeat?.seatIndex}
            </Text>
            <TextInput
              placeholder="Ancho"
              keyboardType="numeric"
              value={String(editingSeat?.width || 60)}
              style={{
                borderWidth: 1,
                borderColor: "#ccc",
                padding: 6,
                borderRadius: 6,
                marginBottom: 20,
              }}
              onChangeText={(val) => {
                if (editingSeat) editingSeat.width = Number(val);
                setRowConfig([...rowConfig]); // fuerza render
              }}
            />
            <Button title="Cerrar" onPress={() => setEditingSeat(null)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}
