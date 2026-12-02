// DOM/Three-independent math: native scrolling and rendering share these boundaries.
export const clamp01 = (value) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;

export function holdPullProgress(raw, count) {
  if (count < 2) return 0;
  const position = clamp01(raw) * (count - 1);
  const interval = Math.min(count - 2, Math.floor(position));
  const pull = clamp01((position - interval - .2) / .6);
  return (interval + pull * pull * (3 - 2 * pull)) / (count - 1);
}

export function arcProgress(progress, anchors) {
  if (!anchors.length) return 0;
  const position = clamp01(progress) * (anchors.length - 1);
  const index = Math.floor(position);
  return anchors[index] + ((anchors[index + 1] ?? anchors[index]) - anchors[index]) * (position - index);
}

export function scrollProgress(stageTop, sectionTop, sectionHeight, stageHeight) {
  const range = sectionHeight - stageHeight;
  return range > 0 ? clamp01((stageTop - sectionTop) / range) : 0;
}

export function chapterScrollTop(sectionTop, sectionHeight, stageHeight, index, count, stickyInset = 0) {
  return sectionTop - stickyInset + Math.max(0, sectionHeight - stageHeight) * (count > 1 ? clamp01(index / (count - 1)) : 0);
}

export function damp(current, target, speed, delta) {
  const dt = Number.isFinite(delta) ? Math.min(.1, Math.max(0, delta)) : 0;
  return current + (target - current) * (1 - Math.exp(-speed * dt));
}

export function nearestSampleIndices(samples, anchors) {
  if (!samples.length) return [];
  return anchors.map((anchor) => {
    let nearest = 0;
    let distance = Infinity;
    for (let i = 0; i < samples.length; i++) {
      const sample = samples[i];
      const squared = (sample.x - anchor.x) ** 2 + (sample.y - anchor.y) ** 2 + (sample.z - anchor.z) ** 2;
      if (squared < distance) { nearest = i; distance = squared; }
    }
    return nearest;
  });
}

export function cardDimensions(aspect, maxWidth, maxHeight) {
  const ratio = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const width = Math.min(maxWidth, maxHeight * ratio);
  return {width, height: width / ratio};
}

// Overlay bounds are stage-relative, not assumptions about language or breakpoints.
export function viewOffset(width, height, overlay) {
  if (!overlay || width <= 0 || height <= 0) return {x: 0, y: 0};
  if (overlay.width >= width * .75 && overlay.top > height * .3) {
    return {x: 0, y: (height - overlay.top) / 2};
  }
  if (overlay.width < width * .75) {
    const onRight = overlay.left + overlay.width / 2 > width / 2;
    return {x: onRight ? (width - overlay.left) / 2 : -(overlay.left + overlay.width) / 2, y: 0};
  }
  return {x: 0, y: 0};
}
