import { VehicleType } from "../components/ViewList.component";

export const vehicleTypes: VehicleType[] = [
    {
        id: "car",
        name: "Automóvil",
        icon: "car-sport",
        description: "Vehículo de 4 ruedas, hasta 7 pasajeros.",
        defaultFloors: "1",
    },
    {
        id: "van",
        name: "Van",
        icon: "bus",
        description: "Vehículo amplio, 8-15 pasajeros.",
        defaultFloors: "1",
    },
   /*  {
        id: "minibus",
        name: "Minibús",
        icon: "car",
        description: "Vehículo para 16-25 pasajeros.",
        defaultFloors: "1",
    },
    {
        id: "bus",
        name: "Autobús",
        icon: "bus",
        description: "Vehículo grande, 26+ pasajeros.",
        defaultFloors: "2",
    }, */
];