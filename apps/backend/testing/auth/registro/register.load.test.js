import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 30,
  duration: "10s",
};

const firstNames = [
  "Juan", "Pedro", "Luis", "Carlos", "Miguel", "Andres", "Jose", "Marco", "Diego", "Daniel"
];

const lastNames = [
  "Perez", "Gomez", "Lopez", "Ramirez", "Torres", "Flores", "Rojas", "Castillo", "Vargas", "Mendoza"
];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function () {
  const password = "Password123!";

  const payload = JSON.stringify({
    first_name: randomItem(firstNames),
    last_name: randomItem(lastNames),
    email: `user_${__VU}_${Date.now()}@test.com`,
    password: password,
    confirmPassword: password,
    phone: "+56912345678",
  });

  const params = {
    headers: {
      "Content-Type": "application/json",
    },
  };
/* http://localhost:3000/ */
/* https://globalcid.vynacode.com/auth/register */
  const res = http.post(
    "http://192.168.18.24:3000/auth/register",
    payload,
    params
  );

  check(res, {
    "status is 201": (r) => r.status === 201,
    "response time < 3000ms": (r) => r.timings.duration < 3000, // máximo 2s
  });
  

  console.log(
    `STATUS:${res.status} NAME:${JSON.parse(payload).first_name} ${JSON.parse(payload).last_name}`
  );

  sleep(1);
}
