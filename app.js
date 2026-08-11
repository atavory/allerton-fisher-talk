/* global Reveal, RevealMath, RevealNotes */

const deck = new Reveal({
  width: 1600,
  height: 900,
  margin: 0,
  minScale: 0.2,
  maxScale: 1.5,
  hash: true,
  history: true,
  center: false,
  controls: false,
  controlsTutorial: false,
  controlsLayout: "edges",
  progress: false,
  slideNumber: false,
  navigationMode: "grid",
  transition: "slide",
  transitionSpeed: "default",
  backgroundTransition: "fade",
  pdfSeparateFragments: false,
  mathjax3: {
    tex: {
      inlineMath: [["$", "$"], ["\\(", "\\)"]],
      displayMath: [["$$", "$$"], ["\\[", "\\]"]],
    },
  },
  plugins: [RevealMath.MathJax3, RevealNotes],
});

const rail = document.querySelector(".chapter-rail");
const counter = document.querySelector(".slide-counter");
const horizontalSections = [...document.querySelectorAll(".slides > section")];

horizontalSections.forEach((section, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.title = section.dataset.chapter || `Section ${index + 1}`;
  button.setAttribute("aria-label", button.title);
  button.addEventListener("click", () => deck.slide(index, 0));
  rail.appendChild(button);
});

function updateChrome(event = {}) {
  const indices = deck.getIndices();
  const currentSlide = event.currentSlide || deck.getCurrentSlide();
  const buttons = [...rail.querySelectorAll("button")];

  buttons.forEach((button, index) => {
    button.classList.toggle("active", index === indices.h);
  });

  const dark = currentSlide?.classList.contains("chapter-slide");
  rail.classList.toggle("on-dark", dark);
  counter.classList.toggle("on-dark", dark);

  const verticalSlides = horizontalSections[indices.h]?.querySelectorAll(":scope > section");
  const verticalTotal = verticalSlides?.length || 1;
  counter.textContent = `${String(indices.h + 1).padStart(2, "0")} · ${String(
    indices.v + 1,
  ).padStart(2, "0")}/${String(verticalTotal).padStart(2, "0")}`;
}

const chartData = {
  depth: {
    depths: [0, 1, 2, 3, 4, 5],
    scales: [0.3, 0.186, 0.11532, 0.0714984, 0.044329, 0.027484],
    effective: [12, 9, 7, 5, 4, 2],
    rank: [18, 18, 18, 18, 18, 18],
    envelope: [13.2, 8.56, 5.69, 3.91, 2.8, 2.12],
  },
  exposure: {
    rho: [
      11.865, 39.917, 58.052, 78.25, 67.868, 41.214, 33.47, 14.347,
      13.661, 14.947, 5.496, 5.185, 4.328, 1.627, 0.705, 0.0075,
    ],
    coefficient: [
      1.059, 5.808, 5.924, 1.148, 0.918, 1.381, 60.969, 3.962,
      2.079, 66.615, 4.449, 6.525, 0.075, 0.93, 78.25, 0.873,
    ],
    curvature: [
      0.68286, 2.5956, 8.39068, 10.88565, 9.35743, 4.71659, 0.95889,
      2.48666, 2.75771, 0.63262, 0.80544, 0.7856, 0.46793, 0.105,
      0.002257, 0.00028,
    ],
    partial: [0.74084, 0.02093],
    ci: [0.02829, 0.14233],
  },
};

const SVG_NS = "http://www.w3.org/2000/svg";

function svgElement(name, attributes = {}, text = "") {
  const element = document.createElementNS(SVG_NS, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  if (text) element.textContent = text;
  return element;
}

function append(parent, name, attributes = {}, text = "") {
  const child = svgElement(name, attributes, text);
  parent.appendChild(child);
  return child;
}

function linePath(xs, ys, xScale, yScale) {
  return xs
    .map((x, index) => `${index ? "L" : "M"}${xScale(x)},${yScale(ys[index])}`)
    .join(" ");
}

function drawAxes(svg, plot, xTicks, yTicks, xScale, yScale, labels = {}) {
  yTicks.forEach((tick) => {
    const y = yScale(tick);
    append(svg, "line", {
      x1: plot.x,
      y1: y,
      x2: plot.x + plot.w,
      y2: y,
      class: "chart-grid",
    });
    append(
      svg,
      "text",
      { x: plot.x - 13, y: y + 5, "text-anchor": "end", class: "chart-tick" },
      labels.yFormat ? labels.yFormat(tick) : String(tick),
    );
  });

  xTicks.forEach((tick) => {
    const x = xScale(tick);
    append(
      svg,
      "text",
      { x, y: plot.y + plot.h + 23, "text-anchor": "middle", class: "chart-tick" },
      labels.xFormat ? labels.xFormat(tick) : String(tick),
    );
  });

  append(svg, "line", {
    x1: plot.x,
    y1: plot.y + plot.h,
    x2: plot.x + plot.w,
    y2: plot.y + plot.h,
    class: "chart-axis",
  });
  append(svg, "line", {
    x1: plot.x,
    y1: plot.y,
    x2: plot.x,
    y2: plot.y + plot.h,
    class: "chart-axis",
  });

  if (labels.x) {
    append(
      svg,
      "text",
      {
        x: plot.x + plot.w / 2,
        y: plot.y + plot.h + 48,
        "text-anchor": "middle",
        class: "chart-label",
      },
      labels.x,
    );
  }
  if (labels.y) {
    append(
      svg,
      "text",
      {
        x: plot.x - 51,
        y: plot.y + plot.h / 2,
        transform: `rotate(-90 ${plot.x - 51} ${plot.y + plot.h / 2})`,
        "text-anchor": "middle",
        class: "chart-label",
      },
      labels.y,
    );
  }
}

function renderDepthChart(container) {
  const data = chartData.depth;
  const svg = append(container, "svg", { viewBox: "0 0 1200 370", "aria-hidden": "true" });
  const left = { x: 76, y: 38, w: 575, h: 250 };
  const right = { x: 790, y: 38, w: 340, h: 250 };
  const xLeft = (value) => left.x + (value / 5) * left.w;
  const yLeft = (value) => left.y + left.h - (value / 18) * left.h;
  const logMin = Math.log10(0.025);
  const logMax = Math.log10(0.32);
  const xRight = (value) => right.x + (value / 5) * right.w;
  const yRight = (value) =>
    right.y + right.h - ((Math.log10(value) - logMin) / (logMax - logMin)) * right.h;

  append(svg, "text", { x: left.x, y: 20, class: "chart-title" }, "thresholded dimension vs. exact rank");
  drawAxes(svg, left, data.depths, [0, 6, 12, 18], xLeft, yLeft, {
    x: "depth ℓ",
    y: "dimension",
  });
  append(svg, "path", {
    d: linePath(data.depths, data.envelope, xLeft, yLeft),
    class: "chart-line envelope",
  });
  append(svg, "path", {
    d: linePath(data.depths, data.rank, xLeft, yLeft),
    class: "chart-line rank",
  });
  append(svg, "path", {
    d: linePath(data.depths, data.effective, xLeft, yLeft),
    class: "chart-line",
  });

  data.depths.forEach((depth, index) => {
    append(svg, "circle", {
      cx: xLeft(depth),
      cy: yLeft(data.effective[index]),
      r: 6,
      class: "chart-point",
      style: `--delay:${140 + index * 90}ms`,
    });
    append(svg, "circle", {
      cx: xLeft(depth),
      cy: yLeft(data.rank[index]),
      r: 4.5,
      class: "chart-point rank-point",
      style: `--delay:${210 + index * 90}ms`,
    });
  });

  append(svg, "line", { x1: 112, y1: 319, x2: 146, y2: 319, class: "chart-line" });
  append(svg, "text", { x: 154, y: 324, class: "chart-legend" }, "effective kτ");
  append(svg, "line", { x1: 280, y1: 319, x2: 314, y2: 319, class: "chart-line rank" });
  append(svg, "text", { x: 322, y: 324, class: "chart-legend" }, "rank");
  append(svg, "line", { x1: 405, y1: 319, x2: 439, y2: 319, class: "chart-line envelope" });
  append(svg, "text", { x: 447, y: 324, class: "chart-legend" }, "O(σ₀κˡ/Δ)+1");

  append(svg, "text", { x: right.x, y: 20, class: "chart-title" }, "genuine input contraction");
  drawAxes(svg, right, data.depths, [0.03, 0.1, 0.3], xRight, yRight, {
    x: "depth ℓ",
    y: "spread σℓ",
    yFormat: (value) => value.toFixed(2),
  });
  append(svg, "path", {
    d: linePath(data.depths, data.scales, xRight, yRight),
    class: "chart-line",
  });
  data.depths.forEach((depth, index) => {
    append(svg, "circle", {
      cx: xRight(depth),
      cy: yRight(data.scales[index]),
      r: 5,
      class: "chart-point",
      style: `--delay:${140 + index * 90}ms`,
    });
  });
  append(svg, "text", { x: 876, y: 91, class: "chart-callout" }, "σℓ = σ₀κˡ");
}

function renderExposureChart(container) {
  const data = chartData.exposure;
  const svg = append(container, "svg", { viewBox: "0 0 1200 370", "aria-hidden": "true" });
  const scatter = { x: 76, y: 38, w: 575, h: 250 };
  const bars = { x: 790, y: 38, w: 340, h: 250 };
  const xScatter = (value) => scatter.x + (value / 80) * scatter.w;
  const logMin = Math.log10(0.0002);
  const logMax = Math.log10(20);
  const yScatter = (value) =>
    scatter.y + scatter.h - ((Math.log10(value) - logMin) / (logMax - logMin)) * scatter.h;

  append(svg, "text", { x: scatter.x, y: 20, class: "chart-title" }, "one selected edge · 16 basis atoms");
  drawAxes(svg, scatter, [0, 20, 40, 60, 80], [0.001, 0.01, 0.1, 1, 10], xScatter, yScatter, {
    x: "exposure ρᵢ  /  scaled |θᵢ|",
    y: "Fisher curvature 𝓘ᵢᵢ  (log)",
    yFormat: (value) => (value < 0.01 ? value.toFixed(3) : String(value)),
  });

  data.rho.forEach((value, index) => {
    append(svg, "circle", {
      cx: xScatter(value),
      cy: yScatter(data.curvature[index]),
      r: 6,
      class: "chart-point exposure-point",
      style: `--delay:${90 + index * 35}ms`,
    });
    const x = xScatter(data.coefficient[index]);
    const y = yScatter(data.curvature[index]);
    const cross = append(svg, "g", {
      class: "chart-cross",
      style: `--delay:${180 + index * 35}ms`,
    });
    append(cross, "line", { x1: x - 5, y1: y - 5, x2: x + 5, y2: y + 5 });
    append(cross, "line", { x1: x - 5, y1: y + 5, x2: x + 5, y2: y - 5 });
  });
  append(svg, "circle", { cx: 118, cy: 320, r: 5, class: "chart-point exposure-point" });
  append(svg, "text", { x: 132, y: 325, class: "chart-legend" }, "exposure ρ");
  const legendCross = append(svg, "g", { class: "chart-cross" });
  append(legendCross, "line", { x1: 272, y1: 315, x2: 282, y2: 325 });
  append(legendCross, "line", { x1: 272, y1: 325, x2: 282, y2: 315 });
  append(svg, "text", { x: 290, y: 325, class: "chart-legend" }, "coefficient |θ| (scaled)");

  append(svg, "text", { x: bars.x, y: 20, class: "chart-title" }, "partial correlation with curvature");
  const yMin = -0.3;
  const yMax = 1.0;
  const yBar = (value) => bars.y + bars.h - ((value - yMin) / (yMax - yMin)) * bars.h;
  const xBar = (index) => bars.x + 95 + index * 155;
  drawAxes(svg, bars, [], [-0.2, 0, 0.4, 0.8], () => 0, yBar, {
    y: "partial correlation",
    yFormat: (value) => value.toFixed(1),
  });
  append(svg, "line", {
    x1: bars.x,
    y1: yBar(0),
    x2: bars.x + bars.w,
    y2: yBar(0),
    class: "chart-axis",
  });

  data.partial.forEach((value, index) => {
    const width = 82;
    const x = xBar(index);
    const y = yBar(value);
    const yZero = yBar(0);
    append(svg, "rect", {
      x: x - width / 2,
      y: Math.min(y, yZero),
      width,
      height: Math.abs(yZero - y),
      rx: 4,
      class: `chart-bar${index ? " coefficient" : ""}`,
      style: `--delay:${180 + index * 160}ms`,
    });
    const high = yBar(value + data.ci[index]);
    const low = yBar(value - data.ci[index]);
    append(svg, "line", { x1: x, y1: high, x2: x, y2: low, class: "chart-whisker" });
    append(svg, "line", { x1: x - 9, y1: high, x2: x + 9, y2: high, class: "chart-whisker" });
    append(svg, "line", { x1: x - 9, y1: low, x2: x + 9, y2: low, class: "chart-whisker" });
    append(
      svg,
      "text",
      { x, y: bars.y + bars.h + 26, "text-anchor": "middle", class: "chart-tick" },
      index ? "|θ|  |  ρ" : "ρ  |  |θ|",
    );
    append(
      svg,
      "text",
      { x, y: y - 10, "text-anchor": "middle", class: "chart-callout" },
      `${value.toFixed(2)} ± ${data.ci[index].toFixed(2)}`,
    );
  });
}

function renderNativeCharts() {
  document.querySelectorAll(".native-chart").forEach((container) => {
    if (container.dataset.rendered) return;
    if (container.dataset.chart === "depth") renderDepthChart(container);
    if (container.dataset.chart === "exposure") renderExposureChart(container);
    container.dataset.rendered = "true";
  });
}

deck.on("ready", (event) => {
  updateChrome(event);
  renderNativeCharts();
});

deck.on("slidechanged", (event) => {
  updateChrome(event);
});

deck.initialize();
