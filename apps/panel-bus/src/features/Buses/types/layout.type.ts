export type Layout = {
    id: string,
    svgLayout: SvgLayout,
    seats: SeatBus[]
}

export type SvgLayout = {
    "id": string,
    "key": string,
    "name": string,
    "seats": string,
    "vehicleTypes": string,
    "floor": string,
    "floors": Floor[]

}
export type Floor = {
    id: string,
    svgKey: string,
    floor: number,
    svgMarkup: string
    seats: Seat[]
}
export type Seat = {
    id: string,
    floorId: string,
    svgSeatId: string,
}
export type SeatBus = {
    id: string,
    busId: string,
    name: string,
    svgSeatId: string,
    operationalStatus: string,
    bookingStatus: string,
}