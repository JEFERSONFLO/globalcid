const mockTx = {
  user: {
    findFirst: jest.fn(),
    update: jest.fn(),
  },
  driverProfile: { create: jest.fn() },
  driverScore: { create: jest.fn() },
};

const mockPrisma = {
  user: {
    findFirst: jest.fn(),
    update: jest.fn(),
  },
  driverProfile: { create: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
  driverFace: { create: jest.fn(), findFirst: jest.fn(), findMany: jest.fn(), update: jest.fn() },
  vehicle: { create: jest.fn(), findFirst: jest.fn() },
  vehicleDocument: { create: jest.fn(), findFirst: jest.fn(), findMany: jest.fn(), update: jest.fn() },
  vehiclePhoto: { create: jest.fn(), findFirst: jest.fn(), findMany: jest.fn(), update: jest.fn() },
  $transaction: jest.fn(async (callback: (tx: typeof mockTx) => unknown) => callback(mockTx)),
};

jest.mock('src/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('src/infrastructure/firebase/firebase.service', () => ({
  FirebaseService: class FirebaseService {},
}));

import { validate } from 'class-validator';
import { RegisterDriverDtoAccount } from 'src/aplication/dtos/app/driver/no-account/register-driver.dto';
import { PrismaRegisterDriverAccountRepository } from './register-driver-account.repository';

describe('RegisterDriverDtoAccount', () => {
  it.each([undefined, '', 42])('rejects invalid alias %p', async alias => {
    const dto = Object.assign(new RegisterDriverDtoAccount(), { alias });

    const errors = await validate(dto);

    expect(errors.some(error => error.property === 'alias')).toBe(true);
  });

  it('accepts a non-empty string alias', async () => {
    const dto = Object.assign(new RegisterDriverDtoAccount(), {
      alias: 'Ruta Norte',
    });

    const errors = await validate(dto);

    expect(errors.some(error => error.property === 'alias')).toBe(false);
  });
});

describe('PrismaRegisterDriverAccountRepository registration', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockPrisma.driverFace.findFirst.mockResolvedValue(null);
    mockPrisma.vehicleDocument.findFirst.mockResolvedValue(null);
    mockPrisma.vehiclePhoto.findFirst.mockResolvedValue(null);
    mockPrisma.$transaction.mockImplementation(async callback => callback(mockTx));
    mockTx.user.findFirst.mockResolvedValue({
      id: 'user-1',
      is_driver: false,
      driverProfile: null,
      account: { id: 'account-1', status: 'Active' },
    });
    mockTx.user.update.mockResolvedValue({ id: 'user-1' });
    mockTx.driverProfile.create.mockResolvedValue({ id: 'driver-1' });
    mockTx.driverScore.create.mockResolvedValue({ id: 'score-1' });
    mockPrisma.user.findFirst
      .mockResolvedValueOnce({
        id: 'user-1',
        is_driver: false,
        account: { id: 'account-1', status: 'Active' },
      })
      .mockResolvedValueOnce({ driverProfile: null });
    mockPrisma.user.update.mockResolvedValue({ id: 'user-1' });
    mockPrisma.driverProfile.create.mockResolvedValue({ id: 'driver-1' });
  });

  it('creates driver state, profile and score inside one transaction', async () => {
    const scoreRepository = {
      createScoreDriver: jest.fn().mockResolvedValue(undefined),
    };
    const repository = new PrismaRegisterDriverAccountRepository(
      scoreRepository as any,
      {} as any,
      {} as any,
    );

    await repository.createProfileDriverAccount({
      iduser: 'account-1',
      alias: 'Ruta Norte',
      avatar: 'https://files/avatar.png',
    });

    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockTx.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { is_driver: true },
    });
    expect(mockTx.driverProfile.create).toHaveBeenCalled();
    expect(mockTx.driverProfile.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ step: 'FACE_VERIFICATION' }),
    });
    expect(mockTx.driverScore.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        currentScore: 100,
        driverProfileId: 'driver-1',
      }),
    });
    expect(scoreRepository.createScoreDriver).not.toHaveBeenCalled();
  });

  it('rejects a face photo when the authenticated account has no driver profile', async () => {
    mockPrisma.user.findFirst.mockReset().mockResolvedValue({
      id: 'user-1',
      driverProfile: null,
    });
    const repository = new PrismaRegisterDriverAccountRepository({} as any, {} as any, {} as any);

    await expect(
      repository.faceGallery({
        driverId: 'account-1',
        type: 'FRONTAL',
        url: 'https://files/face.png',
      } as any),
    ).rejects.toThrow('El usuario no tiene perfil de conductor');
    expect(mockPrisma.driverFace.create).not.toHaveBeenCalled();
  });

  it('rejects vehicle creation when the authenticated account has no driver profile', async () => {
    mockPrisma.user.findFirst.mockReset().mockResolvedValue({
      id: 'user-1',
      is_driver: false,
      driverProfile: null,
      account: { status: 'Active' },
    });
    const repository = new PrismaRegisterDriverAccountRepository({} as any, {} as any, {} as any);

    await expect(repository.createVehicle({ driverId: 'account-1' } as any)).rejects.toThrow(
      'El usuario no tiene perfil de conductor',
    );
    expect(mockPrisma.vehicle.create).not.toHaveBeenCalled();
  });

  it('rejects a vehicle document when no owned vehicle exists', async () => {
    mockPrisma.user.findFirst.mockReset().mockResolvedValue({
      id: 'user-1',
      is_driver: true,
      driverProfile: { id: 'driver-1', vehicles: [] },
      account: { status: 'Active' },
    });
    mockPrisma.vehicle.findFirst.mockResolvedValue(null);
    const repository = new PrismaRegisterDriverAccountRepository({} as any, {} as any, {} as any);

    await expect(
      repository.uploadDocumentVehicle({ driverId: 'account-1' } as any),
    ).rejects.toThrow('El usuario no tiene vehículos registrados');
    expect(mockPrisma.vehicleDocument.create).not.toHaveBeenCalled();
  });

  it.each([
    [['FRONTAL'], 0],
    [['FRONTAL', 'IZQUIERDA', 'DERECHA'], 1],
  ])('advances past face verification only after all distinct types: %p', async (types, updates) => {
    mockPrisma.user.findFirst.mockReset().mockResolvedValue({
      id: 'user-1',
      driverProfile: { id: 'driver-1' },
    });
    mockPrisma.driverFace.create.mockResolvedValue({ id: 'face-1' });
    mockPrisma.driverFace.findMany.mockResolvedValue(types.map(type => ({ type })));
    const repository = new PrismaRegisterDriverAccountRepository({} as any, {} as any, {} as any);

    await repository.faceGallery({ driverId: 'account-1', type: 'FRONTAL', url: 'face.jpg' } as any);

    expect(mockPrisma.driverProfile.update).toHaveBeenCalledTimes(updates);
  });

  it.each([
    [['SOAT'], 0],
    [['SOAT', 'LICENSE', 'PROPERTY_CARD', 'TECHNICAL_REVIEW'], 1],
  ])('advances past vehicle documents only after all distinct types: %p', async (types, updates) => {
    mockPrisma.user.findFirst.mockReset().mockResolvedValue({
      id: 'user-1', is_driver: true,
      driverProfile: { id: 'driver-1', vehicles: [{ id: 'vehicle-1' }] },
      account: { status: 'Active' },
    });
    mockPrisma.vehicle.findFirst.mockResolvedValue({ id: 'vehicle-1' });
    mockPrisma.vehicleDocument.create.mockResolvedValue({ id: 'document-1' });
    mockPrisma.vehicleDocument.findMany.mockResolvedValue(types.map(type => ({ type })));
    const repository = new PrismaRegisterDriverAccountRepository({} as any, {} as any, {} as any);

    await repository.uploadDocumentVehicle({ driverId: 'account-1', type: 'SOAT' } as any);

    expect(mockPrisma.driverProfile.update).toHaveBeenCalledTimes(updates);
  });

  it('replaces a rejected vehicle document without duplicating it', async () => {
    mockPrisma.user.findFirst.mockReset().mockResolvedValue({
      id: 'user-1', is_driver: true,
      driverProfile: { id: 'driver-1', vehicles: [{ id: 'vehicle-1' }] },
      account: { status: 'Active' },
    });
    mockPrisma.vehicle.findFirst.mockResolvedValue({ id: 'vehicle-1' });
    mockPrisma.vehicleDocument.findFirst.mockResolvedValue({
      id: 'doc-rejected', status: 'Rejected', type: 'SOAT',
    });
    mockPrisma.vehicleDocument.update.mockResolvedValue({ id: 'doc-rejected', status: 'Pending' });
    mockPrisma.vehicleDocument.findMany.mockResolvedValue([{ type: 'SOAT' }]);
    const repository = new PrismaRegisterDriverAccountRepository({} as any, {} as any, {} as any);

    await repository.uploadDocumentVehicle({
      driverId: 'account-1', vehicleId: 'vehicle-1', type: 'SOAT', fileUrl: 's3://private/new.jpg',
    } as any);

    expect(mockPrisma.vehicle.findFirst).toHaveBeenCalledWith({
      where: { ownerId: 'driver-1', id: 'vehicle-1' },
    });
    expect(mockPrisma.vehicleDocument.create).not.toHaveBeenCalled();
    expect(mockPrisma.vehicleDocument.update).toHaveBeenCalledWith({
      where: { id: 'doc-rejected' },
      data: expect.objectContaining({ status: 'Pending', rejectionReason: null, fileUrl: 's3://private/new.jpg' }),
    });
    expect(mockPrisma.driverProfile.updateMany).toHaveBeenCalled();
  });

  it.each([
    [['FRONT'], 0],
    [['FRONT', 'BACK', 'LEFT_SIDE', 'RIGHT_SIDE', 'DASHBOARD', 'FRONT_SEATS', 'REAR_SEATS', 'LICENSE_PLATE'], 1],
  ])('advances past vehicle gallery only after all distinct types: %p', async (types, updates) => {
    mockPrisma.user.findFirst.mockReset().mockResolvedValue({
      id: 'user-1', is_driver: true,
      driverProfile: { id: 'driver-1', vehicles: [{ id: 'vehicle-1' }] },
      account: { status: 'Active' },
    });
    mockPrisma.vehiclePhoto.create.mockResolvedValue({ id: 'photo-1' });
    mockPrisma.vehiclePhoto.findMany.mockResolvedValue(types.map(type => ({ type })));
    const repository = new PrismaRegisterDriverAccountRepository({} as any, {} as any, {} as any);

    await repository.addGalleryPhotos({ driverId: 'account-1', type: 'FRONT', url: 'photo.jpg' } as any);

    expect(mockPrisma.driverProfile.update).toHaveBeenCalledTimes(updates);
  });
});
