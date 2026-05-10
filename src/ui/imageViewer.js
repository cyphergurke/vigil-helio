import { formatNumber, formatTimestamp } from "../utils/format.js";

const DATA_PRODUCTS = [
  { id: "WHITE_LIGHT", label: "White Light", shortLabel: "WL" },
  { id: "MAGNETOGRAM", label: "Magnetogram", shortLabel: "MAG" },
  { id: "VELOCITY_MAP", label: "Velocity Map", shortLabel: "VEL" },
  { id: "FLARE_RISK", label: "Flare Risk", shortLabel: "FLR" },
  { id: "JELLYFISH_OVERLAY", label: "Jellyfish Event", shortLabel: "JEL" },
  { id: "NOISE_MAP", label: "Noise Map", shortLabel: "NOI" }
];

const DEFAULT_PRODUCT = DATA_PRODUCTS[0].id;
const viewerRegistry = new WeakMap();

export function renderImageViewer(container, state) {
  if (!container) return;

  const viewer = getOrCreateViewer(container);
  const selectedProduct = getSelectedProduct(state?.ui?.selectedDataProduct);
  const science = normalizeScience(state?.science);
  const status = getViewerStatus(science);

  updateProductButtons(viewer, selectedProduct);
  viewer.lastState = state;
  viewer.lastProduct = selectedProduct;
  drawViewer(viewer.canvas, state, selectedProduct);

  viewer.status.textContent = status.label;
  viewer.status.className = `status-pill status-${status.level}`;
  viewer.product.textContent = getProductLabel(selectedProduct);
  viewer.sample.textContent = formatTimestamp(science.timestamp);
  viewer.regions.textContent = formatNumber(science.activeRegionCount, { digits: 0 });
  viewer.flare.textContent = `${formatNumber(science.flareProbabilityPercent, { digits: 0 })}%`;
  viewer.jellyfish.textContent = formatNumber(science.jellyfishEventScore, { digits: 0 });
}

export function bindImageViewerControls(container, { selectDataProduct }) {
  if (!container) return;

  container.addEventListener("click", (event) => {
    const button = event.target.closest("[data-product-id]");
    if (!button || !container.contains(button)) return;
    selectDataProduct?.(button.dataset.productId);
  });
}

function getOrCreateViewer(container) {
  const existing = viewerRegistry.get(container);
  if (existing) return existing;

  container.innerHTML = `
    <h2>
      Image Viewer
      <span class="status-pill status-normal" data-viewer-status>Nominal</span>
    </h2>
    <div class="image-viewer">
      <div class="image-toolbar" role="group" aria-label="Data product">
        ${DATA_PRODUCTS.map((product) => `
          <button class="image-product-button" type="button" data-product-id="${escapeHtml(product.id)}" title="${escapeHtml(product.label)}">
            ${escapeHtml(product.shortLabel)}
          </button>
        `).join("")}
      </div>
      <div class="image-frame" aria-label="Simulated MAGPIE solar image product">
        <canvas class="image-canvas" width="640" height="640" role="img" aria-label="Simulated solar disk"></canvas>
      </div>
      <dl class="image-meta">
        <div>
          <dt>Product</dt>
          <dd data-viewer-product>White Light</dd>
        </div>
        <div>
          <dt>Sample</dt>
          <dd data-viewer-sample>--</dd>
        </div>
        <div>
          <dt>Regions</dt>
          <dd data-viewer-regions>--</dd>
        </div>
        <div>
          <dt>Flare</dt>
          <dd data-viewer-flare>--</dd>
        </div>
        <div>
          <dt>Jellyfish</dt>
          <dd data-viewer-jellyfish>--</dd>
        </div>
      </dl>
    </div>
  `;

  const viewer = {
    canvas: container.querySelector(".image-canvas"),
    frame: container.querySelector(".image-frame"),
    status: container.querySelector("[data-viewer-status]"),
    product: container.querySelector("[data-viewer-product]"),
    sample: container.querySelector("[data-viewer-sample]"),
    regions: container.querySelector("[data-viewer-regions]"),
    flare: container.querySelector("[data-viewer-flare]"),
    jellyfish: container.querySelector("[data-viewer-jellyfish]"),
    buttons: [...container.querySelectorAll("[data-product-id]")],
    resizeFrame: null,
    lastState: null,
    lastProduct: DEFAULT_PRODUCT
  };

  if ("ResizeObserver" in globalThis) {
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(viewer.resizeFrame);
      viewer.resizeFrame = requestAnimationFrame(() => {
        if (viewer.lastState) {
          drawViewer(viewer.canvas, viewer.lastState, viewer.lastProduct);
        }
      });
    });
    observer.observe(viewer.frame);
    viewer.resizeObserver = observer;
  }

  viewerRegistry.set(container, viewer);
  return viewer;
}

function drawViewer(canvas, state, selectedProduct) {
  const ctx = canvas.getContext("2d");
  const size = getCanvasSize(canvas);

  canvas.width = Math.max(1, Math.round(size));
  canvas.height = Math.max(1, Math.round(size));

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, size, size);

  const science = normalizeScience(state?.science);
  const tick = state?.simulation?.tickCount ?? 0;
  const center = size / 2;
  const radius = size * 0.43;

  drawInstrumentBackground(ctx, size);
  drawSolarDisk(ctx, center, radius, science, selectedProduct, tick);
  drawLimbAndGrid(ctx, center, radius, science);
  drawActiveRegions(ctx, center, radius, science, tick, selectedProduct);
  drawMagneticVectors(ctx, center, radius, science, selectedProduct, tick);
  drawAnomalies(ctx, center, radius, science, tick, selectedProduct);
  drawProductReadout(ctx, size, selectedProduct);
}

function drawInstrumentBackground(ctx, size) {
  ctx.fillStyle = "#07101a";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "rgba(85, 198, 215, 0.12)";
  ctx.lineWidth = 1;

  for (let line = 0; line <= size; line += Math.max(18, size / 18)) {
    ctx.beginPath();
    ctx.moveTo(line, 0);
    ctx.lineTo(line, size);
    ctx.moveTo(0, line);
    ctx.lineTo(size, line);
    ctx.stroke();
  }
}

function drawSolarDisk(ctx, center, radius, science, selectedProduct, tick) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.clip();

  const image = ctx.createImageData(Math.ceil(radius * 2), Math.ceil(radius * 2));
  const data = image.data;
  const diameter = image.width;
  const flux = science.meanMagneticFluxGauss / 2700;
  const flare = science.flareProbabilityPercent / 100;
  const jellyfish = science.jellyfishEventScore / 100;

  for (let y = 0; y < diameter; y += 1) {
    for (let x = 0; x < diameter; x += 1) {
      const dx = (x - diameter / 2) / radius;
      const dy = (y - diameter / 2) / radius;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const index = (y * diameter + x) * 4;

      if (distance > 1) {
        data[index + 3] = 0;
        continue;
      }

      const limb = Math.max(0, 1 - distance * 0.58);
      const texture = Math.sin((dx * 16 + tick * 0.08) + Math.cos(dy * 19)) * 0.5 + 0.5;
      const network = Math.sin((dx + dy) * 28 + tick * 0.06) * Math.cos((dx - dy) * 23);
      const color = getProductColor(selectedProduct, { dx, dy, limb, texture, network, flux, flare, jellyfish, tick });

      data[index] = color[0];
      data[index + 1] = color[1];
      data[index + 2] = color[2];
      data[index + 3] = 255;
    }
  }

  ctx.putImageData(image, center - diameter / 2, center - diameter / 2);
  ctx.restore();
}

function getProductColor(productId, values) {
  const { dx, dy, limb, texture, network, flux, flare, jellyfish, tick } = values;
  const rotationBand = Math.sin((dx * 3.2 + tick * 0.02) + dy * 0.8);

  if (productId === "MAGNETOGRAM") {
    const polarity = Math.sin(dx * 11 + dy * 8 + tick * 0.05) + network * flux;
    const shade = clamp(120 + polarity * 85, 20, 240);
    return polarity >= 0
      ? [shade, clamp(shade + 18, 0, 255), 255]
      : [255, clamp(shade + 8, 0, 255), shade];
  }

  if (productId === "VELOCITY_MAP") {
    const blue = clamp(120 + rotationBand * 95, 20, 245);
    const red = clamp(125 - rotationBand * 95, 20, 245);
    return [red * limb, (80 + texture * 60) * limb, blue * limb];
  }

  if (productId === "FLARE_RISK") {
    const heat = clamp(flare * 0.85 + Math.max(0, network) * 0.28 + texture * 0.14, 0, 1);
    return [clamp(95 + heat * 160, 0, 255) * limb, clamp(55 + heat * 120, 0, 255) * limb, clamp(38 + texture * 35, 0, 255) * limb];
  }

  if (productId === "JELLYFISH_OVERLAY") {
    const tendril = Math.max(0, Math.sin((dx * 6 - dy * 13) + tick * 0.12));
    return [clamp(120 + texture * 80, 0, 255) * limb, clamp(100 + tendril * jellyfish * 140, 0, 255) * limb, clamp(68 + jellyfish * 120, 0, 255) * limb];
  }

  if (productId === "NOISE_MAP") {
    const noise = pseudoNoise(dx * 70, dy * 70, tick);
    const signal = clamp(70 + noise * 125 + flux * 45, 0, 255) * limb;
    return [signal, clamp(signal + noise * 38, 0, 255), clamp(signal + 18, 0, 255)];
  }

  return [
    clamp(230 + texture * 25 - flux * 25, 0, 255) * limb,
    clamp(150 + texture * 55 + network * 18, 0, 255) * limb,
    clamp(55 + texture * 42 - flare * 18, 0, 255) * limb
  ];
}

function drawLimbAndGrid(ctx, center, radius, science) {
  ctx.save();
  ctx.strokeStyle = "rgba(226, 238, 242, 0.36)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(85, 198, 215, 0.20)";
  ctx.lineWidth = 1;
  [-0.55, 0, 0.55].forEach((offset) => {
    ctx.beginPath();
    ctx.ellipse(center, center + radius * offset, radius * 0.96, radius * 0.18, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  const phase = toRadians(science.solarRotationPhaseDeg);
  [-0.55, 0, 0.55].forEach((offset) => {
    ctx.beginPath();
    ctx.ellipse(center + radius * offset * Math.cos(phase), center, radius * 0.18, radius * 0.96, phase * 0.18, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();
}

function drawActiveRegions(ctx, center, radius, science, tick, selectedProduct) {
  const count = clamp(Math.round(science.activeRegionCount), 1, 12);

  for (let index = 0; index < count; index += 1) {
    const position = getRegionPosition(index, count, science, tick);
    const x = center + position.x * radius;
    const y = center + position.y * radius;
    const intensity = (science.meanMagneticFluxGauss - 600) / 2100;
    const regionRadius = radius * (0.032 + ((index % 3) * 0.011) + intensity * 0.015);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(position.angle + tick * 0.012);
    ctx.fillStyle = selectedProduct === "MAGNETOGRAM"
      ? (index % 2 === 0 ? "rgba(210, 235, 255, 0.78)" : "rgba(255, 190, 180, 0.78)")
      : "rgba(35, 17, 20, 0.64)";
    ctx.strokeStyle = science.activeRegionsMerging && index < 2
      ? "rgba(255, 138, 138, 0.95)"
      : "rgba(241, 205, 108, 0.62)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, regionRadius * 1.7, regionRadius, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawMagneticVectors(ctx, center, radius, science, selectedProduct, tick) {
  if (!["MAGNETOGRAM", "VELOCITY_MAP", "FLARE_RISK", "JELLYFISH_OVERLAY"].includes(selectedProduct)) return;

  const vectorCount = selectedProduct === "MAGNETOGRAM" ? 18 : 10;
  ctx.save();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = selectedProduct === "VELOCITY_MAP" ? "rgba(143, 183, 255, 0.70)" : "rgba(117, 215, 232, 0.70)";

  for (let index = 0; index < vectorCount; index += 1) {
    const angle = (Math.PI * 2 * index) / vectorCount + tick * 0.025;
    const orbit = radius * (0.18 + (index % 4) * 0.14);
    const x = center + Math.cos(angle) * orbit;
    const y = center + Math.sin(angle * 1.7) * orbit * 0.55;
    if (Math.hypot(x - center, y - center) > radius * 0.92) continue;

    const length = radius * (0.045 + science.flareProbabilityPercent / 2200);
    const direction = angle + Math.sin(index + tick * 0.04) * 0.8;
    drawVector(ctx, x, y, direction, length);
  }

  ctx.restore();
}

function drawAnomalies(ctx, center, radius, science, tick, selectedProduct) {
  const flareHigh = science.flareProbabilityPercent >= 70;
  const jellyfishHigh = science.jellyfishEventScore >= 70 || selectedProduct === "JELLYFISH_OVERLAY";

  if (flareHigh) {
    drawMarker(ctx, center + radius * 0.34, center - radius * 0.22, radius * 0.085, "rgba(255, 107, 107, 0.92)");
  }

  if (science.activeRegionsMerging) {
    drawMarker(ctx, center - radius * 0.20, center + radius * 0.16, radius * 0.072, "rgba(241, 205, 108, 0.92)");
  }

  if (jellyfishHigh) {
    const strength = clamp(science.jellyfishEventScore / 100, 0.2, 1);
    ctx.save();
    ctx.strokeStyle = `rgba(159, 232, 112, ${0.28 + strength * 0.52})`;
    ctx.lineWidth = 1.4 + strength * 1.6;
    const baseX = center - radius * 0.06;
    const baseY = center - radius * 0.36;
    for (let line = 0; line < 7; line += 1) {
      const offset = (line - 3) * radius * 0.055;
      ctx.beginPath();
      ctx.moveTo(baseX + offset, baseY);
      ctx.bezierCurveTo(
        baseX + offset * 0.4 + Math.sin(tick * 0.12 + line) * radius * 0.07,
        baseY + radius * 0.20,
        baseX + offset * 1.8,
        baseY + radius * 0.34,
        baseX + offset * 0.7 + Math.cos(tick * 0.08 + line) * radius * 0.12,
        baseY + radius * 0.54
      );
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawProductReadout(ctx, size, selectedProduct) {
  ctx.save();
  ctx.fillStyle = "rgba(7, 11, 18, 0.74)";
  ctx.fillRect(size * 0.04, size * 0.04, size * 0.27, size * 0.075);
  ctx.strokeStyle = "rgba(85, 198, 215, 0.35)";
  ctx.strokeRect(size * 0.04, size * 0.04, size * 0.27, size * 0.075);
  ctx.fillStyle = "#d7edf2";
  ctx.font = `${Math.max(10, Math.round(size * 0.028))}px ui-monospace, SFMono-Regular, Consolas, monospace`;
  ctx.fillText(DATA_PRODUCTS.find((product) => product.id === selectedProduct)?.shortLabel ?? "WL", size * 0.065, size * 0.09);
  ctx.restore();
}

function drawVector(ctx, x, y, direction, length) {
  const endX = x + Math.cos(direction) * length;
  const endY = y + Math.sin(direction) * length;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(endX, endY);
  ctx.lineTo(endX - Math.cos(direction - 0.55) * length * 0.25, endY - Math.sin(direction - 0.55) * length * 0.25);
  ctx.moveTo(endX, endY);
  ctx.lineTo(endX - Math.cos(direction + 0.55) * length * 0.25, endY - Math.sin(direction + 0.55) * length * 0.25);
  ctx.stroke();
}

function drawMarker(ctx, x, y, radius, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - radius * 1.35, y);
  ctx.lineTo(x - radius * 0.55, y);
  ctx.moveTo(x + radius * 0.55, y);
  ctx.lineTo(x + radius * 1.35, y);
  ctx.moveTo(x, y - radius * 1.35);
  ctx.lineTo(x, y - radius * 0.55);
  ctx.moveTo(x, y + radius * 0.55);
  ctx.lineTo(x, y + radius * 1.35);
  ctx.stroke();
  ctx.restore();
}

function getRegionPosition(index, count, science, tick) {
  const phase = toRadians(science.solarRotationPhaseDeg) + tick * 0.01;
  const angle = phase + index * 2.399 + Math.sin(tick * 0.025 + index) * 0.08;
  const distance = 0.18 + ((index * 37) % 62) / 100;
  const latitudeScale = 0.58 + (index % 2) * 0.12;

  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle * 1.13) * distance * latitudeScale,
    angle
  };
}

function updateProductButtons(viewer, selectedProduct) {
  viewer.buttons.forEach((button) => {
    const isSelected = button.dataset.productId === selectedProduct;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function getCanvasSize(canvas) {
  const frame = canvas.parentElement;
  const rect = frame?.getBoundingClientRect();
  const width = Number.isFinite(rect?.width) && rect.width > 0 ? rect.width : 320;
  return Math.max(220, Math.min(680, Math.floor(width - 2)));
}

function normalizeScience(science = {}) {
  science = science ?? {};

  return {
    timestamp: science.timestamp ?? new Date(0).toISOString(),
    sunspotNumber: finiteOr(science.sunspotNumber, 84),
    meanMagneticFluxGauss: finiteOr(science.meanMagneticFluxGauss, 1450),
    activeRegionCount: finiteOr(science.activeRegionCount, 4),
    flareProbabilityPercent: finiteOr(science.flareProbabilityPercent, 0),
    jellyfishEventScore: finiteOr(science.jellyfishEventScore, 0),
    solarRotationPhaseDeg: finiteOr(science.solarRotationPhaseDeg, 0),
    activeRegionsMerging: Boolean(science.activeRegionsMerging)
  };
}

function getViewerStatus(science = {}) {
  if (science.flareProbabilityPercent >= 70 || science.jellyfishEventScore >= 80) {
    return { label: "Alert", level: "critical" };
  }

  if (science.flareProbabilityPercent >= 45 || science.jellyfishEventScore >= 55) {
    return { label: "Watch", level: "warning" };
  }

  return { label: "Nominal", level: "normal" };
}

function getSelectedProduct(productId) {
  return DATA_PRODUCTS.some((product) => product.id === productId) ? productId : DEFAULT_PRODUCT;
}

function getProductLabel(productId) {
  return DATA_PRODUCTS.find((product) => product.id === productId)?.label ?? DATA_PRODUCTS[0].label;
}

function finiteOr(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

function pseudoNoise(x, y, seed) {
  const raw = Math.sin(x * 12.9898 + y * 78.233 + seed * 5.31) * 43758.5453;
  return raw - Math.floor(raw);
}

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
