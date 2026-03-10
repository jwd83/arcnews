const ICON_SIZES = [16, 24, 32, 48, 128];

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

async function setArcNewsIcon() {
  const imageData = {};

  for (const size of ICON_SIZES) {
    const canvas = new OffscreenCanvas(size, size);
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      continue;
    }

    const radius = size * 0.2;
    const inset = size * 0.08;

    ctx.clearRect(0, 0, size, size);

    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, "#8c2f23");
    bg.addColorStop(1, "#d97706");

    drawRoundedRect(ctx, inset, inset, size - inset * 2, size - inset * 2, radius);
    ctx.fillStyle = bg;
    ctx.fill();

    ctx.fillStyle = "rgba(255, 247, 229, 0.95)";
    drawRoundedRect(ctx, size * 0.22, size * 0.18, size * 0.56, size * 0.64, radius * 0.55);
    ctx.fill();

    ctx.fillStyle = "#8c2f23";
    ctx.fillRect(size * 0.3, size * 0.31, size * 0.4, size * 0.07);
    ctx.fillRect(size * 0.3, size * 0.45, size * 0.32, size * 0.07);
    ctx.fillRect(size * 0.3, size * 0.59, size * 0.24, size * 0.07);

    ctx.strokeStyle = "#8c2f23";
    ctx.lineWidth = Math.max(1.5, size * 0.07);
    ctx.beginPath();
    ctx.moveTo(size * 0.68, size * 0.22);
    ctx.lineTo(size * 0.78, size * 0.22);
    ctx.lineTo(size * 0.78, size * 0.32);
    ctx.stroke();

    imageData[size] = ctx.getImageData(0, 0, size, size);
  }

  if (Object.keys(imageData).length > 0) {
    await chrome.action.setIcon({ imageData });
  }
}

chrome.runtime.onInstalled.addListener(() => {
  void setArcNewsIcon();
});

chrome.runtime.onStartup.addListener(() => {
  void setArcNewsIcon();
});
