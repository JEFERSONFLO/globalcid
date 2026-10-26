export interface UserResponse {
    id: string;
    email: string;
    role: string;
    status: string;
    created_at: string;
    updated_at: string;
    staffUser: StaffUser;
}
export interface StaffUser {
    id: string;
    firstName: string;
    lastName: string;
    dni: string | null;
    address: string | null;
    avatar: string;
    phone: string | null;
    created_at: string;
    updated_at: string;
}

export interface UpdateData extends Partial<Omit<StaffUser, 'created_at' | 'updated_at' | 'avatar'>> { }





/* {
  "id": "c2ed6bfc-d624-4ac3-a83a-9adc94b1253b",
  "email": "juan.perez@example.com",
  "status": "Active",
  "created_at": "2026-07-12T23:42:27.205Z",
  "updated_at": "1970-01-01T05:00:00.000Z",
  "staffUser": {
    "id": "762c29d4-eef4-4e1f-9a8c-45f6c9348f0e",
    "firstName": "Jef",
    "lastName": "Admin"
  }
} */