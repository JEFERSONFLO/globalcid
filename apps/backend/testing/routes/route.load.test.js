import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 30,
  duration: "10s",
};

export default function () {
  const params = {
    headers: {
      "Content-Type": "application/json",
    },
  };

  const start = Date.now();

  const res = http.get(
    "http://localhost:3000/Routes/all",
    params
  );

  const duration = Date.now() - start;

  check(res, {
    "status is 200": (r) => r.status === 200,
    "response time < 500ms": (r) => r.timings.duration < 500,
  });

  console.log(
    `VU:${__VU} STATUS:${res.status} TIME:${duration}ms SIZE:${res.body?.length ?? 0}`
  );

  sleep(1);
}
