import test from "node:test";
import assert from "node:assert/strict";

// Keep validation rules independently testable without requiring a live MongoDB instance.
const statuses = ["Applied", "Interview", "Assessment", "Selected", "Rejected"];
function validate(body, partial = false) {
  const errors = [];
  for (const field of ["company", "role"]) {
    if (!partial || body[field] !== undefined) {
      if (typeof body[field] !== "string" || !body[field].trim()) errors.push(`${field} is required`);
      else if (body[field].trim().length > 100) errors.push(`${field} too long`);
    }
  }
  if (body.status !== undefined && !statuses.includes(body.status)) errors.push("invalid status");
  if (body.jobUrl && !/^https?:\/\/.+/i.test(body.jobUrl)) errors.push("invalid URL");
  return errors;
}
test("accepts a valid application", () => {
  assert.deepEqual(validate({ company: "Acme", role: "Developer", status: "Applied" }), []);
});
test("rejects missing required fields", () => {
  assert.ok(validate({ company: "", role: "Developer" }).length > 0);
});
test("rejects unsupported status and malformed URL", () => {
  assert.deepEqual(validate({ company: "A", role: "B", status: "Unknown", jobUrl: "bad" }), ["invalid status", "invalid URL"]);
});
test("partial update validates only supplied required fields", () => {
  assert.deepEqual(validate({ status: "Interview" }, true), []);
});
