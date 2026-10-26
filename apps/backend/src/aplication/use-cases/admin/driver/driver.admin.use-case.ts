import { Injectable } from "@nestjs/common";
import { ListDriversQueryDto } from "src/aplication/dtos/admin/driver/list-drivers-query.dto";
import { PrismaDriverAdminRepository } from "src/infrastructure/persistence/prisma/admin/driver/driver.admin.repository";
@Injectable()
export class DriverAdminUseCase {
  constructor(private readonly DriverAdminRepository: PrismaDriverAdminRepository) { }

  async findAll(query: ListDriversQueryDto) {
    return this.DriverAdminRepository.findAll(query)
  }

  async findById(id: string) {
    return this.DriverAdminRepository.findById(id)
  }
}
