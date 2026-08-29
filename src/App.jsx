import { useEffect, useRef, useState } from "react";
import { Canvas } from "fabric";

import {
  Sparkles,
  Undo2,
  Redo2,
  Share2,
  Download,
  LayoutTemplate,
  Shapes,
  Type,
  Upload,
  Palette,
  WandSparkles,
  Check,
  AlertTriangle,
  Square,
  Circle as CircleIcon,
  Triangle as TriangleIcon,
  Minus,
  ImagePlus,
} from "lucide-react";

import { analyzeDesign, improveDesign } from "./utils/designAnalyzer";
import { TEMPLATES, applyTemplate } from "./utils/templates";
import {
  addShape,
  addTextElement,
  addImageFromFile,
  setBrandColor,
} from "./utils/canvasElements";

import "./App.css";

const BRAND_COLORS = [
  "#f7f4ef",
  "#ffffff",
  "#111116",
  "#1d1d25",
  "#fdf2f8",
  "#eef2ff",
  "#ecfdf5",
  "#fff7ed",
];

function App() {
  const canvasRef = useRef(null);
  const fabricCanvas = useRef(null);
  const fileInputRef = useRef(null);

  // Guards against setState-after-unmount when the initial-analysis
  // timeout fires after the component has already unmounted.
  const isMountedRef = useRef(true);

  const [score, setScore] = useState(72);
  const [analysis, setAnalysis] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [isImproving, setIsImproving] = useState(false);
  const [improved, setImproved] = useState(false);

  const [activePanel, setActivePanel] = useState("templates");
  const [activeTemplateId, setActiveTemplateId] = useState(TEMPLATES[0].id);
  const [templateQuery, setTemplateQuery] = useState("");

  // Toolbar reflects whatever text object is currently selected on the
  // canvas. When nothing text-like is selected, the controls are disabled
  // rather than silently doing nothing when clicked.
  const [hasTextSelection, setHasTextSelection] = useState(false);
  const [fontFamily, setFontFamily] = useState("Arial");
  const [fontSize, setFontSize] = useState(48);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);

  // ==========================================
  // ANALYZE DESIGN
  // ==========================================

  const runAnalysis = (canvas) => {
    if (!canvas || !isMountedRef.current) return;

    const result = analyzeDesign(canvas);

    setScore(result.score);
    setAnalysis(result.issues);
    setSuggestions(result.suggestions);
  };

  // ==========================================
  // SYNC TOOLBAR WITH SELECTION
  // ==========================================

  const isTextObject = (object) =>
    !!object &&
    (object.type === "i-text" ||
      object.type === "text" ||
      object.type === "textbox");

  const syncToolbarFromSelection = (canvas) => {
    if (!canvas || !isMountedRef.current) return;

    const activeObject = canvas.getActiveObject();

    if (isTextObject(activeObject)) {
      setHasTextSelection(true);
      setFontFamily(activeObject.fontFamily || "Arial");
      setFontSize(activeObject.fontSize || 16);
      setIsBold(
        activeObject.fontWeight === "700" ||
          activeObject.fontWeight === "bold"
      );
      setIsItalic(activeObject.fontStyle === "italic");
    } else {
      setHasTextSelection(false);
    }
  };

  // ==========================================
  // CREATE FABRIC CANVAS
  // ==========================================

  useEffect(() => {
    isMountedRef.current = true;

    if (!canvasRef.current) return;

    const canvas = new Canvas(canvasRef.current, {
      width: 560,
      height: 620,
      backgroundColor: "#f7f4ef",
      selection: true,
      preserveObjectStacking: true,
    });

    fabricCanvas.current = canvas;

    applyTemplate(canvas, TEMPLATES[0]);

    // ========================================
    // INITIAL ANALYSIS
    // ========================================

    const initialAnalysisTimeout = setTimeout(() => {
      runAnalysis(canvas);
    }, 100);

    // ========================================
    // LIVE AI ANALYSIS
    // ========================================

    const updateAnalysis = () => {
      runAnalysis(canvas);
    };

    canvas.on("object:moving", updateAnalysis);
    canvas.on("object:scaling", updateAnalysis);
    canvas.on("object:rotating", updateAnalysis);
    canvas.on("object:modified", updateAnalysis);

    // ========================================
    // TOOLBAR <-> SELECTION SYNC
    // ========================================

    const handleSelectionChange = () => syncToolbarFromSelection(canvas);

    canvas.on("selection:created", handleSelectionChange);
    canvas.on("selection:updated", handleSelectionChange);
    canvas.on("selection:cleared", handleSelectionChange);

    // ========================================
    // CLEANUP
    // ========================================

    return () => {
      isMountedRef.current = false;

      clearTimeout(initialAnalysisTimeout);

      canvas.off("object:moving", updateAnalysis);
      canvas.off("object:scaling", updateAnalysis);
      canvas.off("object:rotating", updateAnalysis);
      canvas.off("object:modified", updateAnalysis);

      canvas.off("selection:created", handleSelectionChange);
      canvas.off("selection:updated", handleSelectionChange);
      canvas.off("selection:cleared", handleSelectionChange);

      canvas.dispose();

      fabricCanvas.current = null;
    };
  }, []);

  // ==========================================
  // TEMPLATES
  // ==========================================

  const handleSelectTemplate = (template) => {
    const canvas = fabricCanvas.current;

    if (!canvas) return;

    applyTemplate(canvas, template);

    setActiveTemplateId(template.id);
    setImproved(false);
    setHasTextSelection(false);

    runAnalysis(canvas);
  };

  const filteredTemplates = TEMPLATES.filter((template) =>
    template.name.toLowerCase().includes(templateQuery.toLowerCase())
  );

  // ==========================================
  // ELEMENTS / TEXT / UPLOADS / BRAND
  // ==========================================

  const handleAddShape = (shapeType) => {
    const canvas = fabricCanvas.current;

    if (!canvas) return;

    addShape(canvas, shapeType);
    runAnalysis(canvas);
  };

  const handleAddText = (styleKey) => {
    const canvas = fabricCanvas.current;

    if (!canvas) return;

    addTextElement(canvas, styleKey);
    runAnalysis(canvas);
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    const canvas = fabricCanvas.current;

    // Reset the input immediately so selecting the same file twice in a
    // row still fires a change event.
    event.target.value = "";

    if (!file || !canvas) return;

    await addImageFromFile(canvas, file);
    runAnalysis(canvas);
  };

  const handleSetBrandColor = (hex) => {
    const canvas = fabricCanvas.current;

    if (!canvas) return;

    setBrandColor(canvas, hex);
  };

  // ==========================================
  // TEXT FORMATTING (toolbar)
  // ==========================================

  const handleFontFamilyChange = (value) => {
    const canvas = fabricCanvas.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !isTextObject(activeObject)) return;

    activeObject.set({ fontFamily: value });
    activeObject.setCoords();
    canvas.requestRenderAll();

    setFontFamily(value);
    runAnalysis(canvas);
  };

  const handleFontSizeChange = (value) => {
    const canvas = fabricCanvas.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !isTextObject(activeObject)) return;

    activeObject.set({ fontSize: value });
    activeObject.setCoords();
    canvas.requestRenderAll();

    setFontSize(value);
    runAnalysis(canvas);
  };

  const handleToggleBold = () => {
    const canvas = fabricCanvas.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !isTextObject(activeObject)) return;

    const nextBold = !isBold;

    activeObject.set({ fontWeight: nextBold ? "700" : "400" });
    canvas.requestRenderAll();

    setIsBold(nextBold);
    runAnalysis(canvas);
  };

  const handleToggleItalic = () => {
    const canvas = fabricCanvas.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !isTextObject(activeObject)) return;

    const nextItalic = !isItalic;

    activeObject.set({ fontStyle: nextItalic ? "italic" : "normal" });
    canvas.requestRenderAll();

    setIsItalic(nextItalic);
  };

  // Keep the current object's values selectable even if they fall outside
  // the preset lists (e.g. a template's 9px label), so the dropdown never
  // silently shows the wrong value.
  const fontFamilyOptions = Array.from(
    new Set(["Arial", "Inter", "Poppins", "Montserrat", fontFamily])
  );

  const fontSizeOptions = Array.from(new Set([48, 40, 32, 24, fontSize])).sort(
    (a, b) => b - a
  );

  // ==========================================
  // AI IMPROVE
  // ==========================================

  const handleImprove = () => {
    const canvas = fabricCanvas.current;

    if (!canvas || isImproving) return;

    setIsImproving(true);
    setImproved(false);

    // Give the interface a moment to show the "Analyzing" state.
    setTimeout(() => {
      // The canvas may have been disposed if the component unmounted
      // during the timeout.
      if (!fabricCanvas.current) {
        setIsImproving(false);
        return;
      }

      improveDesign(canvas);
      runAnalysis(canvas);

      if (isMountedRef.current) {
        setImproved(true);
        setIsImproving(false);
      }
    }, 1200);
  };

  // ==========================================
  // EXPORT
  // ==========================================

  const handleExport = () => {
    const canvas = fabricCanvas.current;

    if (!canvas) return;

    const link = document.createElement("a");

    link.download = "designai-design.png";

    link.href = canvas.toDataURL({
      format: "png",
      multiplier: 2,
    });

    link.click();
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="app">
      {/* ======================================
          TOP BAR
      ====================================== */}

      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={20} />
          </div>

          <span>DesignAI</span>

          <span className="beta">BETA</span>
        </div>

        <div className="top-actions">
          <button className="icon-btn" aria-label="Undo">
            <Undo2 size={18} />
          </button>

          <button className="icon-btn" aria-label="Redo">
            <Redo2 size={18} />
          </button>

          <button className="share-btn">
            <Share2 size={16} />
            Share
          </button>

          <button className="export-btn" onClick={handleExport}>
            <Download size={16} />
            Export
          </button>
        </div>
      </header>

      <div className="app-body">
        {/* ====================================
            LEFT SIDEBAR
        ==================================== */}

        <aside className="sidebar">
          <SidebarItem
            icon={<LayoutTemplate size={21} />}
            label="Templates"
            active={activePanel === "templates"}
            onClick={() => setActivePanel("templates")}
          />

          <SidebarItem
            icon={<Shapes size={21} />}
            label="Elements"
            active={activePanel === "elements"}
            onClick={() => setActivePanel("elements")}
          />

          <SidebarItem
            icon={<Type size={21} />}
            label="Text"
            active={activePanel === "text"}
            onClick={() => setActivePanel("text")}
          />

          <SidebarItem
            icon={<Upload size={21} />}
            label="Uploads"
            active={activePanel === "uploads"}
            onClick={() => setActivePanel("uploads")}
          />

          <SidebarItem
            icon={<Palette size={21} />}
            label="Brand"
            active={activePanel === "brand"}
            onClick={() => setActivePanel("brand")}
          />
        </aside>

        {/* ====================================
            SIDE PANEL (Templates / Elements / Text / Uploads / Brand)
        ==================================== */}

        <aside className="templates-panel">
          {activePanel === "templates" && (
            <>
              <h2>Templates</h2>

              <input
                className="search-input"
                placeholder="Search templates..."
                value={templateQuery}
                onChange={(event) => setTemplateQuery(event.target.value)}
              />

              <div className="template-grid">
                {filteredTemplates.map((template) => (
                  <TemplateCard
                    key={template.id}
                    title={template.name}
                    type={template.type}
                    active={template.id === activeTemplateId}
                    onClick={() => handleSelectTemplate(template)}
                  />
                ))}
              </div>
            </>
          )}

          {activePanel === "elements" && (
            <>
              <h2>Elements</h2>

              <div className="element-grid">
                <button
                  className="element-btn"
                  onClick={() => handleAddShape("rect")}
                >
                  <Square size={22} />
                  Rectangle
                </button>

                <button
                  className="element-btn"
                  onClick={() => handleAddShape("circle")}
                >
                  <CircleIcon size={22} />
                  Circle
                </button>

                <button
                  className="element-btn"
                  onClick={() => handleAddShape("triangle")}
                >
                  <TriangleIcon size={22} />
                  Triangle
                </button>

                <button
                  className="element-btn"
                  onClick={() => handleAddShape("line")}
                >
                  <Minus size={22} />
                  Line
                </button>
              </div>
            </>
          )}

          {activePanel === "text" && (
            <>
              <h2>Text</h2>

              <div className="text-style-list">
                <button
                  className="text-style-btn"
                  onClick={() => handleAddText("heading")}
                >
                  <span className="style-heading">Add a heading</span>
                </button>

                <button
                  className="text-style-btn"
                  onClick={() => handleAddText("subheading")}
                >
                  <span className="style-subheading">Add a subheading</span>
                </button>

                <button
                  className="text-style-btn"
                  onClick={() => handleAddText("body")}
                >
                  <span className="style-body">Add body text</span>
                </button>
              </div>
            </>
          )}

          {activePanel === "uploads" && (
            <>
              <h2>Uploads</h2>

              <label className="upload-zone">
                <ImagePlus size={26} />
                Click to upload an image
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                />
              </label>
            </>
          )}

          {activePanel === "brand" && (
            <>
              <h2>Brand Colors</h2>

              <div className="swatch-grid">
                {BRAND_COLORS.map((hex) => (
                  <button
                    key={hex}
                    className="color-swatch"
                    style={{ background: hex }}
                    aria-label={`Set background to ${hex}`}
                    onClick={() => handleSetBrandColor(hex)}
                  />
                ))}
              </div>
            </>
          )}
        </aside>

        {/* ====================================
            WORKSPACE
        ==================================== */}

        <main className="workspace">
          <div className="toolbar">
            <button
              className={isBold ? "active" : ""}
              disabled={!hasTextSelection}
              onClick={handleToggleBold}
              aria-label="Bold"
              aria-pressed={isBold}
            >
              B
            </button>

            <button
              className={isItalic ? "active" : ""}
              disabled={!hasTextSelection}
              onClick={handleToggleItalic}
              aria-label="Italic"
              aria-pressed={isItalic}
            >
              <i>I</i>
            </button>

            <select
              value={fontFamily}
              disabled={!hasTextSelection}
              onChange={(event) => handleFontFamilyChange(event.target.value)}
            >
              {fontFamilyOptions.map((font) => (
                <option key={font} value={font}>
                  {font}
                </option>
              ))}
            </select>

            <select
              value={fontSize}
              disabled={!hasTextSelection}
              onChange={(event) =>
                handleFontSizeChange(Number(event.target.value))
              }
            >
              {fontSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>

            <div className="toolbar-line"></div>

            <button>↔</button>
            <button>≡</button>
            <button>↕</button>
          </div>

          {/* ==================================
              CANVAS
          ================================== */}

          <div className="canvas-area">
            <div className="canvas-wrapper">
              <div className="canvas-tag">✦ AI EDITABLE</div>

              <canvas ref={canvasRef} />
            </div>
          </div>
        </main>

        {/* ====================================
            AI PANEL
        ==================================== */}

        <aside className="ai-panel">
          <div className="ai-header">
            <div className="ai-heading">
              <div className="ai-sparkle">
                <Sparkles size={17} />
              </div>

              <div>
                <strong>Design AI</strong>
                <span>Smart Design Assistant</span>
              </div>
            </div>

            <div className="status">● LIVE</div>
          </div>

          {/* ==================================
              SCORE
          ================================== */}

          <div className="score-card">
            <div className="score-top">
              <span>DESIGN SCORE</span>

              <span className="score-status">
                {score >= 90 ? "Excellent" : score >= 75 ? "Good" : "Needs work"}
              </span>
            </div>

            <div className="score-number">
              <strong>{score}</strong>
              <span>/100</span>
            </div>

            <div className="score-track">
              <div className="score-fill" style={{ width: `${score}%` }} />
            </div>

            <p>
              {score >= 90
                ? "Your design has strong visual balance."
                : "AI found opportunities to improve your layout."}
            </p>
          </div>

          {/* ==================================
              IMPROVE BUTTON
          ================================== */}

          <button
            className="improve-btn"
            onClick={handleImprove}
            disabled={isImproving}
          >
            <WandSparkles size={19} />

            {isImproving
              ? "Analyzing Design..."
              : improved
              ? "Design Improved ✓"
              : "Improve My Design"}
          </button>

          {/* ==================================
              ANALYSIS
          ================================== */}

          <div className="analysis-section">
            <div className="section-heading">
              <h3>AI Analysis</h3>
              <span>{analysis.length} checks</span>
            </div>

            {analysis.map((item, index) => (
              <div className="analysis-item" key={`${item.category}-${index}`}>
                <div className={`analysis-icon ${item.type}`}>
                  {item.type === "good" ? (
                    <Check size={12} />
                  ) : (
                    <AlertTriangle size={12} />
                  )}
                </div>

                <div className="analysis-text">
                  <strong>{item.category}</strong>
                  <p>{item.description}</p>
                </div>

                {item.type === "warning" && (
                  <button className="why-btn" onClick={handleImprove}>
                    Fix
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* ==================================
              SUGGESTION
          ================================== */}

          {suggestions.length > 0 && (
            <div className="ai-suggestion">
              <div className="suggestion-icon">✦</div>

              <div>
                <strong>AI Suggestion</strong>
                <p>{suggestions[0].message}</p>
              </div>
            </div>
          )}

          {/* ==================================
              AI TOOLS
          ================================== */}

          <div className="feature-preview">
            <span>AI TOOLS</span>

            <div>
              <small>✦ Auto Align</small>
              <small>✦ Smart Spacing</small>
              <small>✦ Layout Remix</small>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ==========================================
   SIDEBAR ITEM
========================================== */

function SidebarItem({ icon, label, active, onClick }) {
  return (
    <button
      className={`sidebar-item ${active ? "active" : ""}`}
      onClick={onClick}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

/* ==========================================
   TEMPLATE CARD
========================================== */

function TemplateCard({ title, type, active, onClick }) {
  return (
    <div
      className={`template-card ${active ? "active" : ""}`}
      onClick={onClick}
    >
      <div className={`template-preview ${type}`}>
        <div></div>
        <div></div>
      </div>

      <span>{title}</span>
    </div>
  );
}

export default App;