// register.seed.test.js
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
    vus: 1,
    iterations: 1,
};

const BASE_URL = "http://192.168.18.24:3000";
const PASSWORD = "Password123!";
const TOTAL_USERS = 100;
const OFFSET = 100; // 👈 empieza desde 101

export default function () {
    for (let i = 1; i <= TOTAL_USERS; i++) {
        const index = OFFSET + i; // 101 → 200
        const email = `load_user_${index}@test.com`;

        const payload = JSON.stringify({
            first_name: "Load",
            last_name: `User${index}`,
            email,
            password: PASSWORD,
            confirmPassword: PASSWORD,
            phone: `+56900000${String(index).padStart(3, "0")}`,
        });

        const res = http.post(`${BASE_URL}/auth/register`, payload, {
            headers: { "Content-Type": "application/json" },
        });

        check(res, {
            "created": (r) => r.status === 201,
        });

        sleep(0.05);
    }
}
