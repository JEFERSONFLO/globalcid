import http from "k6/http";
import { check } from "k6";

// 📦 cargar tokens (usuarios únicos)
const tokens = JSON.parse(open("./tokens.json"));

// 📸 cargar avatar
const avatar = open("./default.png", "b");

// ⚙️ configuración REALISTA
export const options = {
    vus: tokens.length,
    iterations: tokens.length,
};

export default function () {
    const user = tokens[__ITER];

    const payload = {
        alias: `driver_${__ITER}`,
        avatarUrl: http.file(avatar, "default.png", "image/png"),
    };

    const headers = {
        Authorization: `Bearer ${user.token}`,
    };

    const res = http.post(
        "http://192.168.18.24:3000/register-driver/create/profile/driver/account",
        payload,
        { headers }
    );

    // 🧾 LOG DE RESPUESTA
    console.log(`
=====================================
USER INDEX : ${__ITER}
STATUS     : ${res.status}
RESPONSE   : ${res.body}
=====================================
    `);

    check(res, {
        "status is 201 | 200 | 400 (expected)": (r) =>
            r.status === 201 ||
            r.status === 200 ||
            (r.status === 400 &&
                r.body &&
                r.body.includes("ya fue registrado como conductor")),

        "response < 3000ms": (r) => r.timings.duration < 3000,
    });
}
