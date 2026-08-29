import { IText, Rect, Circle } from "fabric";

/**
 * Each template's build() returns a *fresh* set of Fabric object instances
 * plus a background color. We always call build() right before applying a
 * template rather than caching instances, because a Fabric object can only
 * belong to one canvas at a time — reusing the same instance across
 * template switches would silently break selection/rendering.
 */

function modernTemplate() {
  return {
    background: "#f7f4ef",
    objects: [
      new Rect({
        left: -45,
        top: 520,
        width: 145,
        height: 145,
        angle: 20,
        fill: "#efd8c7",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new Circle({
        left: 395,
        top: 75,
        radius: 110,
        fill: "#d9c6ff",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("CREATE • EXPLORE • INSPIRE", {
        left: 68,
        top: 70,
        fontSize: 9,
        fontFamily: "Arial",
        fontWeight: "700",
        fill: "#7650bd",
        charSpacing: 120,
        selectable: false,
        evented: false,
        originX: "left",
        originY: "top",
      }),
      new IText("Design\nWithout Limits.", {
        left: 65,
        top: 120,
        fontSize: 48,
        fontFamily: "Arial",
        fontWeight: "700",
        fill: "#171717",
        lineHeight: 1,
        originX: "left",
        originY: "top",
        padding: 4,
      }),
      new IText("Turn your ideas into something beautiful.", {
        left: 68,
        top: 305,
        fontSize: 16,
        fontFamily: "Arial",
        fill: "#454545",
        originX: "left",
        originY: "top",
        padding: 3,
      }),
      new Rect({
        left: 68,
        top: 370,
        width: 150,
        height: 44,
        rx: 6,
        ry: 6,
        fill: "#171717",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("START CREATING", {
        left: 87,
        top: 385,
        fontSize: 9,
        fontFamily: "Arial",
        fontWeight: "700",
        fill: "#ffffff",
        selectable: false,
        evented: false,
        originX: "left",
        originY: "top",
      }),
    ],
  };
}

function businessTemplate() {
  return {
    background: "#f5f7fb",
    objects: [
      new Rect({
        left: 0,
        top: 0,
        width: 560,
        height: 80,
        fill: "#1d4ed8",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new Circle({
        left: 370,
        top: 430,
        radius: 130,
        fill: "#dbeafe",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("NORTHPEAK", {
        left: 65,
        top: 28,
        fontSize: 14,
        fontFamily: "Arial",
        fontWeight: "700",
        fill: "#ffffff",
        charSpacing: 60,
        selectable: false,
        evented: false,
        originX: "left",
        originY: "top",
      }),
      new IText("Grow your business\nwith confidence.", {
        left: 65,
        top: 165,
        fontSize: 34,
        fontFamily: "Arial",
        fontWeight: "700",
        fill: "#0f172a",
        lineHeight: 1.15,
        originX: "left",
        originY: "top",
      }),
      new IText("Data-driven strategy for teams that move fast.", {
        left: 65,
        top: 290,
        fontSize: 14,
        fontFamily: "Arial",
        fill: "#475569",
        originX: "left",
        originY: "top",
      }),
      new Rect({
        left: 65,
        top: 345,
        width: 170,
        height: 46,
        rx: 6,
        ry: 6,
        fill: "#1d4ed8",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("GET STARTED", {
        left: 100,
        top: 362,
        fontSize: 9,
        fontFamily: "Arial",
        fontWeight: "700",
        fill: "#ffffff",
        selectable: false,
        evented: false,
        originX: "left",
        originY: "top",
      }),
    ],
  };
}

function creativeTemplate() {
  return {
    background: "#fff8f0",
    objects: [
      new Rect({
        left: -90,
        top: -90,
        width: 300,
        height: 300,
        angle: 15,
        fill: "#ea580c",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new Circle({
        left: 360,
        top: 430,
        radius: 140,
        fill: "#facc15",
        opacity: 0.9,
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("CREATIVE STUDIO", {
        left: 65,
        top: 135,
        fontSize: 9,
        fontFamily: "Arial",
        fontWeight: "700",
        fill: "#ea580c",
        charSpacing: 140,
        selectable: false,
        evented: false,
        originX: "left",
        originY: "top",
      }),
      new IText("MAKE\nSOMETHING\nBOLD.", {
        left: 65,
        top: 185,
        fontSize: 46,
        fontFamily: "Arial",
        fontWeight: "800",
        fill: "#171717",
        lineHeight: 0.95,
        originX: "left",
        originY: "top",
      }),
      new IText("EXPLORE THE WORK →", {
        left: 65,
        top: 500,
        fontSize: 10,
        fontFamily: "Arial",
        fontWeight: "700",
        fill: "#171717",
        selectable: false,
        evented: false,
        originX: "left",
        originY: "top",
      }),
    ],
  };
}

function minimalTemplate() {
  return {
    background: "#fbfbf9",
    objects: [
      new Circle({
        left: 460,
        top: 50,
        radius: 30,
        fill: "transparent",
        stroke: "#86efac",
        strokeWidth: 2,
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new Rect({
        left: 65,
        top: 90,
        width: 60,
        height: 2,
        fill: "#15803d",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("STUDIO NOTES", {
        left: 65,
        top: 60,
        fontSize: 9,
        fontFamily: "Arial",
        fontWeight: "700",
        fill: "#15803d",
        charSpacing: 140,
        selectable: false,
        evented: false,
        originX: "left",
        originY: "top",
      }),
      new IText("Less noise.\nMore clarity.", {
        left: 65,
        top: 130,
        fontSize: 40,
        fontFamily: "Arial",
        fontWeight: "300",
        fill: "#171717",
        lineHeight: 1.05,
        originX: "left",
        originY: "top",
      }),
      new IText("A minimal template for focused ideas.", {
        left: 65,
        top: 260,
        fontSize: 13,
        fontFamily: "Arial",
        fill: "#6b7280",
        originX: "left",
        originY: "top",
      }),
      new Rect({
        left: 65,
        top: 310,
        width: 140,
        height: 42,
        rx: 4,
        ry: 4,
        fill: "transparent",
        stroke: "#171717",
        strokeWidth: 1.5,
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("LEARN MORE", {
        left: 92,
        top: 325,
        fontSize: 9,
        fontFamily: "Arial",
        fontWeight: "700",
        fill: "#171717",
        selectable: false,
        evented: false,
        originX: "left",
        originY: "top",
      }),
    ],
  };
}

// `type` matches the .template-preview.<type> gradient classes already
// defined in App.css.
export const TEMPLATES = [
  { id: "modern", name: "Modern", type: "purple", build: modernTemplate },
  { id: "business", name: "Business", type: "blue", build: businessTemplate },
  { id: "creative", name: "Creative", type: "orange", build: creativeTemplate },
  { id: "minimal", name: "Minimal", type: "green", build: minimalTemplate },
];

/**
 * Clears the canvas and loads the given template onto it. Safe to call
 * repeatedly (e.g. switching templates back and forth) since build()
 * always returns brand-new object instances.
 */
export function applyTemplate(canvas, template) {
  if (!canvas || !template) return;

  canvas.discardActiveObject();
  canvas.getObjects().forEach((object) => canvas.remove(object));

  const { background, objects } = template.build();

  canvas.backgroundColor = background;
  objects.forEach((object) => canvas.add(object));

  canvas.requestRenderAll();
}