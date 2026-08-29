import {
  Sparkles,
  ArrowRight,
  LayoutTemplate,
  WandSparkles,
  Palette,
  Download,
  CheckCircle2,
  Zap,
  ShieldCheck,
} from "lucide-react";
import { TEMPLATES } from "../utils/templates";

export default function OpeningPage({ onStartEditing, onSelectTemplate }) {
  return (
    <div className="opening-page">
      {/* Background Decorative Gradients & Glows */}
      <div className="opening-bg-glow glow-top" />
      <div className="opening-bg-glow glow-bottom" />

      {/* Navigation Header */}
      <header className="opening-nav">
        <div className="opening-brand">
          <div className="brand-icon-maroon">
            <Sparkles size={22} />
          </div>
          <span className="brand-title">DesignAI</span>
          <span className="brand-badge">STUDIO PRO</span>
        </div>

        <div className="opening-nav-actions">
          <button
            className="opening-btn-secondary"
            onClick={() => {
              const el = document.getElementById("templates-section");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <LayoutTemplate size={16} />
            Explore Templates
          </button>
          <button
            className="opening-btn-primary"
            onClick={() => onStartEditing()}
          >
            Open Studio
            <ArrowRight size={16} />
          </button>
        </div>
      </header>

      {/* Main Hero Content */}
      <main className="opening-main">
        <div className="hero-section">
          <div className="hero-pill">
            <Sparkles size={14} className="sparkle-anim" />
            <span>Next-Gen Visual Design Assistant</span>
            <span className="pill-dot" />
            <span className="pill-live">Real-Time AI Canvas</span>
          </div>

          <h1 className="hero-title">
            Create Extraordinary Designs with <br />
            <span className="hero-gradient-text">Maroon Elegance</span> & AI Intelligence
          </h1>

          <p className="hero-description">
            Meet <strong>DesignAI</strong> — your all-in-one graphic design studio equipped with
            live layout analysis, real-time visual scoring, 1-click intelligent alignment, and
            luxury typography.
          </p>

          <div className="hero-cta-group">
            <button
              className="hero-start-btn"
              onClick={() => onStartEditing()}
            >
              <WandSparkles size={20} />
              <span>Start Designing Free</span>
              <ArrowRight size={18} />
            </button>
            <button
              className="hero-template-btn"
              onClick={() => {
                const el = document.getElementById("templates-section");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <LayoutTemplate size={18} />
              <span>Browse 4 Starter Presets</span>
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="hero-stats">
            <div className="stat-card">
              <div className="stat-icon"><Zap size={18} /></div>
              <div>
                <strong>Instant</strong>
                <span>Fabric.js Vector Canvas</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><ShieldCheck size={18} /></div>
              <div>
                <strong>Live AI</strong>
                <span>Balance & Spacing Checks</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><Download size={18} /></div>
              <div>
                <strong>2X Ultra HD</strong>
                <span>Crystal PNG Exports</span>
              </div>
            </div>
          </div>
        </div>

        {/* Template Starter Section */}
        <section className="starter-templates-section" id="templates-section">
          <div className="section-header-center">
            <div className="section-eyebrow">READY-TO-USE PRESETS</div>
            <h2>Jump Right Into A Canvas</h2>
            <p>Pick a template below to immediately launch the DesignAI canvas editor.</p>
          </div>

          <div className="starter-grid">
            {TEMPLATES.map((tmpl) => (
              <div
                key={tmpl.id}
                className="starter-card"
                onClick={() => {
                  if (onSelectTemplate) {
                    onSelectTemplate(tmpl);
                  } else {
                    onStartEditing();
                  }
                }}
              >
                <div className={`starter-preview ${tmpl.type}`}>
                  <div className="starter-preview-badge">✦ {tmpl.name}</div>
                  <div className="preview-shape-1" />
                  <div className="preview-shape-2" />
                  <div className="starter-hover-overlay">
                    <span className="starter-open-pill">
                      Edit Template <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
                <div className="starter-info">
                  <h3>{tmpl.name} Template</h3>
                  <p>Customizable typography, shapes & brand maroon elements.</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features Showcase Section */}
        <section className="features-showcase-section">
          <div className="section-header-center">
            <div className="section-eyebrow">INTELLIGENT CAPABILITIES</div>
            <h2>Why Creators Choose DesignAI</h2>
            <p>Everything you need to craft high-impact banners, social media posts, and pitch decks.</p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <WandSparkles size={24} />
              </div>
              <h3>1-Click AI Auto-Enhance</h3>
              <p>
                Fix awkward spacing, misaligned typography, and visual hierarchy issues instantly with our smart layout engine.
              </p>
              <ul className="feature-bullets">
                <li><CheckCircle2 size={15} /> Automatic vertical spacing rhythm</li>
                <li><CheckCircle2 size={15} /> Snap-to-left optical alignment</li>
                <li><CheckCircle2 size={15} /> Headline hierarchy boost</li>
              </ul>
            </div>

            <div className="feature-card highlighted-feature">
              <div className="feature-icon-wrapper">
                <Sparkles size={24} />
              </div>
              <div className="highlight-tag">LIVE AI</div>
              <h3>Real-Time Design Score</h3>
              <p>
                Get live scores out of 100 as you move objects around the canvas. Catch common design flaws before exporting.
              </p>
              <ul className="feature-bullets">
                <li><CheckCircle2 size={15} /> Spacing & margin collision detection</li>
                <li><CheckCircle2 size={15} /> Center-of-gravity balance assessment</li>
                <li><CheckCircle2 size={15} /> Instant actionable fix suggestions</li>
              </ul>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <Palette size={24} />
              </div>
              <h3>Maroon & White Luxury Palette</h3>
              <p>
                Curated royal maroon, rose gold, velvet ruby, champagne ivory, and crisp white swatches for brand consistency.
              </p>
              <ul className="feature-bullets">
                <li><CheckCircle2 size={15} /> 1-Click background palette swatches</li>
                <li><CheckCircle2 size={15} /> Rich typography styling & weights</li>
                <li><CheckCircle2 size={15} /> Seamless custom image uploads</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="bottom-cta-banner">
          <div className="cta-banner-content">
            <h2>Ready to design your next masterpiece?</h2>
            <p>Launch DesignAI now — full canvas power directly in your browser.</p>
            <button
              className="hero-start-btn"
              onClick={() => onStartEditing()}
            >
              <Sparkles size={18} />
              <span>Open DesignAI Studio</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="opening-footer">
        <div className="footer-content">
          <div className="opening-brand">
            <div className="brand-icon-maroon small">
              <Sparkles size={16} />
            </div>
            <span className="brand-title">DesignAI Studio</span>
          </div>
          <p>© 2026 DesignAI. AI-Powered Visual Design Engine. Maroon & White Edition.</p>
        </div>
      </footer>
    </div>
  );
}
