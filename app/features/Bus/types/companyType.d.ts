
export interface companyTenantData {
    type: CompanyType
    routeId: string
}

export type CompanyType = "EMPRESA" | "INDEPENDIENTE";
export type PublicData = {
    logoUrl: string,

}
export type Score = {
    average: number
}
export type CompanyResponse = {
    id: string,
    name: string,
    status: string,
    publicData: PublicData
    score: Score
}