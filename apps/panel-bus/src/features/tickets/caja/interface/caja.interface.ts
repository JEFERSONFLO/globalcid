export interface MyCashiersResponse {
    id: string
    code: string
    name: string
    createdAt: string
    terminal: {
        id: string
        name: string
        id_external: string
    }
}
