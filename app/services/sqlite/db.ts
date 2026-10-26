import * as SQLite from "expo-sqlite";

const databaseName = "reservasApp";
let db: SQLite.SQLiteDatabase | null = null;

export const getDb = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!db) {
    db = await SQLite.openDatabaseAsync(databaseName);
  }
  return db;
};
