/**
 * Draws `numerator / denominator` as pizzas cut in `denominator` slices.
 * Slices fill pizza by pizza. Plain script (works via file://).
 */
function drawPizzas(container, numerator, denominator, opts) {
  const size = (opts && opts.size) || 76;
  const fill = (opts && opts.fill) || "#e87a3a";
  const pizzas = Math.max(1, Math.ceil(numerator / denominator));
  const r = size / 2 - 3;
  const c = size / 2;

  container.innerHTML = "";
  container.classList.add("pizzas");

  let left = numerator;
  for (let p = 0; p < pizzas; p++) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
    svg.setAttribute("aria-hidden", "true");

    for (let s = 0; s < denominator; s++) {
      const a0 = (s / denominator) * 2 * Math.PI - Math.PI / 2;
      const a1 = ((s + 1) / denominator) * 2 * Math.PI - Math.PI / 2;
      const x0 = c + r * Math.cos(a0);
      const y0 = c + r * Math.sin(a0);
      const x1 = c + r * Math.cos(a1);
      const y1 = c + r * Math.sin(a1);
      const large = a1 - a0 > Math.PI ? 1 : 0;

      const el =
        denominator === 1
          ? document.createElementNS("http://www.w3.org/2000/svg", "circle")
          : document.createElementNS("http://www.w3.org/2000/svg", "path");
      if (denominator === 1) {
        el.setAttribute("cx", c);
        el.setAttribute("cy", c);
        el.setAttribute("r", r);
      } else {
        el.setAttribute("d", `M${c},${c} L${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1} Z`);
      }
      el.setAttribute("fill", left > 0 ? fill : "#ffffff");
      el.setAttribute("stroke", "#1a2b3c");
      el.setAttribute("stroke-width", "2");
      el.setAttribute("stroke-linejoin", "round");
      svg.appendChild(el);
      left -= 1;
    }
    container.appendChild(svg);
  }
}

window.drawPizzas = drawPizzas;
