export type IssueVoucherData = {
    idProducto: number,
    cantidadPos: number,
    moneda: string,
    tipo_desc: string,
    descuentoGlobal: number,
    descuentoGlobalP: number,
    tipo_cambio: number,
    descuentoLineaPos: number,
    tipoigvLineaPos: number,
    precioUnitarioLineaPos: number,
    valorUnitarioLineaPos: number,
    igvLineaPos: number,
    icbperLineaPos: number,
    editar_item: string,
    idSucursal: number,
}


export type RoleResponse = {
    id: string
    name: string
    companyId: string | null
    isSystem: boolean
    createdAt: string
    updatedAt: string
}

export type AccountResponse = {
    id: string
    role: RoleResponse
}

export type IssueVoucherResponse = {
    success: boolean
    account: AccountResponse
    html: string
}