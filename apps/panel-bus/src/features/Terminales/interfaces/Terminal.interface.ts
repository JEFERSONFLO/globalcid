

/** Filtro del listado administrativo; omitirlo excluye archivadas en selectores operativos. */
export type TerminalStatusFilter = "ALL" | "ACTIVE" | "INACTIVE" | "DELETED";

export interface TerminalResponse {
    data: Terminal[]
    meta: Meta
}

export interface Meta {
    total: number,
    page: number,
    limit: number,
    lastPage: number,
}



export interface Terminal {
    id: string;
    name: string;
    city: string;
    address: string;
    phone: string;
    status: "ACTIVE" | "INACTIVE" | "DELETED";
    createdAt: string
}

export interface TerminalDTO {
    codigo: string;
    nombre: string;
    direccion: string;
    pais: string;
    departamento: string;
    provincia: string;
    distrito: string;
    ubigeo: string;
    telefono: string;
    correo: string;
    id_empresa: number;
    serie: string[];
    ccorrelativo: number[];
    tipocomp: string[];
}
/** Campos que acepta PUT /company/terminales/:id. */
export type UpdateTerminalDTO = Partial<Pick<Terminal, "name" | "address" | "city" | "phone">>;
