function clampPercent(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function setPixel(buffer, width, x, y, r, g, b, a) {
  const idx = (y * width + x) * 4;
  buffer[idx] = r;
  buffer[idx + 1] = g;
  buffer[idx + 2] = b;
  buffer[idx + 3] = a;
}

function fillRect(buffer, width, height, rx, ry, rw, rh, color) {
  const x0 = Math.max(0, rx);
  const y0 = Math.max(0, ry);
  const x1 = Math.min(width, rx + rw);
  const y1 = Math.min(height, ry + rh);
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      setPixel(buffer, width, x, y, color[0], color[1], color[2], color[3]);
    }
  }
}

function getSegmentLitColor(segEndPct) {
  if (segEndPct > 85) return [235, 55, 55, 255]; // red
  if (segEndPct > 65) return [245, 180, 0, 255]; // amber
  return [0, 210, 100, 255]; // green
}

export function renderAudioMeterImage({
  level = 0,
  peakLevel = 0,
  style = "bar_bottom",
  buttonWidth = 72,
  buttonHeight = 72,
} = {}) {
  const safeLevel = clampPercent(level);
  const safePeak = clampPercent(peakLevel);
  const bw =
    Number.isFinite(buttonWidth) && buttonWidth >= 24
      ? Math.round(buttonWidth)
      : 72;
  const bh =
    Number.isFinite(buttonHeight) && buttonHeight >= 24
      ? Math.round(buttonHeight)
      : 72;

  let pos;
  let segments;
  let vertical = false;

  if (style === "bar_right") {
    vertical = true;
    segments = 10;
    const width = Math.min(11, Math.max(6, Math.round((bw * 11) / 72)));
    pos = {
      x: Math.max(0, bw - width - 3),
      y: 4,
      width,
      height: Math.max(12, bh - 8),
    };
  } else if (style === "full_meter") {
    segments = 12;
    const height = Math.min(18, Math.max(10, Math.round((bh * 18) / 72)));
    pos = {
      x: 4,
      y: Math.max(0, bh - height - 4),
      width: Math.max(12, bw - 8),
      height,
    };
  } else {
    segments = 10;
    const height = Math.min(12, Math.max(8, Math.round((bh * 12) / 72)));
    pos = {
      x: 4,
      y: Math.max(0, bh - height - 3),
      width: Math.max(12, bw - 8),
      height,
    };
  }

  const buffer = new Uint8Array(pos.width * pos.height * 4);
  // Dark semi-opaque housing
  fillRect(
    buffer,
    pos.width,
    pos.height,
    0,
    0,
    pos.width,
    pos.height,
    [10, 14, 20, 230],
  );

  const pad = 2;
  const gap = 1;
  const litCount =
    safeLevel > 0 ? Math.max(1, Math.round((safeLevel / 100) * segments)) : 0;
  const peakIdx =
    safePeak > safeLevel && safePeak > 0
      ? Math.min(
          segments - 1,
          Math.max(0, Math.ceil((safePeak / 100) * segments) - 1),
        )
      : -1;

  const unlitColor = [36, 44, 58, 255];
  const peakColor = [255, 255, 255, 255];

  if (vertical) {
    const innerW = Math.max(1, pos.width - pad * 2);
    const innerH = Math.max(segments, pos.height - pad * 2);
    const totalGap = gap * (segments - 1);
    const segSpan = (innerH - totalGap) / segments;

    for (let i = 0; i < segments; i += 1) {
      const segEndPct = ((i + 1) / segments) * 100;
      const yBottom = pos.height - pad - Math.round(i * (segSpan + gap));
      const yTop = pos.height - pad - Math.round(i * (segSpan + gap) + segSpan);
      const segH = Math.max(1, yBottom - yTop);
      const color =
        i === peakIdx
          ? peakColor
          : i < litCount
            ? getSegmentLitColor(segEndPct)
            : unlitColor;
      fillRect(buffer, pos.width, pos.height, pad, yTop, innerW, segH, color);
    }
  } else {
    const innerW = Math.max(segments, pos.width - pad * 2);
    const innerH = Math.max(1, pos.height - pad * 2);
    const totalGap = gap * (segments - 1);
    const segSpan = (innerW - totalGap) / segments;

    for (let i = 0; i < segments; i += 1) {
      const segEndPct = ((i + 1) / segments) * 100;
      const xLeft = pad + Math.round(i * (segSpan + gap));
      const xRight = pad + Math.round(i * (segSpan + gap) + segSpan);
      const segW = Math.max(1, xRight - xLeft);
      const color =
        i === peakIdx
          ? peakColor
          : i < litCount
            ? getSegmentLitColor(segEndPct)
            : unlitColor;
      fillRect(buffer, pos.width, pos.height, xLeft, pad, segW, innerH, color);
    }
  }

  return {
    imageBuffer: buffer,
    imageBufferEncoding: { pixelFormat: "RGBA" },
    imageBufferPosition: pos,
  };
}
