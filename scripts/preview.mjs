import { createServer } from "node:http";
import { existsSync, createReadStream } from "node:fs";
import { extname } from "node:path";
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
};
createServer((req, res) => {
  const p = new URL(req.url, "http://localhost").pathname.match(
    /^\/v34-audit\/([A-Za-z0-9.-]*)$/,
  )?.[1];
  const f = "docs/" + (p || "index.html");
  const mime = types[extname(f)];
  if (p === undefined || !mime || !existsSync(f))
    return res.writeHead(404).end();
  res.writeHead(200, { "content-type": mime });
  createReadStream(f).pipe(res);
}).listen(4194, "127.0.0.1", () =>
  console.log("http://127.0.0.1:4194/v34-audit/"),
);
