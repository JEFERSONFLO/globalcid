import { UserMeResponse } from "@/features/user/types/user.dto";
import { getDb } from "./db";

export type ChatCacheRole = "passenger" | "driver";

let chatCacheInitialization: Promise<void> | null = null;

export const createChatCacheTables = async () => {
  if (!chatCacheInitialization) {
    chatCacheInitialization = (async () => {
      const db = await getDb();
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS ChatConversationCache (
          account_id TEXT NOT NULL,
          role TEXT NOT NULL,
          chat_id TEXT NOT NULL,
          payload TEXT NOT NULL,
          activity_at TEXT NOT NULL,
          PRIMARY KEY (account_id, role, chat_id)
        );
        CREATE INDEX IF NOT EXISTS ChatConversationCache_activity
          ON ChatConversationCache(account_id, role, activity_at DESC);
        CREATE TABLE IF NOT EXISTS ChatMessageCache (
          account_id TEXT NOT NULL,
          role TEXT NOT NULL,
          chat_id TEXT NOT NULL,
          message_id TEXT NOT NULL,
          payload TEXT NOT NULL,
          created_at TEXT NOT NULL,
          PRIMARY KEY (account_id, role, chat_id, message_id)
        );
        CREATE INDEX IF NOT EXISTS ChatMessageCache_created
          ON ChatMessageCache(account_id, role, chat_id, created_at DESC);
      `);
    })().catch((error) => {
      chatCacheInitialization = null;
      throw error;
    });
  }
  await chatCacheInitialization;
};

export const saveChatConversations = async (
  accountId: string,
  role: ChatCacheRole,
  chats: any[],
) => {
  if (!accountId || chats.length === 0) return;
  const db = await getDb();
  await createChatCacheTables();
  for (const chat of chats) {
    if (!chat?.id) continue;
    await db.runAsync(
      `INSERT OR REPLACE INTO ChatConversationCache
       (account_id, role, chat_id, payload, activity_at)
       VALUES (?, ?, ?, ?, ?)`,
      [
        accountId,
        role,
        String(chat.id),
        JSON.stringify(chat),
        String(chat.time || ""),
      ],
    );
  }
};

export const getCachedChatConversations = async (
  accountId: string,
  role: ChatCacheRole,
  limit: number,
  offset: number = 0,
): Promise<any[]> => {
  if (!accountId) return [];
  const db = await getDb();
  await createChatCacheTables();
  const rows = await db.getAllAsync<{ payload: string }>(
    `SELECT payload FROM ChatConversationCache
     WHERE account_id = ? AND role = ?
     ORDER BY activity_at DESC LIMIT ? OFFSET ?`,
    [accountId, role, limit, offset],
  );
  return rows.flatMap((row) => {
    try {
      return [JSON.parse(row.payload)];
    } catch {
      return [];
    }
  });
};

export const saveChatMessages = async (
  accountId: string,
  role: ChatCacheRole,
  chatId: string,
  messages: any[],
) => {
  if (!accountId || !chatId || messages.length === 0) return;
  const db = await getDb();
  await createChatCacheTables();
  for (const message of messages) {
    if (!message?.id) continue;
    const normalized = {
      ...message,
      chatId: message.chatId || chatId,
      createdAt: message.createdAt || message.at,
    };
    await db.runAsync(
      `INSERT OR REPLACE INTO ChatMessageCache
       (account_id, role, chat_id, message_id, payload, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        accountId,
        role,
        chatId,
        String(message.id),
        JSON.stringify(normalized),
        String(normalized.createdAt || ""),
      ],
    );
  }
};

export const getCachedChatMessages = async (
  accountId: string,
  role: ChatCacheRole,
  chatId: string,
  limit: number,
  offset: number = 0,
): Promise<any[]> => {
  if (!accountId || !chatId) return [];
  const db = await getDb();
  await createChatCacheTables();
  const rows = await db.getAllAsync<{ payload: string }>(
    `SELECT payload FROM ChatMessageCache
     WHERE account_id = ? AND role = ? AND chat_id = ?
     ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [accountId, role, chatId, limit, offset],
  );
  return rows
    .flatMap((row) => {
      try {
        return [JSON.parse(row.payload)];
      } catch {
        return [];
      }
    })
    .reverse();
};

export const clearChatCache = async () => {
  const db = await getDb();
  await createChatCacheTables();
  await db.execAsync(`
    DELETE FROM ChatConversationCache;
    DELETE FROM ChatMessageCache;
  `);
};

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

export const saveUser = async (user: UserMeResponse) => {
  const db = await getDb();
  const fixedId = "1";
  const existing = await db.getAllAsync(`SELECT id FROM UserMe WHERE id = ?`, [
    fixedId,
  ]);

  if (existing.length > 0) {
    await db.runAsync(
      `UPDATE UserMe
       SET first_name = ?, last_name = ?, dni = ?, created_at = ?, avatar = ?,
           account_id = ?, account_email = ?, account_phone = ?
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
      ],
    );
    return;
  }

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
    ],
  );
};

export const getUser = async (): Promise<UserMeResponse | null> => {
  const db = await getDb();
  const rows = await db.getAllAsync(`SELECT * FROM UserMe WHERE id = '1'`);
  if (rows.length === 0) return null;
  const row: any = rows[0];
  return {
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
};

export const deleteUser = async () => {
  const db = await getDb();
  await db.runAsync(`DELETE FROM UserMe WHERE id = '1'`);
};
