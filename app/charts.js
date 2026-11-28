/* PriceProof charts — SVG built only from the sourced price points in data.js.
   No smoothing, no invented intermediate values: the line connects exactly the
   points a source published, each labelled with its date/context. */
"use strict";

function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, "");
}
function money0(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

/* Small card sparkline: one dot per sourced point, last point = today. */
function sparkline(hist, verdict) {
  const w = 132, h = 36, pad = 4;
  const prices = hist.map(p => p[1]);
  let min = Math.min(...prices), max = Math.max(...prices);
  if (max - min < 0.01) { max = min * 1.05 + 1; min = min * 0.95; }
  const x = i => pad + (w - 2 * pad) * (hist.length === 1 ? 0.5 : i / (hist.length - 1));
  const y = v => pad + (h - 2 * pad) * (1 - (v - min) / (max - min));
  const pts = hist.map((p, i) => x(i).toFixed(1) + "," + y(p[1]).toFixed(1)).join(" ");
  const dots = hist.map((p, i) =>
    `<circle cx="${x(i).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="${i === hist.length - 1 ? 3 : 2}" class="${i === hist.length - 1 ? "spark-today" : "spark-dot"}"/>`).join("");
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}" class="spark-line"/>${dots}</svg>`;
}

/* Detail chart: dashed line at the usual/list level, a marker for the lowest
   documented price before today, and every sourced point labelled. */
function bigChart(deal) {
  const hist = deal.hist;
  const w = 640, h = 250, padL = 58, padR = 16, padT = 26, padB = 46;
  const prices = hist.map(p => p[1]).concat([deal.usual]);
  let min = Math.min(...prices), max = Math.max(...prices);
  const span = Math.max(max - min, max * 0.08, 1);
  min = Math.max(0, min - span * 0.12); max = max + span * 0.12;
  const iw = w - padL - padR, ih = h - padT - padB;
  const x = i => padL + iw * (hist.length === 1 ? 0.5 : i / (hist.length - 1));
  const y = v => padT + ih * (1 - (v - min) / (max - min));
  const prior = hist.slice(0, -1);
  const priorLow = prior.length ? Math.min(...prior.map(p => p[1])) : null;
  let s = `<svg class="bigchart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Price history chart for ${deal.name}">`;
  // usual / list dashed line
  s += `<line x1="${padL}" y1="${y(deal.usual)}" x2="${w - padR}" y2="${y(deal.usual)}" class="bc-usual"/>`;
  s += `<text x="${padL - 6}" y="${y(deal.usual) + 4}" class="bc-axis bc-usual-label" text-anchor="end">${money(deal.usual)}</text>`;
  s += `<text x="${w - padR}" y="${y(deal.usual) - 6}" class="bc-note" text-anchor="end">${deal.usualLabel}</text>`;
  // lowest documented before today
  if (priorLow !== null && Math.abs(priorLow - deal.usual) > 0.009) {
    s += `<line x1="${padL}" y1="${y(priorLow)}" x2="${w - padR}" y2="${y(priorLow)}" class="bc-prior"/>`;
    s += `<text x="${padL - 6}" y="${y(priorLow) + 4}" class="bc-axis" text-anchor="end">${money(priorLow)}</text>`;
    s += `<text x="${w - padR}" y="${y(priorLow) + 14}" class="bc-note" text-anchor="end">lowest documented before today</text>`;
  }
  // connecting line through sourced points only
  s += `<polyline points="${hist.map((p, i) => x(i).toFixed(1) + "," + y(p[1]).toFixed(1)).join(" ")}" class="bc-line"/>`;
  hist.forEach((p, i) => {
    const last = i === hist.length - 1;
    s += `<circle cx="${x(i)}" cy="${y(p[1])}" r="${last ? 5 : 3.5}" class="${last ? "bc-today" : "bc-dot"}"/>`;
    const anchor = i === 0 ? "start" : (last ? "end" : "middle");
    s += `<text x="${x(i)}" y="${y(p[1]) - 10}" class="bc-price" text-anchor="${anchor}">${money(p[1])}</text>`;
    s += `<text x="${x(i)}" y="${h - 24}" class="bc-label" text-anchor="${anchor}">${p[0]}</text>`;
  });
  s += `<text x="${padL}" y="${h - 6}" class="bc-note">Points are only the prices a named source actually published — nothing interpolated. Source: ${deal.source}.</text>`;
  s += `</svg>`;
  return s;
}
