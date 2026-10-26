import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import {
  ADMIN_STAFF_MODULES,
  ADMIN_STAFF_PERMISSIONS,
} from './admin-staff-rbac.catalog';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL es obligatorio para ejecutar el seed Staff RBAC');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export async function seedAdminStaffRbacPermissions(client: PrismaClient) {
  return client.$transaction(async (tx) => {
    const moduleIds = new Map<string, string>();

    for (const moduleDefinition of ADMIN_STAFF_MODULES) {
      const staffModule = await tx.staffModule.upsert({
        where: { key: moduleDefinition.key },
        update: {
          name: moduleDefinition.name,
          description: moduleDefinition.description,
        },
        create: moduleDefinition,
        select: { id: true, key: true },
      });

      moduleIds.set(staffModule.key, staffModule.id);
    }

    const permissionIds: string[] = [];

    for (const permissionDefinition of ADMIN_STAFF_PERMISSIONS) {
      const staffModuleId = moduleIds.get(permissionDefinition.moduleKey);

      if (!staffModuleId) {
        throw new Error(
          `No se encontró el módulo Staff ${permissionDefinition.moduleKey}`,
        );
      }

      const permission = await tx.staffPermission.upsert({
        where: { key: permissionDefinition.key },
        update: {
          name: permissionDefinition.name,
          description: permissionDefinition.description,
          category: permissionDefinition.category,
          staffModuleId,
        },
        create: {
          key: permissionDefinition.key,
          name: permissionDefinition.name,
          description: permissionDefinition.description,
          category: permissionDefinition.category,
          staffModuleId,
        },
        select: { id: true },
      });

      permissionIds.push(permission.id);
    }

    const suspendedRole = await tx.staffRole.upsert({
      where: { name: 'Suspendido' },
      update: {
        description:
          'Rol técnico para administradores Staff suspendidos sin permisos asignados.',
        isActive: true,
      },
      create: {
        name: 'Suspendido',
        description:
          'Rol técnico para administradores Staff suspendidos sin permisos asignados.',
        isActive: true,
      },
      select: { id: true },
    });

    await tx.stafRolePermission.deleteMany({
      where: { staffRoleId: suspendedRole.id },
    });

    const administratorRole = await tx.staffRole.findUnique({
      where: { name: 'Administrador' },
      select: { id: true },
    });

    if (!administratorRole) {
      throw new Error(
        'No existe el rol Staff "Administrador"; no se asignaron permisos',
      );
    }

    await tx.staffRole.update({
      where: { id: administratorRole.id },
      data: { isActive: true },
    });

    await tx.stafRolePermission.deleteMany({
      where: { staffRoleId: administratorRole.id },
    });

    await tx.stafRolePermission.createMany({
      data: permissionIds.map((staffPermissionId) => ({
        staffRoleId: administratorRole.id,
        staffPermissionId,
      })),
      skipDuplicates: true,
    });

    return {
      modules: moduleIds.size,
      permissions: permissionIds.length,
      role: 'Administrador',
    };
  });
}

async function main() {
  const result = await seedAdminStaffRbacPermissions(prisma);
  console.log(
    `Seed Staff RBAC completado: ${result.modules} módulos y ${result.permissions} permisos asignados al rol ${result.role}.`,
  );
}

if (require.main === module) {
  main()
    .catch((error: unknown) => {
      console.error(
        error instanceof Error
          ? `Error en seed Staff RBAC: ${error.message}`
          : 'Error desconocido en seed Staff RBAC',
      );
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
