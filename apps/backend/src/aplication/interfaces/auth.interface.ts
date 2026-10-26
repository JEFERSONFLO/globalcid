export interface AuthUser {
  id: number;
  email: string;
  dni: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  profileCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
export interface GoogleUser {
  email: string;
  name: string;
  picture: string;
  sub: string; // El id único de Google (providerId)
}
