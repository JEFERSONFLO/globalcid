/* import * as SQLite from "expo-sqlite";

// Abrir DB con async
const db = SQLite.openDatabaseAsync("myapp.db");

export const initDB = async (): Promise<void> => {
  try {
    const tx = await db;
    // Ejecutar SQL para crear tabla
    await tx.execAsync(`
      CREATE TABLE IF NOT EXISTS user_token (
        id INTEGER PRIMARY KEY NOT NULL,
        token TEXT NOT NULL
      );
    `);
    console.log("Tabla user_token lista");
  } catch (error) {
    console.error("Error creando tabla:", error);
  }
};

export const saveToken = async (token: string): Promise<void> => {
  try {
    const tx = await db;
    // Usar runAsync para query parametrizada
    await tx.runAsync(
      `INSERT OR REPLACE INTO user_token (id, token) VALUES (1, ?);`,
      [token]
    );
  } catch (error) {
    console.error("Error guardando token:", error);
    throw error;
  }
};

export const getToken = async (): Promise<string | null> => {
  try {
    const tx = await db;
    // Obtener primer resultado (o null)
    const row = await tx.getFirstAsync(
      `SELECT token FROM user_token WHERE id = 1;`
    );
    return row ? "" : null;
  } catch (error) {
    console.error("Error obteniendo token:", error);
    throw error;
  }
};
 */
