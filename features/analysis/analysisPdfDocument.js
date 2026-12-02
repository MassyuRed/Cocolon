// The app's Emlis wordmark (CormorantGaramond-Bold with the app header spacing)
// as outlines so the native PDF renderer needs no font or network load.
const EMLIS_PDF_WORDMARK = `<svg class="pdf-brand" role="img" aria-label="Emlis" viewBox="0 -725 2378 736" xmlns="http://www.w3.org/2000/svg">
  <path d="M483 0H41Q38 0 38.0 -6.0Q38 -12 41 -12Q72 -12 87.0 -17.0Q102 -22 107.0 -37.0Q112 -52 112 -81V-544Q112 -573 107.0 -587.5Q102 -602 87.0 -607.5Q72 -613 41 -613Q38 -613 38.0 -619.0Q38 -625 41 -625H465Q475 -625 475 -616L477 -483Q477 -481 472.0 -480.0Q467 -479 465 -482Q449 -541 411.0 -568.5Q373 -596 311 -596H281Q261 -596 248.0 -590.5Q235 -585 229.0 -573.0Q223 -561 223 -543V-85Q223 -66 228.0 -53.0Q233 -40 243.0 -34.0Q253 -28 269 -28H302Q380 -28 427.0 -60.0Q474 -92 496 -159Q497 -162 502.5 -160.5Q508 -159 508 -157Q504 -128 501.0 -88.5Q498 -49 498 -15Q498 0 483 0ZM427 -223Q427 -264 396.0 -287.5Q365 -311 305 -311H170V-339H306Q365 -339 395.5 -359.5Q426 -380 426 -415Q426 -418 431.5 -418.0Q437 -418 437 -415Q437 -382 436.5 -363.5Q436 -345 436 -325Q436 -300 437.5 -276.0Q439 -252 439 -223Q439 -221 433.0 -221.0Q427 -221 427 -223Z"/>
  <path d="M1160 0Q1157 0 1157.0 -6.0Q1157 -12 1160 -12Q1191 -12 1202.5 -26.5Q1214 -41 1214 -81V-225Q1214 -331 1139 -331Q1108 -331 1079.0 -316.0Q1050 -301 1032 -275L1027 -287Q1061 -337 1103.5 -367.5Q1146 -398 1196 -398Q1249 -398 1278.0 -367.5Q1307 -337 1307 -273V-81Q1307 -41 1318.5 -26.5Q1330 -12 1361 -12Q1365 -12 1365.0 -6.0Q1365 0 1361 0Q1341 0 1315.0 -1.0Q1289 -2 1260 -2Q1232 -2 1206.0 -1.0Q1180 0 1160 0ZM898 0Q895 0 895.0 -6.0Q895 -12 898 -12Q929 -12 940.5 -26.5Q952 -41 952 -81V-225Q952 -331 877 -331Q846 -331 817.0 -316.0Q788 -301 770 -275L765 -287Q799 -337 841.5 -367.5Q884 -398 934 -398Q987 -398 1016.0 -369.0Q1045 -340 1045 -284V-81Q1045 -41 1056.5 -26.5Q1068 -12 1099 -12Q1103 -12 1103.0 -6.0Q1103 0 1099 0Q1079 0 1053.0 -1.0Q1027 -2 998 -2Q970 -2 944.0 -1.0Q918 0 898 0ZM641 0Q638 0 638.0 -6.0Q638 -12 641 -12Q672 -12 683.0 -26.5Q694 -41 694 -81V-269Q694 -300 687.0 -314.5Q680 -329 663 -329Q654 -329 642.0 -325.5Q630 -322 615 -315Q611 -313 609.0 -319.0Q607 -325 609 -326L748 -394Q754 -396 755 -396Q766 -396 777.0 -372.0Q788 -348 788 -303V-81Q788 -41 799.5 -26.5Q811 -12 842 -12Q845 -12 845.0 -6.0Q845 0 842 0Q822 0 796.0 -1.0Q770 -2 741 -2Q713 -2 687.0 -1.0Q661 0 641 0Z"/>
  <path d="M1464 0Q1462 0 1462.0 -6.0Q1462 -12 1464 -12Q1495 -12 1506.5 -26.5Q1518 -41 1518 -81L1519 -589Q1519 -623 1513.0 -638.5Q1507 -654 1490 -654Q1477 -654 1452 -643Q1449 -642 1446.0 -648.0Q1443 -654 1445 -655L1592 -724Q1594 -725 1596 -725Q1601 -725 1607.0 -720.5Q1613 -716 1613 -712V-81Q1613 -41 1624.0 -26.5Q1635 -12 1666 -12Q1670 -12 1670.0 -6.0Q1670 0 1666 0Q1647 0 1620.5 -1.0Q1594 -2 1565 -2Q1536 -2 1510.0 -1.0Q1484 0 1464 0Z"/>
  <path d="M1786 0Q1783 0 1783.0 -6.0Q1783 -12 1786 -12Q1817 -12 1828.0 -26.5Q1839 -41 1839 -81V-260Q1839 -293 1832.5 -308.5Q1826 -324 1809 -324Q1802 -324 1792.5 -321.0Q1783 -318 1772 -313Q1768 -312 1765.5 -318.0Q1763 -324 1766 -325L1917 -395Q1919 -396 1920 -396Q1925 -396 1930.0 -391.0Q1935 -386 1935 -382Q1935 -370 1934.0 -342.0Q1933 -314 1933 -262V-81Q1933 -41 1944.5 -26.5Q1956 -12 1987 -12Q1990 -12 1990.0 -6.0Q1990 0 1987 0Q1967 0 1941.0 -1.0Q1915 -2 1886 -2Q1858 -2 1832.0 -1.0Q1806 0 1786 0ZM1882 -495Q1854 -495 1837.5 -511.0Q1821 -527 1821 -556Q1821 -582 1837.5 -597.5Q1854 -613 1882 -613Q1910 -613 1925.0 -597.5Q1940 -582 1940 -556Q1940 -495 1882 -495Z"/>
  <path d="M2178 -338Q2178 -317 2189.5 -300.5Q2201 -284 2219.0 -270.5Q2237 -257 2258 -244Q2283 -230 2307.0 -214.5Q2331 -199 2347.0 -177.0Q2363 -155 2363 -120Q2363 -88 2346.5 -57.5Q2330 -27 2297.0 -8.0Q2264 11 2214 11Q2189 11 2164.0 5.5Q2139 0 2110 -16Q2108 -18 2106.0 -21.0Q2104 -24 2104 -28L2102 -127Q2102 -130 2107.5 -130.5Q2113 -131 2114 -129Q2125 -97 2145.0 -69.5Q2165 -42 2190.5 -25.5Q2216 -9 2242 -9Q2262 -9 2275.0 -21.5Q2288 -34 2288 -60Q2288 -88 2275.5 -106.5Q2263 -125 2244.0 -138.5Q2225 -152 2205 -163Q2182 -176 2159.0 -190.0Q2136 -204 2121.0 -225.5Q2106 -247 2106 -282Q2106 -324 2127.0 -349.0Q2148 -374 2181.5 -385.0Q2215 -396 2251 -396Q2273 -396 2291.5 -393.0Q2310 -390 2334 -381Q2343 -378 2343 -370Q2343 -350 2342.0 -328.5Q2341 -307 2341 -281Q2341 -278 2335.0 -278.0Q2329 -278 2329 -281Q2329 -300 2313.5 -322.0Q2298 -344 2273.0 -360.5Q2248 -377 2219 -377Q2205 -377 2191.5 -370.0Q2178 -363 2178 -338Z"/>
</svg>`;

export function escapePdfText(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

export function renderAnalysisPdfPageHeader(content, className = "") {
  return `<header class="pdf-page-header ${className}">${EMLIS_PDF_WORDMARK}${content}</header>`;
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
    .pdf-page-header { position: relative; min-height: 22px; padding-right: 90px;
      break-inside: avoid; page-break-inside: avoid; break-after: avoid; page-break-after: avoid; }
    .pdf-brand { position: absolute; top: 3px; right: 0; display: block;
      width: 68px; height: 21px; fill: #800020; }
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
  ${renderAnalysisPdfPageHeader(`<h1>${escapePdfText(title)}</h1>
    ${subtitle ? `<p class="pdf-subtitle">${escapePdfText(subtitle)}</p>` : ""}`, "pdf-header")}
  <main>${contentHtml}</main>
</body>
</html>`;
}
