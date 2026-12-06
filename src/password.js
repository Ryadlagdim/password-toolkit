/* Password generation and strength estimation. Pure logic: usable in the browser and in Node tests. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PasswordTools = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const SETS = {
    lower: "abcdefghijkmnopqrstuvwxyz",   // no l (looks like 1)
    upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",    // no I, O
    digits: "23456789",                   // no 0, 1
    symbols: "!@#$%^&*()-_=+[]{};:,.?",
  };
  const COMMON = ["password", "123456", "qwerty", "letmein", "welcome", "admin", "iloveyou", "abc123", "monkey", "dragon"];

  function defaultRandom(max) {
    // Unbiased random integer in [0, max) using rejection sampling over crypto randomness.
    const c = (typeof globalThis !== "undefined" && globalThis.crypto) || require("crypto").webcrypto;
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    do { c.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % max;
  }

  function generate(options = {}, random = defaultRandom) {
    const length = options.length === undefined ? 16 : options.length;
    if (!Number.isInteger(length) || length < 8 || length > 128) throw new RangeError("length must be an integer between 8 and 128");
    const enabled = Object.keys(SETS).filter((k) => options[k] !== false);
    if (!enabled.length) throw new Error("select at least one character type");
    const pool = enabled.map((k) => SETS[k]).join("");
    const chars = enabled.map((k) => SETS[k][random(SETS[k].length)]); // guarantee one of each selected type
    while (chars.length < length) chars.push(pool[random(pool.length)]);
    for (let i = chars.length - 1; i > 0; i--) { const j = random(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
    return chars.join("");
  }

  function poolSize(pw) {
    let n = 0;
    if (/[a-z]/.test(pw)) n += 26; if (/[A-Z]/.test(pw)) n += 26;
    if (/[0-9]/.test(pw)) n += 10; if (/[^A-Za-z0-9]/.test(pw)) n += 32;
    return n;
  }

  function entropyBits(pw) {
    if (!pw) return 0;
    let bits = pw.length * Math.log2(Math.max(poolSize(pw), 2));
    if (/(.)\1{2,}/.test(pw)) bits *= 0.8;                         // repeated characters
    if (/(0123|1234|2345|3456|abcd|bcde|qwer|asdf)/i.test(pw)) bits *= 0.7; // sequences
    if (COMMON.some((w) => pw.toLowerCase().includes(w))) bits = Math.min(bits, 28);
    return Math.round(bits * 10) / 10;
  }

  function strength(pw) {
    const bits = entropyBits(pw);
    const label = bits <= 28 ? "Very weak" : bits < 50 ? "Weak" : bits < 70 ? "Fair" : bits < 90 ? "Strong" : "Excellent";
    const tips = [];
    if (pw.length < 12) tips.push("Use at least 12 characters.");
    if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) tips.push("Mix upper and lower case letters.");
    if (!/[0-9]/.test(pw)) tips.push("Add digits.");
    if (!/[^A-Za-z0-9]/.test(pw)) tips.push("Add symbols.");
    if (COMMON.some((w) => pw.toLowerCase().includes(w))) tips.push("Avoid common words like 'password'.");
    return { bits, label, tips };
  }
  return { generate, entropyBits, strength, SETS };
});
