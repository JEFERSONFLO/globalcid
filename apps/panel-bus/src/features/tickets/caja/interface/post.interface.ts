export interface PostventaReservation {
  busId: string;
  id_client: string;
  idRoute: string;
  seatIds: string;
  busAvailabilityId: string;
  paymentReceived: boolean;
  paymentMethodCode: string;

  datafactura: DataFactura;
  encomiendas: Encomiendas[];
}

export interface DataFactura {
  tipo_comprobante: "01" | "03";
  moneda: "PEN";
  id_parent: string;
  serie: string;
  cliente: Cliente;
  items: Item[];
  descuento_global: number;
  metodo_pago: string;
  comentario: string;
  envio_sunat: string;
}
export interface Cliente {
  tipoDoc: "1" | "6";
  docIdentidad: string;
  razon_social: string;
  direccion: string;
  email: string;
  celular: string;
  ubigeo: string;
}
export interface Item {
  name_description: string;
  cantidad: number;
  precio_unitario: number;
  codigoafectacion: string;
  icbper: number;
}

export interface PostVentaReservationResponse {
  status: string;
  message: string;
  reservationId?: string;
  reservationStatus?: "ACCEPTED";
  invoiceStatus?: "ISSUED" | "REVIEW";
  numero_comprobante: string | null;
  print: {
    a4: string;
    ticket: string;
  } | null;
}
export interface Encomiendas {
  recipient: Recipient;
  description: string;
  photoUrl: string;
  weight: number;
  length: number;
  width: number;
  height: number;
  totalPrice: number;
}

export interface Recipient {
  fullName: string;
  phoneNumber: string;
  address: string;
  identificationDocument: string;
  secretWord: string;
}

/** La condición fiscal real solo puede verificarse en FAT (no se persiste hoy). */
export interface CajaSaleRecovery {
  reservationId: string;
  reservationStatus: string;
  reservationUsed: string;
  createdAt: string;
  totalPrice: number | null;
  seatsReserved: number;
  seats: string[];
  client: {
    id: string;
    firstName: string;
    lastName: string;
    documentNumber: string;
  } | null;
  busPlate: string;
  busAvailabilityId: string;
  departureDate: string;
  payments: Array<{
    id: string;
    status: "approved";
    amount: number;
    method: string | null;
    createdAt: string;
  }>;
  paidAmount: number;
  requiresPaymentReview: boolean;
  invoiceStatus: "UNVERIFIED";
  invoiceVerificationRequired: true;
  canRetryInvoice: false;
  message: string;
}
