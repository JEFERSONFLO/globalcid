export interface MethodPaymentResponse {
    success: boolean,
    data: MethodPaymentData[]
}

export interface MethodPaymentData {
    codigo: string
    descripcion: string
}
