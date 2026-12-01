export function escapePdfText(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

export function buildAnalysisPdfDocument({ title, subtitle = "", contentHtml, contentStyles = "" }) {
  return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapePdfText(title)}</title>
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; padding: 32px 40px; color: #252838; background: #fff;
      font: 16px/1.7 -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans CJK JP", "Noto Sans", sans-serif;
      overflow-wrap: break-word; }
    .pdf-header { border-bottom: 2px solid #74637b; padding-bottom: 16px; margin-bottom: 22px; }
    .pdf-brand { margin: 0 0 4px; color: #5e4866; font-size: 15px; font-weight: 700; }
    h1 { margin: 0; color: #302039; font-size: 30px; line-height: 1.35; }
    .pdf-subtitle { margin: 6px 0 0; color: #524b5d; font-size: 15px; }
    h2, h3 { margin: 0 0 8px; color: #302039; line-height: 1.4; break-after: avoid; page-break-after: avoid; }
    h2 { font-size: 22px; }
    p { margin: 0 0 12px; orphans: 3; widows: 3; }
    .pdf-block { break-inside: avoid; page-break-inside: avoid; }
    ${contentStyles}
  </style>
</head>
<body>
  <header class="pdf-header">
    <p class="pdf-brand">Emlis</p>
    <h1>${escapePdfText(title)}</h1>
    ${subtitle ? `<p class="pdf-subtitle">${escapePdfText(subtitle)}</p>` : ""}
  </header>
  <main>${contentHtml}</main>
</body>
</html>`;
}
