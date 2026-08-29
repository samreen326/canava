/**
 * A "primary" text object is one the user can select and edit directly —
 * a heading, subtitle, or a text box added from the Text panel. Captions
 * bound to a button or badge (e.g. "GET STARTED", an eyebrow label) are
 * marked `selectable: false, evented: false` because their position is
 * intentionally padded inside a parent shape, not meant to share the
 * same left edge or vertical rhythm as the page's primary copy.
 *
 * Alignment/spacing/hierarchy checks (and fixes) only apply to primary
 * text, otherwise "fixing" alignment would drag button labels outside
 * their buttons.
 */
function getPrimaryTextObjects(objects) {
  return objects.filter(
    (object) =>
      (object.type === "i-text" || object.type === "text") &&
      object.evented !== false
  );
}

export function analyzeDesign(canvas) {
  if (!canvas) {
    return {
      score: 0,
      issues: [],
      suggestions: [],
    };
  }

  const objects = canvas
    .getObjects()
    .filter(
      (object) =>
        object.visible !== false &&
        object.aiIgnore !== true
    );

  const textObjects = getPrimaryTextObjects(objects);

  const issues = [];
  const suggestions = [];

  // ==============================
  // SPACING
  // ==============================

  let spacingProblem = false;

  if (textObjects.length >= 2) {
    const sorted = [...textObjects].sort(
      (a, b) => a.top - b.top
    );

    for (let i = 0; i < sorted.length - 1; i++) {
      const current = sorted[i];
      const next = sorted[i + 1];

      // Bug fix: getScaledHeight() can be undefined-ish on freshly
      // created objects before first render; fall back to fontSize.
      const currentHeight =
        typeof current.getScaledHeight === "function"
          ? current.getScaledHeight()
          : current.fontSize || 0;

      const currentBottom = current.top + currentHeight;
      const gap = next.top - currentBottom;

      if (gap < 20) {
        spacingProblem = true;
        break;
      }
    }
  }

  if (spacingProblem) {
    issues.push({
      type: "warning",
      category: "Spacing",
      title: "Spacing needs improvement",
      description: "Some text elements are too close together.",
    });

    suggestions.push({
      category: "Spacing",
      message:
        "Increase the spacing between your heading and supporting text.",
    });
  } else {
    issues.push({
      type: "good",
      category: "Spacing",
      title: "Spacing looks good",
      description: "Your text has comfortable breathing room.",
    });
  }

  // ==============================
  // ALIGNMENT
  // ==============================

  let alignmentProblem = false;

  if (textObjects.length >= 2) {
    const firstLeft = textObjects[0].left;

    alignmentProblem = textObjects.some(
      (object) => Math.abs(object.left - firstLeft) > 15
    );
  }

  if (alignmentProblem) {
    issues.push({
      type: "warning",
      category: "Alignment",
      title: "Alignment can be improved",
      description:
        "Your text elements are not sharing the same left alignment.",
    });

    suggestions.push({
      category: "Alignment",
      message:
        "Align your text elements to create a stronger visual structure.",
    });
  } else {
    issues.push({
      type: "good",
      category: "Alignment",
      title: "Alignment looks good",
      description: "Your text follows a consistent alignment.",
    });
  }

  // ==============================
  // HIERARCHY
  // ==============================

  let hierarchyProblem = false;

  if (textObjects.length >= 2) {
    // Bug fix: guard against NaN when fontSize is missing entirely.
    const sizes = textObjects
      .map((object) => object.fontSize || 0)
      .sort((a, b) => b - a);

    hierarchyProblem = (sizes[0] || 0) - (sizes[1] || 0) < 10;
  }

  if (hierarchyProblem) {
    issues.push({
      type: "warning",
      category: "Hierarchy",
      title: "Visual hierarchy could improve",
      description: "The difference between text sizes is too small.",
    });

    suggestions.push({
      category: "Hierarchy",
      message: "Make your main heading more visually dominant.",
    });
  } else {
    issues.push({
      type: "good",
      category: "Hierarchy",
      title: "Visual hierarchy is strong",
      description: "Your heading clearly stands out.",
    });
  }

  // ==============================
  // BALANCE
  // ==============================

  const canvasWidth = canvas.width || 1;
  const canvasHeight = canvas.height || 1;

  const visibleObjects = objects.filter(
    (object) =>
      object.type === "i-text" ||
      object.type === "text" ||
      object.type === "circle" ||
      object.type === "rect"
  );

  let averageX = 0;
  let averageY = 0;

  visibleObjects.forEach((object) => {
    averageX += object.left;
    averageY += object.top;
  });

  if (visibleObjects.length > 0) {
    averageX /= visibleObjects.length;
    averageY /= visibleObjects.length;
  }

  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;

  const distanceX = Math.abs(averageX - centerX);
  const distanceY = Math.abs(averageY - centerY);

  const balanceProblem =
    distanceX > canvasWidth * 0.32 || distanceY > canvasHeight * 0.32;

  if (balanceProblem) {
    issues.push({
      type: "warning",
      category: "Balance",
      title: "Layout balance can improve",
      description: "The visual weight is concentrated in one area.",
    });

    suggestions.push({
      category: "Balance",
      message:
        "Redistribute elements to create a more balanced composition.",
    });
  } else {
    issues.push({
      type: "good",
      category: "Balance",
      title: "Layout balance looks good",
      description: "The visual weight is nicely distributed.",
    });
  }

  // ==============================
  // SCORE
  // ==============================

  const warnings = issues.filter((item) => item.type === "warning").length;

  const score = Math.max(45, 100 - warnings * 14);

  return {
    score,
    issues,
    suggestions,
  };
}

/**
 * Actually fixes the issues found by analyzeDesign, instead of just
 * resnapping three hardcoded objects back to their original spawn
 * position (the original bug in handleImprove).
 *
 * Fixes, in order:
 *  1. Alignment: snap primary text to the leftmost primary text's `left`.
 *     Button captions and eyebrow labels are left untouched since their
 *     position is intentionally padded inside a parent shape.
 *  2. Spacing: push overlapping/too-close primary text apart vertically.
 *  3. Hierarchy: boost the largest primary text's font size if the gap
 *     to the runner-up is too small.
 *  4. Balance: nudge non-text decorative shapes so the average visual
 *     center trends back toward canvas center.
 */
export function improveDesign(canvas) {
  if (!canvas) return;

  const objects = canvas
    .getObjects()
    .filter(
      (object) => object.visible !== false && object.aiIgnore !== true
    );

  const textObjects = getPrimaryTextObjects(objects);

  // ---- 1. Alignment ----
  if (textObjects.length >= 2) {
    const targetLeft = textObjects[0].left;
    textObjects.forEach((object) => {
      object.set({ left: targetLeft });
      object.setCoords();
    });
  }

  // ---- 2. Spacing ----
  if (textObjects.length >= 2) {
    const sorted = [...textObjects].sort((a, b) => a.top - b.top);
    const MIN_GAP = 24;

    for (let i = 0; i < sorted.length - 1; i++) {
      const current = sorted[i];
      const next = sorted[i + 1];

      const currentHeight =
        typeof current.getScaledHeight === "function"
          ? current.getScaledHeight()
          : current.fontSize || 0;

      const currentBottom = current.top + currentHeight;
      const gap = next.top - currentBottom;

      if (gap < MIN_GAP) {
        next.set({ top: currentBottom + MIN_GAP });
        next.setCoords();
      }
    }
  }

  // ---- 3. Hierarchy ----
  if (textObjects.length >= 2) {
    const sortedBySize = [...textObjects].sort(
      (a, b) => (b.fontSize || 0) - (a.fontSize || 0)
    );
    const largest = sortedBySize[0];
    const runnerUp = sortedBySize[1];

    if (
      largest &&
      runnerUp &&
      (largest.fontSize || 0) - (runnerUp.fontSize || 0) < 10
    ) {
      largest.set({ fontSize: (runnerUp.fontSize || 0) + 16 });
      largest.setCoords();
    }
  }

  // ---- 4. Balance ----
  const canvasWidth = canvas.width || 1;
  const canvasHeight = canvas.height || 1;
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;

  const decorObjects = objects.filter(
    (object) =>
      object.type === "circle" || object.type === "rect"
  );

  // Only nudge decorative (non-text, non-interactive) shapes so we don't
  // fight the alignment/spacing pass above.
  decorObjects
    .filter((object) => object.evented === false)
    .forEach((object) => {
      const dx = centerX - object.left;
      const dy = centerY - object.top;
      object.set({
        left: object.left + dx * 0.1,
        top: object.top + dy * 0.1,
      });
      object.setCoords();
    });

  canvas.requestRenderAll();
}