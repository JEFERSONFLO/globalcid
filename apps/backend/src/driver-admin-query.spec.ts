import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ListDriversQueryDto } from './aplication/dtos/admin/driver/list-drivers-query.dto';
import { DriverAdminUseCase } from './aplication/use-cases/admin/driver/driver.admin.use-case';
import { DriverAdminController } from './presentation/rest/admin/driver/driver.admin.controller';

describe('Driver admin paginated query', () => {
  it('normaliza y valida los parámetros de paginación y filtros', async () => {
    const query = plainToInstance(ListDriversQueryDto, {
      page: '2',
      limit: '25',
      search: ' ABC-123 ',
      status: 'Pending',
    });

    expect(await validate(query)).toEqual([]);
    expect(query).toEqual({
      page: 2,
      limit: 25,
      search: 'ABC-123',
      status: 'Pending',
    });
  });

  it('envía la consulta validada desde el controlador hasta el repositorio', async () => {
    const repository = {
      findAll: jest.fn().mockResolvedValue({
        data: [],
        meta: { total: 0, page: 2, limit: 25, lastPage: 0 },
      }),
    };
    const useCase = new DriverAdminUseCase(repository as never);
    const controller = new DriverAdminController(useCase);
    const query = {
      page: 2,
      limit: 25,
      search: 'ABC-123',
      status: 'Pending',
    } as ListDriversQueryDto;

    const result = await controller.findAll(query);

    expect(repository.findAll).toHaveBeenCalledWith(query);
    expect(result).toEqual({
      data: [],
      meta: { total: 0, page: 2, limit: 25, lastPage: 0 },
    });
  });

  it('carga el detalle completo del conductor por id', async () => {
    const detail = {
      id: 'driver-1',
      alias: 'Conductor Uno',
      faces: [],
      vehicles: [],
    };
    const repository = {
      findAll: jest.fn(),
      findById: jest.fn().mockResolvedValue(detail),
    };
    const useCase = new DriverAdminUseCase(repository as never);
    const controller = new DriverAdminController(useCase);

    await expect(controller.findById('driver-1')).resolves.toEqual(detail);
    expect(repository.findById).toHaveBeenCalledWith('driver-1');
  });
});
