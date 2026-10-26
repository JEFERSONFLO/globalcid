import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

import SeatItemDefined from "./SeatItemDefined";
import { stylesPredefined } from "./stylesPredefined";

type Seat = {
  id: number;
  seatIndex: number;
  position: string;
  isAvailable: boolean;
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

export default function PredefinedLayouts({
  seats,
  selectedSeats,
  toggleSeatSelection,
}: Props) {
  const renderSeat = (seat: Seat) => (
    <SeatItemDefined
      key={seat.id}
      seat={seat}
      isSelected={selectedSeats.includes(seat.id)}
      toggleSeatSelection={toggleSeatSelection}
    />
  );
if (seats.length === 4) {
  return (
    <View style={stylesPredefined.layout4}>
      <View style={stylesPredefined.row}>
        <View style={stylesPredefined.driverBox}>
          <MaterialCommunityIcons name="steering" size={24} color="white" />
          <Text style={stylesPredefined.driverText}>Conductor</Text>
        </View>
        {seats[0] && renderSeat(seats[0])}
      </View>
      <View style={stylesPredefined.row}>
        {seats[1] && renderSeat(seats[1])}
        {seats[2] && renderSeat(seats[2])}
        {seats[3] && renderSeat(seats[3])}
      </View>
    </View>
  );
}

  if (seats.length === 6) {
    return (
      <View style={stylesPredefined.layout6}>
        <View style={stylesPredefined.row}>
          <View style={stylesPredefined.driverBox}>
            <MaterialCommunityIcons name="steering" size={24} color="white" />
            <Text style={stylesPredefined.driverText}>Conductor</Text>
          </View>
          {seats[0] && renderSeat(seats[0])}
        </View>
        <View style={stylesPredefined.row}>
          {seats[1] && renderSeat(seats[1])}
          {seats[2] && renderSeat(seats[2])}
          {seats[3] && renderSeat(seats[3])}
        </View>
        <View style={stylesPredefined.row}>
          {seats[4] && renderSeat(seats[4])}
          {seats[5] && renderSeat(seats[5])}
        </View>
      </View>
    );
  }

  if (seats.length === 7) {
    return (
      <View style={stylesPredefined.layout6}>
        <View style={stylesPredefined.row}>
          <View style={stylesPredefined.driverBox}>
            <MaterialCommunityIcons name="steering" size={24} color="white" />
            <Text style={stylesPredefined.driverText}>Conductor</Text>
          </View>
          {seats[0] && renderSeat(seats[0])}
        </View>
        <View style={stylesPredefined.row}>
          {seats[1] && renderSeat(seats[1])}
          {seats[2] && renderSeat(seats[2])}
          {seats[3] && renderSeat(seats[3])}
        </View>
        <View style={stylesPredefined.row}>
          {seats[4] && renderSeat(seats[4])}
          {seats[5] && renderSeat(seats[5])}
          {seats[6] && renderSeat(seats[6])}
        </View>
      </View>
    );
  }

  if (seats.length === 10) {
    return (
      <View style={stylesPredefined.layout10}>
        <View style={stylesPredefined.row}>
          <View style={stylesPredefined.driverBox}>
            <MaterialCommunityIcons name="steering" size={24} color="white" />
            <Text style={stylesPredefined.driverText}>Conductor</Text>
          </View>
          {seats[0] && renderSeat(seats[0])}
        </View>
        <View style={stylesPredefined.row}>
          {seats.slice(1, 4).map(renderSeat)}
        </View>
        <View style={stylesPredefined.row}>
          {seats.slice(4, 7).map(renderSeat)}
        </View>
        <View style={stylesPredefined.row}>
          {seats.slice(7, 10).map(renderSeat)}
        </View>
      </View>
    );
  }

  if (seats.length === 14) {
    return (
      <View style={stylesPredefined.layout14}>
        <View style={stylesPredefined.row}>
          <View style={stylesPredefined.driverBox}>
            <MaterialCommunityIcons name="steering" size={24} color="white" />
            <Text style={stylesPredefined.driverText}>Conductor</Text>
          </View>
          {seats[0] && renderSeat(seats[0])}
        </View>
        <View style={{ flexDirection: "column" }}>
          <View style={stylesPredefined.row}>
            {seats.slice(1, 4).map(renderSeat)}
          </View>
          <View style={{ flex: 1 }} />
          <View style={stylesPredefined.row}>
            {seats.slice(4, 7).map(renderSeat)}
          </View>
        </View>
        <View style={{ flexDirection: "column" }}>
          <View style={stylesPredefined.row}>
            {seats.slice(7, 10).map(renderSeat)}
          </View>
          <View style={stylesPredefined.row}>
            {seats.slice(10, 14).map(renderSeat)}
          </View>
        </View>
      </View>
    );
  }

  return null;
}
