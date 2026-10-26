import fs from "fs";

const BASE_URL = "http://192.168.18.24:3000";
const PASSWORD = "Password123!";
const USERS = 100;
const OFFSET = 100; // 👈 empieza desde 101

const tokens = [];

async function login(email) {
  try {
    const res = await fetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password: PASSWORD,
      }),
    });

    if (res.status !== 201) {
      console.log(`❌ ${email} -> ${res.status}`);
      return;
    }

    const body = await res.json();

    if (body?.access_token) {
      tokens.push({
        email,
        token: body.access_token,
      });
      console.log(`✅ ${email}`);
    }
  } catch (err) {
    console.error(`💥 ${email}`, err.message);
  }
}

async function main() {
  for (let i = 1; i <= USERS; i++) {
    const index = OFFSET + i; // 101 → 200
    const email = `load_user_${index}@test.com`;

    await login(email);
  }

  fs.writeFileSync(
    "tokens.json",
    JSON.stringify(tokens, null, 2)
  );

  console.log("\n==============================");
  console.log(`TOKENS GENERADOS: ${tokens.length}`);
  console.log("Archivo: tokens.json");
  console.log("==============================");
}

main();
