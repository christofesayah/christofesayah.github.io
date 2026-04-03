const modules = [
  {
    name: "Admin",
    erDiagram: "Admin_Module.png",
    relationalModel: "Admin_Rel.jpeg",
  },
  {
    name: "Finance",
    erDiagram: "Finance_Module.png",
    relationalModel: "Finance_Rel.jpeg",
  },
  {
    name: "Inventory",
    erDiagram: "Inventory_Module.png",
    relationalModel: "Inventory_Rel.jpeg",
  },
  {
    name: "Procurement",
    erDiagram: "Procurement_Module.png",
    relationalModel: "Procurement_Rel.jpeg",
  },
  {
    name: "Sales",
    erDiagram: "Sales_Module.png",
    relationalModel: "Sales_Rel.jpeg",
  },
];

const container = document.getElementById("modules-container");
const template = document.getElementById("module-template");
const modal = document.getElementById("preview-modal");
const modalImage = document.getElementById("modal-image");
const modalCaption = document.getElementById("modal-caption");
const zoomInButton = document.getElementById("zoom-in");
const zoomOutButton = document.getElementById("zoom-out");
const zoomResetButton = document.getElementById("zoom-reset");
const modalImageWrap = document.getElementById("modal-image-wrap");

let zoom = 1;
let panX = 0;
let panY = 0;
let baseScale = 1;

const MIN_ZOOM = 1;
const MAX_ZOOM = 20;
const ZOOM_FACTOR = 1.2;

let isPanning = false;
let panPointerId = null;
let panStartX = 0;
let panStartY = 0;
let panStartOffsetX = 0;
let panStartOffsetY = 0;

modalImage.draggable = false;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getBaseDimensions() {
  return {
    width: modalImage.naturalWidth || 1,
    height: modalImage.naturalHeight || 1,
  };
}

function calculateBaseScale() {
  const { width, height } = getBaseDimensions();
  const viewportWidth = modalImageWrap.clientWidth || 1;
  const viewportHeight = modalImageWrap.clientHeight || 1;
  const fitWidth = viewportWidth / width;
  const fitHeight = viewportHeight / height;
  // Open like a photo editor: whole image visible, no forced upscale for small images.
  baseScale = Math.min(1, fitWidth, fitHeight);
}

function clampPan() {
  const { width, height } = getBaseDimensions();
  const viewportWidth = modalImageWrap.clientWidth || 1;
  const viewportHeight = modalImageWrap.clientHeight || 1;
  const scaledWidth = width * baseScale * zoom;
  const scaledHeight = height * baseScale * zoom;

  if (scaledWidth <= viewportWidth) {
    panX = (viewportWidth - scaledWidth) / 2;
  } else {
    const minX = viewportWidth - scaledWidth;
    panX = clamp(panX, minX, 0);
  }

  if (scaledHeight <= viewportHeight) {
    panY = (viewportHeight - scaledHeight) / 2;
  } else {
    const minY = viewportHeight - scaledHeight;
    panY = clamp(panY, minY, 0);
  }
}

function updateDragStateClass() {
  const { width, height } = getBaseDimensions();
  const viewportWidth = modalImageWrap.clientWidth || 1;
  const viewportHeight = modalImageWrap.clientHeight || 1;
  const scaledWidth = width * baseScale * zoom;
  const scaledHeight = height * baseScale * zoom;
  const canDrag = scaledWidth > viewportWidth || scaledHeight > viewportHeight;
  modalImageWrap.classList.toggle("is-draggable", canDrag);
}

function renderTransform() {
  clampPan();
  const displayScale = baseScale * zoom;
  modalImage.style.transform = `translate(${panX}px, ${panY}px) scale(${displayScale})`;
  zoomResetButton.textContent = `${Math.round(displayScale * 100)}%`;
  updateDragStateClass();
}

function resetView() {
  calculateBaseScale();
  zoom = 1;
  const { width, height } = getBaseDimensions();
  const viewportWidth = modalImageWrap.clientWidth || 1;
  const viewportHeight = modalImageWrap.clientHeight || 1;
  const scaledWidth = width * baseScale;
  const scaledHeight = height * baseScale;
  // Open centered with full image visible.
  panX = (viewportWidth - scaledWidth) / 2;
  panY = (viewportHeight - scaledHeight) / 2;
  renderTransform();
}

function zoomAt(nextZoom, originX, originY) {
  const clampedZoom = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
  if (clampedZoom === zoom) {
    return;
  }

  const imageX = (originX - panX) / (baseScale * zoom);
  const imageY = (originY - panY) / (baseScale * zoom);

  zoom = clampedZoom;
  panX = originX - imageX * baseScale * zoom;
  panY = originY - imageY * baseScale * zoom;
  renderTransform();
}

function zoomFromCenter(isZoomIn) {
  const centerX = (modalImageWrap.clientWidth || 1) / 2;
  const centerY = (modalImageWrap.clientHeight || 1) / 2;
  const nextZoom = isZoomIn ? zoom * ZOOM_FACTOR : zoom / ZOOM_FACTOR;
  zoomAt(nextZoom, centerX, centerY);
}

function openPreview(src, caption) {
  modalImage.dataset.primarySrc = src;
  modalImage.src = src;
  modalCaption.textContent = caption;
  if (typeof modal.showModal === "function") {
    modal.showModal();
  }
}

modalImage.addEventListener("load", () => {
  resetView();
});

modalImage.addEventListener("error", () => {
  const primarySrc = modalImage.dataset.primarySrc || "";
  if (primarySrc.endsWith(".svg") && modalImage.src.endsWith(".svg")) {
    modalImage.src = primarySrc.replace(".svg", ".png");
  }
});

modules.forEach((module) => {
  const fragment = template.content.cloneNode(true);

  const name = fragment.querySelector(".module-name");
  name.textContent = module.name;

  const moduleButton = fragment.querySelector('button[data-kind="module"]');
  const moduleImg = moduleButton.querySelector("img");
  moduleImg.src = module.erDiagram;
  moduleImg.alt = `${module.name} ER Diagram`;
  moduleButton.addEventListener("click", () => {
    openPreview(module.erDiagram, `${module.name} - ER Diagram`);
  });

  const relationalButton = fragment.querySelector(
    'button[data-kind="relational"]'
  );
  const relationalImg = relationalButton.querySelector("img");
  relationalImg.src = module.relationalModel;
  relationalImg.alt = `${module.name} Relational Model`;
  relationalButton.addEventListener("click", () => {
    openPreview(module.relationalModel, `${module.name} - Relational Model`);
  });

  container.appendChild(fragment);
});

zoomInButton.addEventListener("click", () => {
  zoomFromCenter(true);
});

zoomOutButton.addEventListener("click", () => {
  zoomFromCenter(false);
});

zoomResetButton.addEventListener("click", () => {
  resetView();
});

modalImageWrap.addEventListener(
  "wheel",
  (event) => {
    if (!modal.open) {
      return;
    }
    event.preventDefault();
    const rect = modalImageWrap.getBoundingClientRect();
    const originX = event.clientX - rect.left;
    const originY = event.clientY - rect.top;
    const nextZoom = event.deltaY < 0 ? zoom * ZOOM_FACTOR : zoom / ZOOM_FACTOR;
    zoomAt(nextZoom, originX, originY);
  },
  { passive: false }
);

modalImageWrap.addEventListener("pointerdown", (event) => {
  if (!modal.open || !modalImageWrap.classList.contains("is-draggable")) {
    return;
  }
  isPanning = true;
  panPointerId = event.pointerId;
  panStartX = event.clientX;
  panStartY = event.clientY;
  panStartOffsetX = panX;
  panStartOffsetY = panY;
  modalImageWrap.classList.add("is-dragging");
  modalImageWrap.setPointerCapture(event.pointerId);
  event.preventDefault();
});

modalImageWrap.addEventListener("pointermove", (event) => {
  if (!isPanning || event.pointerId !== panPointerId) {
    return;
  }
  const dx = event.clientX - panStartX;
  const dy = event.clientY - panStartY;
  panX = panStartOffsetX + dx;
  panY = panStartOffsetY + dy;
  renderTransform();
});

function stopPanning(event) {
  if (!isPanning || event.pointerId !== panPointerId) {
    return;
  }
  isPanning = false;
  panPointerId = null;
  modalImageWrap.classList.remove("is-dragging");
  if (modalImageWrap.hasPointerCapture(event.pointerId)) {
    modalImageWrap.releasePointerCapture(event.pointerId);
  }
}

modalImageWrap.addEventListener("pointerup", stopPanning);
modalImageWrap.addEventListener("pointercancel", stopPanning);

modal.addEventListener("click", (event) => {
  const target = event.target;
  if (target === modal) {
    modal.close();
  }
});

document.addEventListener("keydown", (event) => {
  if (!modal.open) {
    return;
  }

  if (event.key === "+" || event.key === "=") {
    zoomFromCenter(true);
  }

  if (event.key === "-") {
    zoomFromCenter(false);
  }

  if (event.key === "0") {
    resetView();
  }

  if (event.key === "Escape" && modal.open) {
    modal.close();
  }
});

modal.addEventListener("close", () => {
  isPanning = false;
  panPointerId = null;
  modalImageWrap.classList.remove("is-dragging");
  resetView();
});

window.addEventListener("resize", () => {
  if (!modal.open) {
    return;
  }
  renderTransform();
});