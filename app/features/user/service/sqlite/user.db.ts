/* import { getDb } from "@/services/sqlite/db";
import { UserMeResponse } from "../../types/user.dto";

// CREATE TABLE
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
};

// CREATE or UPDATE
export const saveUser = async (user: UserMeResponse) => {
  const db = await getDb();
  await db.runAsync(
    `REPLACE INTO UserMe 
     (id, first_name, last_name, dni, created_at, avatar, account_id, account_email, account_phone) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user.id,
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
};

// READ
export const getUser = async (): Promise<UserMeResponse | null> => {
  const db = await getDb();
  const rows = await db.getAllAsync(`SELECT * FROM UserMe LIMIT 1`);
  if (rows.length === 0) return null;

  const row: any = rows[0];
  return {
    id: row.id,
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
};

// DELETE
export const deleteUser = async (id: string) => {
  const db = await getDb();
  await db.runAsync(`DELETE FROM UserMe WHERE id = ?`, [id]);
};

// READ ALL
export const getAllUsers = async (): Promise<UserMeResponse[]> => {
  const db = await getDb();
  const rows = await db.getAllAsync(`SELECT * FROM UserMe`);
  return rows.map((row: any) => ({
    id: row.id,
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
  }));
};
 */
