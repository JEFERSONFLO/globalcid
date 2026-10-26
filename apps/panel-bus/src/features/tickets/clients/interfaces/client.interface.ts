import type { Meta } from "../../../Terminales/interfaces/Terminal.interface";
import type { DocumentTypeClient, Status } from "../types/client.type";



export interface ClientsPageResponse {
  data: Client[]
  meta: Meta
}

// Los componentes de venta reciben un cliente, no la pagina completa.
export type ClientResponse = Client;

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  createdAt: string;
  status: Status;
  lastPurchase: string;
  totalSpent: number;
  documentType: DocumentTypeClient;
  documentNumber: string;
}

export interface ClientDto {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  address?: string;
  registeredByCashRegisterId: string;
  documentType: DocumentTypeClient;
  documentNumber: string;
}

export interface DaraCardsResponse {
  total: number;
  active: number;
  inactive: number;
}


