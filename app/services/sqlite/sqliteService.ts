import { UserMeResponse } from "@/features/user/types/user.dto";
import { getDb } from "./db";

export const createUserTable = async () => {
  const db = await getDb();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS UserMe (
      id TEXT PRIMARY KEY NOT NULL,
      first_name TEXT,
      last_name TEXT,
      dni TEXT,
      created_at TEXT,
      avatar TEXT,
      account_id TEXT,
      account_email TEXT,
      account_phone TEXT
    );
  `);
  //console.log("✅ Tabla UserMe creada o verificada.");
};

export const saveUser = async (user: UserMeResponse) => {
  const db = await getDb();
  const fixedId = "1";

  //console.log("💾 Guardando usuario (si existe se actualiza, si no se crea):", {
  ///   ...user,
  //   id: fixedId,
  // });

  // Verificar si existe el usuario con id = 1
  const existing = await db.getAllAsync(`SELECT * FROM UserMe WHERE id = ?`, [
    fixedId,
  ]);

  if (existing.length > 0) {
    console.log("🔄 Usuario existente encontrado, actualizando...");

    await db.runAsync(
      `UPDATE UserMe 
       SET first_name = ?, 
           last_name = ?, 
           dni = ?, 
           created_at = ?, 
           avatar = ?, 
           account_id = ?, 
           account_email = ?, 
           account_phone = ?
       WHERE id = ?`,
      [
        user.first_name,
        user.last_name,
        user.dni,
        user.created_at,
        user.avatar,
        user.account.id,
        user.account.email,
        user.account.phone,
        fixedId,
      ]
    );

    //  console.log("✅ Usuario actualizado correctamente (id = 1).");
  } else {
    // console.log("🆕 No existe usuario, creando nuevo registro...");

    await db.runAsync(
      `INSERT INTO UserMe 
       (id, first_name, last_name, dni, created_at, avatar, account_id, account_email, account_phone) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fixedId,
        user.first_name,
        user.last_name,
        user.dni,
        user.created_at,
        user.avatar,
        user.account.id,
        user.account.email,
        user.account.phone,
      ]
    );

    //console.log("✅ Usuario creado correctamente con ID = 1.");
  }
};

export const getUser = async (): Promise<UserMeResponse | null> => {
  const db = await getDb();
  // console.log("📥 Obteniendo usuario desde SQLite...");

  const rows = await db.getAllAsync(`SELECT * FROM UserMe WHERE id = '1'`);
  /// console.log("🔎 Resultado crudo de la BD:", rows);

  if (rows.length === 0) {
    console.log("⚠️ No hay usuario guardado en SQLite.");
    return null;
  }

  const row: any = rows[0];

  const user: UserMeResponse = {
    id: "1",
    first_name: row.first_name,
    last_name: row.last_name,
    dni: row.dni,
    created_at: row.created_at,
    avatar: row.avatar,
    account: {
      id: row.account_id,
      email: row.account_email,
      phone: row.account_phone,
    },
  };

  // console.log("✅ Usuario obtenido desde SQLite:", user);
  return user;
};

export const deleteUser = async () => {
  const db = await getDb();
  // console.log("🗑️ Eliminando usuario (id = 1) de SQLite...");

  await db.runAsync(`DELETE FROM UserMe WHERE id = '1'`);

  const verify = await db.getAllAsync(`SELECT * FROM UserMe`);
  if (verify.length === 0) {
    // console.log("✅ Usuario eliminado correctamente (tabla vacía).");
  } else {
    //  console.log("⚠️ Aún quedan datos en la tabla UserMe:", verify);
  }
};
