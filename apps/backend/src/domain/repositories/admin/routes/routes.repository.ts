import { CreateRoutes } from "src/aplication/dtos/admin/routes/routes.dto";

export const ROUTES_REPOSITORY = 'ROUTES_REPOSITORY';
export interface RoutesRepository {
    findAllRoutes(): Promise<any>;
    create(data: CreateRoutes): Promise<any>
    delete(idRoute: string): Promise<any>;
}