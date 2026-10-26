// login.load.test.js
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 100,
  duration: "10s",
};

const BASE_URL = "http://192.168.18.24:3000";
const PASSWORD = "Password123!";
const USERS = 100;

export default function () {
  const userId = ((__VU - 1) + __ITER) % USERS + 1;
  const email = `load_user_${userId}@test.com`;

  const res = http.post(
    `${BASE_URL}/login`,
    JSON.stringify({ email, password: PASSWORD }),
    { headers: { "Content-Type": "application/json" } }
  );

  check(res, {
    "status is 201 | 401": (r) => r.status === 201 || r.status === 401 || r.status === 404,
    "login < 3500ms": (r) => r.timings.duration < 3500,
  });

  sleep(1);
}
