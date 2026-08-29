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
    background: "#fdfbf9",
    objects: [
      new Rect({
        left: -45,
        top: 520,
        width: 145,
        height: 145,
        angle: 20,
        fill: "#fbeeed",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new Circle({
        left: 395,
        top: 75,
        radius: 110,
        fill: "#f3d9d5",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("CREATE • EXPLORE • INSPIRE", {
        left: 68,
        top: 70,
        fontSize: 9,
        fontFamily: "Outfit",
        fontWeight: "700",
        fill: "#8b152d",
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
        fontFamily: "Outfit",
        fontWeight: "800",
        fill: "#420811",
        lineHeight: 1,
        originX: "left",
        originY: "top",
        padding: 4,
      }),
      new IText("Turn your ideas into something beautiful.", {
        left: 68,
        top: 305,
        fontSize: 16,
        fontFamily: "Plus Jakarta Sans",
        fill: "#6b5055",
        originX: "left",
        originY: "top",
        padding: 3,
      }),
      new Rect({
        left: 68,
        top: 370,
        width: 155,
        height: 44,
        rx: 8,
        ry: 8,
        fill: "#5c0d1c",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("START CREATING", {
        left: 89,
        top: 385,
        fontSize: 9,
        fontFamily: "Outfit",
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
    background: "#ffffff",
    objects: [
      new Rect({
        left: 0,
        top: 0,
        width: 560,
        height: 80,
        fill: "#5c0d1c",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new Circle({
        left: 370,
        top: 430,
        radius: 130,
        fill: "#fae8e5",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("NORTHPEAK EXECUTIVE", {
        left: 65,
        top: 28,
        fontSize: 13,
        fontFamily: "Outfit",
        fontWeight: "800",
        fill: "#ffffff",
        charSpacing: 60,
        selectable: false,
        evented: false,
        originX: "left",
        originY: "top",
      }),
      new IText("Grow your brand\nwith confidence.", {
        left: 65,
        top: 165,
        fontSize: 36,
        fontFamily: "Outfit",
        fontWeight: "800",
        fill: "#2a040b",
        lineHeight: 1.15,
        originX: "left",
        originY: "top",
      }),
      new IText("Data-driven visual strategy for ambitious teams.", {
        left: 65,
        top: 290,
        fontSize: 14,
        fontFamily: "Plus Jakarta Sans",
        fill: "#6e5c5f",
        originX: "left",
        originY: "top",
      }),
      new Rect({
        left: 65,
        top: 345,
        width: 170,
        height: 46,
        rx: 8,
        ry: 8,
        fill: "#7a1329",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("GET STARTED", {
        left: 100,
        top: 362,
        fontSize: 9,
        fontFamily: "Outfit",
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
    background: "#fffaf8",
    objects: [
      new Rect({
        left: -90,
        top: -90,
        width: 300,
        height: 300,
        angle: 15,
        fill: "#731124",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new Circle({
        left: 360,
        top: 430,
        radius: 140,
        fill: "#e8a598",
        opacity: 0.85,
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("CREATIVE STUDIO", {
        left: 65,
        top: 135,
        fontSize: 9,
        fontFamily: "Outfit",
        fontWeight: "700",
        fill: "#931933",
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
        fontFamily: "Outfit",
        fontWeight: "800",
        fill: "#2a040b",
        lineHeight: 0.95,
        originX: "left",
        originY: "top",
      }),
      new IText("EXPLORE THE WORK →", {
        left: 65,
        top: 500,
        fontSize: 10,
        fontFamily: "Outfit",
        fontWeight: "700",
        fill: "#5c0d1c",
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
    background: "#fcfaf8",
    objects: [
      new Circle({
        left: 460,
        top: 50,
        radius: 30,
        fill: "transparent",
        stroke: "#e8a598",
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
        height: 3,
        fill: "#5c0d1c",
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
      }),
      new IText("STUDIO NOTES", {
        left: 65,
        top: 60,
        fontSize: 9,
        fontFamily: "Outfit",
        fontWeight: "700",
        fill: "#5c0d1c",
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
        fontFamily: "Playfair Display",
        fontWeight: "600",
        fill: "#2a040b",
        lineHeight: 1.05,
        originX: "left",
        originY: "top",
      }),
      new IText("A minimal editorial template for focused ideas.", {
        left: 65,
        top: 260,
        fontSize: 13,
        fontFamily: "Plus Jakarta Sans",
        fill: "#6e5c5f",
        originX: "left",
        originY: "top",
      }),
      new Rect({
        left: 65,
        top: 310,
        width: 140,
        height: 42,
        rx: 6,
        ry: 6,
        fill: "transparent",
        stroke: "#5c0d1c",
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
        fontFamily: "Outfit",
        fontWeight: "700",
        fill: "#5c0d1c",
        selectable: false,
        evented: false,
        originX: "left",
        originY: "top",
      }),
    ],
  };
}

// `type` matches the .template-preview.<type> gradient classes defined in App.css.
export const TEMPLATES = [
  { id: "modern", name: "Modern Maroon", type: "maroon", build: modernTemplate },
  { id: "business", name: "Executive White", type: "crimson", build: businessTemplate },
  { id: "creative", name: "Creative Rose", type: "rose", build: creativeTemplate },
  { id: "minimal", name: "Minimal Editorial", type: "ivory", build: minimalTemplate },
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