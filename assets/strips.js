/**
 * Fraction strips. Plain script (works via file://).
 *
 * drawStrip(container, num, den, opts?)
 * drawStripPair(container, a, b, opts?)  — two equal-length strips stacked
 *   a/b: { num, den, label? }
 */
function drawStrip(container, num, den, opts) {
  const fill = (opts && opts.fill) || "#e87a3a";
  const empty = (opts && opts.empty) || "#ffffff";
  const label = opts && opts.label;
  const width = (opts && opts.width) || 520;
  const height = (opts && opts.height) || 36;

  const wrap = document.createElement("div");
  wrap.className = "strip-row";

  if (label !== false) {
    const lab = document.createElement("span");
    lab.className = "strip-label mono";
    lab.textContent = label || `${num}/${den}`;
    wrap.appendChild(lab);
  }

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("class", "strip");
  svg.setAttribute("aria-hidden", "true");

  const cell = width / den;
  for (let i = 0; i < den; i++) {
    const rect = document.createElementNS(svgNS, "rect");
    rect.setAttribute("x", i * cell);
    rect.setAttribute("y", 0);
    rect.setAttribute("width", cell);
    rect.setAttribute("height", height);
    rect.setAttribute("fill", i < num ? fill : empty);
    rect.setAttribute("stroke", "#1a2b3c");
    rect.setAttribute("stroke-width", "2");
    svg.appendChild(rect);
  }
  wrap.appendChild(svg);
  container.appendChild(wrap);
  return wrap;
}

function drawStripPair(container, a, b, opts) {
  container.innerHTML = "";
  container.classList.add("strip-pair");
  const fills = (opts && opts.fills) || ["#0d8f7b", "#e87a3a"];
  drawStrip(container, a.num, a.den, { fill: fills[0], label: a.label });
  drawStrip(container, b.num, b.den, { fill: fills[1], label: b.label });
}

window.drawStrip = drawStrip;
window.drawStripPair = drawStripPair;
