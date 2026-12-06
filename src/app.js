(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const out = $("output"), err = $("error"), bar = $("bar"), label = $("label"), tips = $("tips"), checker = $("checker");
  function opts() {
    return { length: Number($("length").value), lower: $("lower").checked, upper: $("upper").checked, digits: $("digits").checked, symbols: $("symbols").checked };
  }
  function show(pw) {
    const s = PasswordTools.strength(pw);
    bar.style.width = Math.min(100, (s.bits / 100) * 100) + "%";
    bar.dataset.level = s.label.toLowerCase().replace(" ", "-");
    label.textContent = pw ? `${s.label} (${s.bits} bits)` : "";
    tips.textContent = "";
    for (const t of s.tips) { const li = document.createElement("li"); li.textContent = t; tips.appendChild(li); }
  }
  function gen() {
    err.textContent = "";
    $("length-value").textContent = $("length").value;
    try { const pw = PasswordTools.generate(opts()); out.value = pw; show(pw); }
    catch (e) { out.value = ""; err.textContent = e.message; show(""); }
  }
  $("generate").addEventListener("click", gen);
  for (const id of ["length", "lower", "upper", "digits", "symbols"]) $(id).addEventListener("input", gen);
  $("copy").addEventListener("click", async () => {
    if (!out.value) return;
    try { await navigator.clipboard.writeText(out.value); $("copy").textContent = "Copied!"; }
    catch (e) { out.select(); $("copy").textContent = "Press Ctrl+C"; }
    setTimeout(() => ($("copy").textContent = "Copy"), 1500);
  });
  checker.addEventListener("input", () => {
    const s = PasswordTools.strength(checker.value);
    $("check-label").textContent = checker.value ? `${s.label} (${s.bits} bits)` : "";
    $("check-bar").style.width = Math.min(100, s.bits) + "%";
    $("check-bar").dataset.level = s.label.toLowerCase().replace(" ", "-");
  });
  gen();
})();
