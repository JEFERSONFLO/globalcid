import assert from "node:assert/strict";
import test from "node:test";

import {
  buildDriverDetailPath,
  buildDriverListQuery,
} from "./driver-list.contract.ts";

test("serializes pagination and trimmed driver filters for the API", () => {
  const query = buildDriverListQuery({
    page: 2,
    limit: 25,
    search: "  ABC-123  ",
    status: "Pending",
  });

  assert.deepEqual(Object.fromEntries(query), {
    page: "2",
    limit: "25",
    search: "ABC-123",
    status: "Pending",
  });
});

test("omits empty optional driver filters", () => {
  const query = buildDriverListQuery({
    page: 1,
    limit: 10,
    search: "   ",
  });

  assert.deepEqual(Object.fromEntries(query), {
    page: "1",
    limit: "10",
  });
});

test("builds the protected admin driver detail endpoint", () => {
  assert.equal(
    buildDriverDetailPath("driver id/1"),
    "driver/admin/driver%20id%2F1/details",
  );
});
