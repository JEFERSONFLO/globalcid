export interface Photos {
    id: string;
    url: string;
    description: string;
}

export interface Vehicle {
    id: string;
    brand: string;
    model: string;
    plate: string;
    seats: number;
    type: string;
    year: number;
    color: string;
    floors: number;
    soatValidUntil: string;
    photos: Photos[];
}

export interface Account {
    id: string;
    email: string;
    phone: string;
    status: string;
}

export interface DriverScore {
    id: string;
    currentScore: number;
}

export interface Profile {
    id: string;
    status: string;
    vehicles: Vehicle[];
    driverScore: DriverScore;
}

export interface Driver {
    id: string;
    first_name: string;  // coincide con la API
    last_name: string;   // coincide con la API
    avatar: string | null;
    account: Account;
    driverProfile: Profile;
    starRating: number;
}

export interface DriverProfileResponse {
    driver: Driver;
}

/* {
  "data": {
    "id": "2c03f9a5-bbdd-4eea-a234-0d731b91399d",
    "first_name": "Jeferson",
    "last_name": "Flores Cuba",
    "avatar": null,
    "account": {
      "id": "d06754f0-ac1b-4b86-b611-d87aa1fa1a87",
      "email": "fflorescuba905@gmail.com",
      "phone": "+56912345998",
      "status": "Active"
    },
    "driverProfile": {
      "id": "c1665875-7625-468d-91ce-5b7160311c44",
      "status": "Approved",
      "vehicles": [
        {
          "id": "aae95c24-4e2f-4abc-95f9-fc19ff2c6ede",
          "brand": "BMW",
          "model": "118i Millennial",
          "plate": "ABC-123",
          "seats": 4,
          "type": "Auto",
          "year": 2025,
          "color": "#c41a1a",
          "floors": 1,
          "soatValidUntil": "2025-12-31T00:00:00.000Z",
          "photos": [
            {
              "id": "299b60c6-11ba-4791-95c5-23e730e439d4",
              "url": "https://app-reservas.nextboost.tech/Images/Images/d06754f0-ac1b-4b86-b611-d87aa1fa1a87/VehiclePhoto/7fd35679240d522bf2780f030beed063",
              "description": "Vista trasera"
            },
            {
              "id": "3337f149-20b0-4cca-8cd2-07ebaf4a51db",
              "url": "https://app-reservas.nextboost.tech/Images/Images/d06754f0-ac1b-4b86-b611-d87aa1fa1a87/VehiclePhoto/43a06fb35132ec4d24b1a9dc36d70692",
              "description": "Asientos traseros"
            },
            {
              "id": "36ca53f4-8524-4c9a-ae42-8a8e8e832b57",
              "url": "https://app-reservas.nextboost.tech/Images/Images/d06754f0-ac1b-4b86-b611-d87aa1fa1a87/VehiclePhoto/6582eb96d8cc61bee813418a6a4b9b6f",
              "description": "Asientos delanteros"
            },
            {
              "id": "4598fcc2-86fa-4a36-b310-c1301f1419dd",
              "url": "https://app-reservas.nextboost.tech/Images/Images/d06754f0-ac1b-4b86-b611-d87aa1fa1a87/VehiclePhoto/14f61fb55fcd202ea00fdeed75b92b67",
              "description": "Vista frontal"
            },
            {
              "id": "8cbba9ee-6ed8-49b1-a6f2-6ffab30e8ff2",
              "url": "https://app-reservas.nextboost.tech/Images/Images/d06754f0-ac1b-4b86-b611-d87aa1fa1a87/VehiclePhoto/551e31f346b52f5a230e6d7cba803306",
              "description": "Tablero"
            },
            {
              "id": "f95a0c6d-b1ff-45d0-b3b3-5032a3c9d187",
              "url": "https://app-reservas.nextboost.tech/Images/Images/d06754f0-ac1b-4b86-b611-d87aa1fa1a87/VehiclePhoto/cce08f42469ecc6474a9aac5ac5dc209",
              "description": "Lateral derecho"
            }
          ]
        }
      ],
      "driverScore": {
        "id": "2acfbed6-196b-4126-b675-7ebff9bb5e9b",
        "currentScore": 100
      }
    },
    "starRating": 5
  }
} */
