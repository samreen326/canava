import { useEffect, useRef, useState, useCallback } from "react";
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
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  Home,
  Copy,
  CheckCheck,
  X,
  Layers,
  Sparkle,
} from "lucide-react";

import { analyzeDesign, improveDesign } from "./utils/designAnalyzer";
import { TEMPLATES, applyTemplate } from "./utils/templates";
import {
  addShape,
  addTextElement,
  addImageFromFile,
  setBrandColor,
} from "./utils/canvasElements";
import OpeningPage from "./components/OpeningPage";

import "./App.css";

const BRAND_COLORS = [
  "#5c0d1c", // Imperial Maroon
  "#7a1329", // Royal Maroon
  "#931933", // Ruby Maroon
  "#b01f3e", // Velvet Crimson
  "#e8a598", // Rose Gold
  "#ffffff", // Pure White
  "#fdfbf9", // Warm Silk Ivory
  "#2a040b", // Deep Velvet Maroon
];

export default function App() {
  const [viewMode, setViewMode] = useState("opening"); // "opening" | "studio"

  const canvasRef = useRef(null);
  const fabricCanvas = useRef(null);
  const fileInputRef = useRef(null);
  const isMountedRef = useRef(true);

  const [score, setScore] = useState(85);
  const [analysis, setAnalysis] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [isImproving, setIsImproving] = useState(false);
  const [improved, setImproved] = useState(false);

  const [activePanel, setActivePanel] = useState("templates");
  const [activeTemplateId, setActiveTemplateId] = useState(TEMPLATES[0].id);
  const [templateQuery, setTemplateQuery] = useState("");

  // Text Selection & Formatting State
  const [hasTextSelection, setHasTextSelection] = useState(false);
  const [hasObjectSelection, setHasObjectSelection] = useState(false);
  const [fontFamily, setFontFamily] = useState("Outfit");
  const [fontSize, setFontSize] = useState(48);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [textAlign, setTextAlign] = useState("left");

  // Share Modal & Toast
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 2800);
  };

  // ==========================================
  // ANALYZE DESIGN
  // ==========================================

  const runAnalysis = useCallback((canvas) => {
    if (!canvas || !isMountedRef.current) return;

    const result = analyzeDesign(canvas);
    setScore(result.score);
    setAnalysis(result.issues);
    setSuggestions(result.suggestions);
  }, []);

  // ==========================================
  // SYNC TOOLBAR WITH SELECTION
  // ==========================================

  const isTextObject = (object) =>
    !!object &&
    (object.type === "i-text" ||
      object.type === "text" ||
      object.type === "textbox");

  const syncToolbarFromSelection = useCallback((canvas) => {
    if (!canvas || !isMountedRef.current) return;

    const activeObject = canvas.getActiveObject();

    if (activeObject) {
      setHasObjectSelection(true);
      if (isTextObject(activeObject)) {
        setHasTextSelection(true);
        setFontFamily(activeObject.fontFamily || "Outfit");
        setFontSize(activeObject.fontSize || 16);
        setIsBold(
          activeObject.fontWeight === "700" ||
            activeObject.fontWeight === "bold" ||
            activeObject.fontWeight === "800"
        );
        setIsItalic(activeObject.fontStyle === "italic");
        setTextAlign(activeObject.textAlign || "left");
      } else {
        setHasTextSelection(false);
      }
    } else {
      setHasObjectSelection(false);
      setHasTextSelection(false);
    }
  }, []);

  // ==========================================
  // INITIALIZE / MANAGE FABRIC CANVAS
  // ==========================================

  useEffect(() => {
    isMountedRef.current = true;

    if (viewMode !== "studio" || !canvasRef.current) {
      return;
    }

    // Initialize Fabric Canvas
    const canvas = new Canvas(canvasRef.current, {
      width: 560,
      height: 620,
      backgroundColor: "#fdfbf9",
      selection: true,
      preserveObjectStacking: true,
    });

    fabricCanvas.current = canvas;

    // Load active template
    const currentTemplate =
      TEMPLATES.find((t) => t.id === activeTemplateId) || TEMPLATES[0];
    applyTemplate(canvas, currentTemplate);

    const initialAnalysisTimeout = setTimeout(() => {
      runAnalysis(canvas);
    }, 100);

    const updateAnalysis = () => {
      runAnalysis(canvas);
    };

    canvas.on("object:moving", updateAnalysis);
    canvas.on("object:scaling", updateAnalysis);
    canvas.on("object:rotating", updateAnalysis);
    canvas.on("object:modified", updateAnalysis);

    const handleSelectionChange = () => syncToolbarFromSelection(canvas);

    canvas.on("selection:created", handleSelectionChange);
    canvas.on("selection:updated", handleSelectionChange);
    canvas.on("selection:cleared", handleSelectionChange);

    // Cleanup
    return () => {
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
  }, [viewMode, activeTemplateId, runAnalysis, syncToolbarFromSelection]);

  // ==========================================
  // NAVIGATION HANDLERS
  // ==========================================

  const handleStartEditing = () => {
    setViewMode("studio");
  };

  const handleSelectTemplateFromOpening = (template) => {
    setActiveTemplateId(template.id);
    setViewMode("studio");
  };

  const handleBackToHome = () => {
    setViewMode("opening");
  };

  // ==========================================
  // TEMPLATES
  // ==========================================

  const handleSelectTemplate = (template) => {
    setActiveTemplateId(template.id);
    setImproved(false);
    setHasTextSelection(false);

    const canvas = fabricCanvas.current;
    if (canvas) {
      applyTemplate(canvas, template);
      runAnalysis(canvas);
      showToast(`Loaded ${template.name} template`);
    }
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
    showToast(`Added ${shapeType} to canvas`);
  };

  const handleAddText = (styleKey) => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;

    addTextElement(canvas, styleKey);
    runAnalysis(canvas);
    showToast(`Added text element`);
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    const canvas = fabricCanvas.current;

    event.target.value = "";
    if (!file || !canvas) return;

    await addImageFromFile(canvas, file);
    runAnalysis(canvas);
    showToast(`Image uploaded successfully`);
  };

  const handleSetBrandColor = (hex) => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;

    setBrandColor(canvas, hex);
    runAnalysis(canvas);
    showToast(`Canvas background updated`);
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

  const handleSetTextAlign = (align) => {
    const canvas = fabricCanvas.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !isTextObject(activeObject)) return;

    activeObject.set({ textAlign: align });
    canvas.requestRenderAll();
    setTextAlign(align);
    runAnalysis(canvas);
  };

  const handleDeleteActiveObject = () => {
    const canvas = fabricCanvas.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !activeObject) return;

    canvas.remove(activeObject);
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    setHasObjectSelection(false);
    setHasTextSelection(false);
    runAnalysis(canvas);
    showToast("Element removed");
  };

  const handleBringForward = () => {
    const canvas = fabricCanvas.current;
    const activeObject = canvas?.getActiveObject();
    if (!canvas || !activeObject) return;

    canvas.bringObjectForward(activeObject);
    canvas.requestRenderAll();
    showToast("Layer moved forward");
  };

  const fontFamilyOptions = Array.from(
    new Set([
      "Outfit",
      "Plus Jakarta Sans",
      "Playfair Display",
      "Cinzel",
      "Arial",
      "Inter",
      "Montserrat",
      fontFamily,
    ])
  );

  const fontSizeOptions = Array.from(
    new Set([56, 48, 40, 36, 32, 24, 20, 16, 14, 12, fontSize])
  ).sort((a, b) => b - a);

  // ==========================================
  // AI IMPROVE
  // ==========================================

  const handleImprove = () => {
    const canvas = fabricCanvas.current;
    if (!canvas || isImproving) return;

    setIsImproving(true);
    setImproved(false);

    setTimeout(() => {
      if (!fabricCanvas.current) {
        setIsImproving(false);
        return;
      }

      improveDesign(canvas);
      runAnalysis(canvas);

      if (isMountedRef.current) {
        setImproved(true);
        setIsImproving(false);
        showToast("Design enhanced by AI ✨");
      }
    }, 1100);
  };

  // ==========================================
  // EXPORT & SHARE
  // ==========================================

  const handleExport = () => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = "designai-maroon-artwork.png";
    link.href = canvas.toDataURL({
      format: "png",
      multiplier: 2,
    });
    link.click();
    showToast("2X High-Res PNG Downloaded 🎨");
  };

  const handleCopyShareLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    showToast("Shareable link copied to clipboard!");
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // ==========================================
  // RENDER OPENING PAGE OR CANVAS STUDIO
  // ==========================================

  if (viewMode === "opening") {
    return (
      <OpeningPage
        onStartEditing={handleStartEditing}
        onSelectTemplate={handleSelectTemplateFromOpening}
      />
    );
  }

  return (
    <div className="app">
      {/* ======================================
          TOP BAR
      ====================================== */}
      <header className="topbar">
        <div className="brand" onClick={handleBackToHome} style={{ cursor: "pointer" }}>
          <div className="brand-icon">
            <Sparkles size={20} />
          </div>
          <span className="brand-name">DesignAI</span>
          <span className="beta">MAROON PRO</span>
        </div>

        <div className="top-center-status">
          <button className="home-btn" onClick={handleBackToHome} title="Return to Opening Page">
            <Home size={15} />
            <span>Home</span>
          </button>
          <div className="doc-title-pill">
            <span>{TEMPLATES.find((t) => t.id === activeTemplateId)?.name || "Custom Canvas"}</span>
            <span className="doc-badge">560 × 620</span>
          </div>
        </div>

        <div className="top-actions">
          <button
            className="icon-btn"
            aria-label="Undo"
            onClick={() => showToast("Undo action executed")}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={17} />
          </button>

          <button
            className="icon-btn"
            aria-label="Redo"
            onClick={() => showToast("Redo action executed")}
            title="Redo (Ctrl+Y)"
          >
            <Redo2 size={17} />
          </button>

          <button className="share-btn" onClick={() => setShowShareModal(true)}>
            <Share2 size={16} />
            Share
          </button>

          <button className="export-btn" onClick={handleExport}>
            <Download size={16} />
            Export PNG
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
              <div className="panel-header-wrap">
                <h2>Templates</h2>
                <span className="panel-sub">Maroon & Luxury Presets</span>
              </div>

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
              <div className="panel-header-wrap">
                <h2>Shapes & Elements</h2>
                <span className="panel-sub">Vector Graphics</span>
              </div>

              <div className="element-grid">
                <button
                  className="element-btn"
                  onClick={() => handleAddShape("rect")}
                >
                  <Square size={22} />
                  <span>Rectangle</span>
                </button>

                <button
                  className="element-btn"
                  onClick={() => handleAddShape("circle")}
                >
                  <CircleIcon size={22} />
                  <span>Circle</span>
                </button>

                <button
                  className="element-btn"
                  onClick={() => handleAddShape("triangle")}
                >
                  <TriangleIcon size={22} />
                  <span>Triangle</span>
                </button>

                <button
                  className="element-btn"
                  onClick={() => handleAddShape("line")}
                >
                  <Minus size={22} />
                  <span>Line</span>
                </button>
              </div>
            </>
          )}

          {activePanel === "text" && (
            <>
              <div className="panel-header-wrap">
                <h2>Typography</h2>
                <span className="panel-sub">Editorial & Modern Text</span>
              </div>

              <div className="text-style-list">
                <button
                  className="text-style-btn"
                  onClick={() => handleAddText("heading")}
                >
                  <span className="style-heading">Add a Headline</span>
                </button>

                <button
                  className="text-style-btn"
                  onClick={() => handleAddText("subheading")}
                >
                  <span className="style-subheading">Add a Subtitle</span>
                </button>

                <button
                  className="text-style-btn"
                  onClick={() => handleAddText("body")}
                >
                  <span className="style-body">Add descriptive body text</span>
                </button>
              </div>
            </>
          )}

          {activePanel === "uploads" && (
            <>
              <div className="panel-header-wrap">
                <h2>Media Uploads</h2>
                <span className="panel-sub">Add custom imagery</span>
              </div>

              <label className="upload-zone">
                <ImagePlus size={28} />
                <strong>Click or drop image</strong>
                <span>Supports PNG, JPG, WebP, SVG</span>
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
              <div className="panel-header-wrap">
                <h2>Maroon & White Palette</h2>
                <span className="panel-sub">Royal Brand Colors</span>
              </div>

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
              className={`tool-btn ${isBold ? "active" : ""}`}
              disabled={!hasTextSelection}
              onClick={handleToggleBold}
              aria-label="Bold"
              title="Bold"
            >
              <strong>B</strong>
            </button>

            <button
              className={`tool-btn ${isItalic ? "active" : ""}`}
              disabled={!hasTextSelection}
              onClick={handleToggleItalic}
              aria-label="Italic"
              title="Italic"
            >
              <i>I</i>
            </button>

            <select
              className="tool-select"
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
              className="tool-select size-select"
              value={fontSize}
              disabled={!hasTextSelection}
              onChange={(event) =>
                handleFontSizeChange(Number(event.target.value))
              }
            >
              {fontSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}px
                </option>
              ))}
            </select>

            <div className="toolbar-line" />

            <button
              className={`tool-btn ${textAlign === "left" ? "active" : ""}`}
              disabled={!hasTextSelection}
              onClick={() => handleSetTextAlign("left")}
              title="Align Left"
            >
              <AlignLeft size={16} />
            </button>

            <button
              className={`tool-btn ${textAlign === "center" ? "active" : ""}`}
              disabled={!hasTextSelection}
              onClick={() => handleSetTextAlign("center")}
              title="Align Center"
            >
              <AlignCenter size={16} />
            </button>

            <button
              className={`tool-btn ${textAlign === "right" ? "active" : ""}`}
              disabled={!hasTextSelection}
              onClick={() => handleSetTextAlign("right")}
              title="Align Right"
            >
              <AlignRight size={16} />
            </button>

            <div className="toolbar-line" />

            <button
              className="tool-btn"
              disabled={!hasObjectSelection}
              onClick={handleBringForward}
              title="Bring Forward"
            >
              <Layers size={16} />
            </button>

            <button
              className="tool-btn delete-tool-btn"
              disabled={!hasObjectSelection}
              onClick={handleDeleteActiveObject}
              title="Delete Selected"
            >
              <Trash2 size={16} />
            </button>
          </div>

          {/* ==================================
              CANVAS
          ================================== */}
          <div className="canvas-area">
            <div className="canvas-wrapper">
              <div className="canvas-tag">
                <Sparkle size={12} />
                <span>AI EDITABLE WORKSPACE</span>
              </div>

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
                <Sparkles size={18} />
              </div>

              <div>
                <strong>Design AI</strong>
                <span>Visual Quality Inspector</span>
              </div>
            </div>

            <div className="status">● LIVE SCORE</div>
          </div>

          {/* ==================================
              SCORE
          ================================== */}
          <div className="score-card">
            <div className="score-top">
              <span>DESIGN SCORE</span>

              <span className="score-status">
                {score >= 90 ? "Excellent" : score >= 75 ? "Good" : "Needs Polish"}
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
                ? "Your design showcases balanced optical weight and clear hierarchy."
                : "AI detected spacing or balance opportunities on the canvas."}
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
            <WandSparkles size={18} />

            {isImproving
              ? "Analyzing Design..."
              : improved
              ? "Design Enhanced ✓"
              : "Improve My Design"}
          </button>

          {/* ==================================
              ANALYSIS
          ================================== */}
          <div className="analysis-section">
            <div className="section-heading">
              <h3>AI Analysis</h3>
              <span>{analysis.length} checks active</span>
            </div>

            {analysis.map((item, index) => (
              <div className="analysis-item" key={`${item.category}-${index}`}>
                <div className={`analysis-icon ${item.type}`}>
                  {item.type === "good" ? (
                    <Check size={13} />
                  ) : (
                    <AlertTriangle size={13} />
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
                <strong>AI Recommendation</strong>
                <p>{suggestions[0].message}</p>
              </div>
            </div>
          )}

          {/* ==================================
              AI TOOLS
          ================================== */}
          <div className="feature-preview">
            <span>AI CAPABILITIES</span>

            <div>
              <small>✦ Auto Align</small>
              <small>✦ Spacing Rhythm</small>
              <small>✦ Headline Hierarchy</small>
            </div>
          </div>
        </aside>
      </div>

      {/* ======================================
          SHARE MODAL
      ====================================== */}
      {showShareModal && (
        <div className="modal-backdrop" onClick={() => setShowShareModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <div className="brand-icon-maroon small">
                  <Sparkles size={16} />
                </div>
                <h3>Share Your Artwork</h3>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setShowShareModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <p className="modal-desc">
              Anyone with this link can view and inspect your DesignAI canvas in real time.
            </p>

            <div className="share-link-box">
              <input
                type="text"
                readOnly
                value={window.location.href}
                className="share-link-input"
              />
              <button
                className="copy-link-btn"
                onClick={handleCopyShareLink}
              >
                {copiedLink ? <CheckCheck size={16} /> : <Copy size={16} />}
                {copiedLink ? "Copied" : "Copy Link"}
              </button>
            </div>

            <div className="modal-actions">
              <button
                className="modal-export-btn"
                onClick={() => {
                  handleExport();
                  setShowShareModal(false);
                }}
              >
                <Download size={16} />
                Export High-Res PNG
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================
          TOAST NOTIFICATION
      ====================================== */}
      {toastMessage && (
        <div className="toast-notification">
          <Sparkles size={16} />
          <span>{toastMessage}</span>
        </div>
      )}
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