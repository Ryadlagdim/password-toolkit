const assert = require("assert");
const { generate, entropyBits, strength, SETS } = require("../src/password");
let passed = 0;
function test(name, fn) { fn(); passed++; console.log("ok - " + name); }

test("default length is 16 and contains every selected type", () => {
  for (let i = 0; i < 200; i++) {
    const pw = generate();
    assert.strictEqual(pw.length, 16);
    assert.ok(/[a-z]/.test(pw) && /[A-Z]/.test(pw) && /[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw));
  }
});
test("respects disabled character types", () => {
  const pw = generate({ length: 40, symbols: false, upper: false, digits: false });
  assert.ok(/^[a-z]+$/.test(pw));
});
test("never uses look-alike characters", () => {
  for (let i = 0; i < 100; i++) assert.ok(!/[lIO01]/.test(generate({ length: 64 })));
});
test("invalid options throw clear errors", () => {
  assert.throws(() => generate({ length: 4 }), /between 8 and 128/);
  assert.throws(() => generate({ length: 12.5 }), RangeError);
  assert.throws(() => generate({ lower: false, upper: false, digits: false, symbols: false }), /at least one/);
});
test("passwords are unique across calls", () => {
  const set = new Set(Array.from({ length: 500 }, () => generate()));
  assert.strictEqual(set.size, 500);
});
test("distribution is roughly uniform", () => {
  const counts = {}; const pool = SETS.digits;
  for (let i = 0; i < 20000; i++) { const c = generate({ length: 8, lower: false, upper: false, symbols: false })[0]; counts[c] = (counts[c] || 0) + 1; }
  for (const d of pool) assert.ok(counts[d] > 20000 / pool.length * 0.85 && counts[d] < 20000 / pool.length * 1.15, "digit " + d);
});
test("entropy grows with length and variety", () => {
  assert.ok(entropyBits("aaaaaaaa") < entropyBits("aB3$xY9!"));
  assert.ok(entropyBits("aB3$xY9!aB3$xY9!") > entropyBits("aB3$xY9!"));
  assert.strictEqual(entropyBits(""), 0);
});
test("common passwords are rated very weak", () => {
  assert.strictEqual(strength("Password123").label, "Very weak");
  assert.ok(strength("password").tips.some((t) => /common/.test(t)));
});
test("generated passwords rate Strong or better", () => {
  assert.ok(["Strong", "Excellent"].includes(strength(generate({ length: 20 })).label));
});
console.log(`${passed} tests passed`);
