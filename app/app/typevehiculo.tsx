import InitialScreenComponent from "@/components/InitialScreenComponent";


export default function TypeVehiculo() {


    return (
        <InitialScreenComponent
            title=""
            subtitle=""
            buttons={[
                {
                    label: "Buses",
                    iconName: "directions-bus",
                    onPress() {
                        console.log("")
                    },
                },
                {
                    label: "Mini Van",
                    iconName: "directions-bus",
                    onPress() {
                        console.log("")
                    },
                },
            ]}

        />

    )
}