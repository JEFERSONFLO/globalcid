import { Injectable } from "@nestjs/common";
import { ClientDTO } from 'src/aplication/dtos/panelbus/cash-register/clients/client.create.dto';
import { UpdateClientDTO } from 'src/aplication/dtos/panelbus/cash-register/clients/client.update.dto';
import { PrismaClientsRepository } from "src/infrastructure/persistence/prisma/panelbus/cash-register/Clients/PrismaClient.repository";

@Injectable()
export class ClientsUseCase {

    constructor(private readonly clientsrepo: PrismaClientsRepository) { }

    async clientAll(adminId: string, page: number, limit: number) {
        return this.clientsrepo.clientAll(adminId, page, limit);
    }

    async create(accountId: string, data: ClientDTO) {
        return this.clientsrepo.create(accountId, data)
    }

    async update(id: string, accountId: string, data: UpdateClientDTO) {
        return this.clientsrepo.update(id, accountId, data)
    }
    async delete(id: string, accountId: string) {

        return this.clientsrepo.delete(id, accountId)

    }

    async datacards(accountId: string) {
        return this.clientsrepo.datacards(accountId)
    }
}
