import { IText, Rect, Circle, Triangle, Line, FabricImage } from "fabric";

// Rough visual center of the 560x620 design canvas, used to drop new
// elements somewhere sensible instead of stacking them all at (0, 0).
const CENTER = { x: 280, y: 310 };

/**
 * Adds a shape to the canvas and selects it so the user can immediately
 * drag, resize, or recolor it.
 */
export function addShape(canvas, shapeType) {
  if (!canvas) return;

  let shape;

  switch (shapeType) {
    case "rect":
      shape = new Rect({
        left: CENTER.x - 60,
        top: CENTER.y - 40,
        width: 120,
        height: 80,
        rx: 8,
        ry: 8,
        fill: "#5c0d1c",
      });
      break;

    case "circle":
      shape = new Circle({
        left: CENTER.x - 50,
        top: CENTER.y - 50,
        radius: 50,
        fill: "#e8a598",
      });
      break;

    case "triangle":
      shape = new Triangle({
        left: CENTER.x - 50,
        top: CENTER.y - 45,
        width: 100,
        height: 90,
        fill: "#931933",
      });
      break;

    case "line":
      shape = new Line(
        [CENTER.x - 80, CENTER.y, CENTER.x + 80, CENTER.y],
        { stroke: "#5c0d1c", strokeWidth: 4 }
      );
      break;

    default:
      return;
  }

  canvas.add(shape);
  canvas.setActiveObject(shape);
  canvas.requestRenderAll();
}

const TEXT_STYLES = {
  heading: { fontSize: 38, fontWeight: "800", text: "Luxury Headline" },
  subheading: { fontSize: 20, fontWeight: "600", text: "Subheading with elegance" },
  body: { fontSize: 14, fontWeight: "400", text: "Add your detailed description here" },
};

/**
 * Adds an editable text box in one of three preset styles. A small random
 * vertical offset keeps repeated clicks from stacking text exactly on top
 * of each other.
 */
export function addTextElement(canvas, styleKey) {
  if (!canvas) return;

  const style = TEXT_STYLES[styleKey] || TEXT_STYLES.body;

  const textObject = new IText(style.text, {
    left: 80,
    top: 80 + Math.random() * 40,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    fontFamily: "Outfit",
    fill: "#2a040b",
    originX: "left",
    originY: "top",
  });

  canvas.add(textObject);
  canvas.setActiveObject(textObject);
  canvas.requestRenderAll();
}

/**
 * Reads a File (from an <input type="file">) and adds it to the canvas as
 * an image, scaled down so it fits within the design area.
 */
export async function addImageFromFile(canvas, file) {
  if (!canvas || !file) return;

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

  const image = await FabricImage.fromURL(dataUrl);

  const maxDimension = 240;
  const scale = Math.min(
    maxDimension / image.width,
    maxDimension / image.height,
    1
  );

  image.set({
    left: CENTER.x - (image.width * scale) / 2,
    top: CENTER.y - (image.height * scale) / 2,
    scaleX: scale,
    scaleY: scale,
  });

  canvas.add(image);
  canvas.setActiveObject(image);
  canvas.requestRenderAll();
}

/** Changes the canvas background color, e.g. from the Brand color panel. */
export function setBrandColor(canvas, hex) {
  if (!canvas) return;

  canvas.backgroundColor = hex;
  canvas.requestRenderAll();
}