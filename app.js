/* FOUNDRY-BUILT · Image Format Converter — Foundry Tools (web surface).
   Native Canvas API. Convert JPG/PNG/WebP/AVIF locally, with quality control and
   batch support. Images never leave the browser. */
(function () {
  "use strict";
  const { el, dropzone, download, bytes, readFile } = RW;
  const app = document.getElementById("app");
  let items = [];

  function render() {
    const dz = el("div.rw-drop", null, "Drop images here, or click to choose. ",
      el("div.rw-note", { style: { marginTop: ".3rem" } }, "Converted locally — never uploaded."));
    dropzone(dz, addFiles, { accept: "image/*", multiple: true });
    app.replaceChildren(el("div.rw-card", null, dz,
      el("div.rw-row", { style: { marginTop: "1rem" } },
        el("label.rw-label", { style: { margin: 0 } }, "Convert to:"),
        fmtSel(),
        el("label.rw-label", { style: { margin: 0 } }, "Quality:"),
        el("input", { id: "q", type: "range", min: "10", max: "100", value: "92", style: { width: "140px" }, oninput: e => document.getElementById("qv").textContent = e.target.value + "%" }),
        el("b", { id: "qv" }, "92%")),
      el("div.rw-row", { style: { marginTop: ".8rem" } },
        el("button.rw-btn", { onclick: convertAll }, "Convert & download all"),
        el("button.rw-btn.ghost", { onclick: () => { items = []; list(); } }, "Clear"))),
      el("div.rw-card", { id: "list" }));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    list();
  }

  function fmtSel() {
    const s = el("select", { id: "fmt", style: { maxWidth: "150px" } });
    [["image/png", "PNG"], ["image/jpeg", "JPEG"], ["image/webp", "WebP"], ["image/avif", "AVIF"]]
      .forEach(([v, t]) => s.append(el("option", { value: v }, t)));
    return s;
  }

  async function addFiles(files) {
    for (const f of files) {
      if (!f.type.startsWith("image/")) continue;
      const url = await readFile(f, "url"); const img = new Image();
      await new Promise(r => { img.onload = r; img.src = url; });
      items.push({ name: f.name, img, size: f.size });
    }
    list();
  }

  function list() {
    const l = document.getElementById("list");
    if (!items.length) { l.replaceChildren(el("p.rw-note", null, "No images yet.")); return; }
    l.replaceChildren(...items.map((it, i) =>
      el("div.rw-row", { style: { justifyContent: "space-between", padding: ".5rem 0", borderTop: i ? "1px solid var(--rw-line)" : "none" } },
        el("div.rw-row", null,
          el("img", { src: it.img.src, style: { width: "44px", height: "44px", objectFit: "cover", borderRadius: "6px", border: "1px solid var(--rw-line)" } }),
          el("div", null, el("b", null, it.name), el("div.rw-note", null, `${it.img.naturalWidth}×${it.img.naturalHeight} · ${bytes(it.size)}`))),
        el("div.rw-row", null,
          el("button.rw-btn.ghost", { onclick: () => one(it) }, "Convert"),
          el("button.rw-btn.ghost", { onclick: () => { items.splice(i, 1); list(); } }, "✕")))));
  }

  function render1(it) {
    const cv = document.createElement("canvas");
    cv.width = it.img.naturalWidth; cv.height = it.img.naturalHeight;
    const ctx = cv.getContext("2d");
    const mime = document.getElementById("fmt").value;
    if (mime === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height); }
    ctx.drawImage(it.img, 0, 0);
    const q = +document.getElementById("q").value / 100;
    const ext = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/avif": "avif" }[mime];
    const base = it.name.replace(/\.[^.]+$/, "");
    return new Promise(res => cv.toBlob(b => res({ blob: b, name: `${base}.${ext}` }), mime, q));
  }
  async function one(it) { const r = await render1(it); if (!r.blob) return alert("This browser can't export that format."); download(r.blob, r.name); }
  async function convertAll() { for (const it of items) await one(it); }

  render();
})();
