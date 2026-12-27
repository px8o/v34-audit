const byId = (id) => document.getElementById(id);
const all = (s) => [...document.querySelectorAll(s)];
const toggle = byId("theme");
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  toggle.setAttribute(
    "aria-label",
    "Switch to " + (dark ? "light" : "dark") + " theme",
  );
}
let preference;
try {
  preference = localStorage.getItem("v34-theme");
} catch {}
const system = matchMedia("(prefers-color-scheme: dark)");
setTheme(preference ? preference === "dark" : system.matches);
system.onchange = () => {
  if (!preference) setTheme(system.matches);
};
toggle.hidden = false;
toggle.onclick = () => {
  setTheme(document.documentElement.dataset.theme !== "dark");
  preference = document.documentElement.dataset.theme;
  try {
    localStorage.setItem("v34-theme", preference);
  } catch {}
};
function view(name) {
  byId("formatted").hidden = name !== "formatted";
  byId("raw").hidden = name !== "raw";
  for (const t of all("[data-view]"))
    t.setAttribute("aria-pressed", String(t.dataset.view === name));
}
if (byId("markdown")) {
  document.querySelector(".tabs").hidden = byId("copy").hidden = false;
  for (const t of all("[data-view]")) t.onclick = () => view(t.dataset.view);
  const copy = byId("copy"),
    original = copy.innerHTML;
  copy.onclick = async () => {
    const input = byId("markdown");
    try {
      await navigator.clipboard.writeText(input.value);
      copy.textContent = "Copied!";
    } catch {
      view("raw");
      input.focus();
      input.select();
      copy.textContent = "Text selected";
    }
    setTimeout(() => (copy.innerHTML = original), 2200);
  };
}
const filters = document.querySelector(".filters");
function clear() {
  filters.querySelector("input").value =
    byId("type").value =
    byId("state").value =
      "";
}
function filter(update = false) {
  const input = filters.querySelector("input"),
    type = byId("type").value,
    state = byId("state").value,
    q = input.value.toLowerCase().trim();
  let n = 0;
  for (const entry of all(".entry")) {
    entry.hidden = !!(
      (type && entry.dataset.type !== type) ||
      (state &&
        (state === "Modified"
          ? !["Added", "Changed", "Removed"].includes(entry.dataset.state)
          : entry.dataset.state.toLowerCase() !== state.toLowerCase())) ||
      (q && !(entry.id + " " + entry.textContent).toLowerCase().includes(q))
    );
    if (!entry.hidden) n++;
  }
  for (const group of all(".e-group")) {
    const count = group.querySelectorAll(".entry:not([hidden])").length;
    group.hidden = count === 0;
    group.querySelector("h2 span").textContent = count;
  }
  filters.querySelector("output").textContent = n
    ? n + " result" + (n === 1 ? "" : "s")
    : "No matches. Try a different filter.";
  if (update) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ type, state, q: input.value }))
      if (v) params.set(k, v);
    history.replaceState(
      null,
      "",
      location.pathname + (params.size ? "?" + params : ""),
    );
  }
}
if (filters) {
  filters.hidden = false;
  const param = new URLSearchParams(location.search);
  for (const key of ["type", "state"]) byId(key).value = param.get(key) || "";
  filters.querySelector("input").value = param.get("q") || "";
  filters.oninput = () => filter(true);
  byId("reset").onclick = () => {
    clear();
    filter(true);
  };
  filter();
}
function target() {
  const id = decodeURIComponent(location.hash.slice(1));
  const el = byId(id);
  if (!el) return;
  if (el.tagName === "DETAILS") el.open = true;
  if (el.hidden && filters) {
    clear();
    filter();
    history.replaceState(null, "", location.pathname + location.hash);
  }
  if (id.startsWith("step-")) view("formatted");
  el.scrollIntoView({ block: "start" });
}
window.addEventListener("hashchange", target);
document.addEventListener("click", (e) => {
  if (e.target.closest("a")?.hash === location.hash && location.hash) target();
});
target();
