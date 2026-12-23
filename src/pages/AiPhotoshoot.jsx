import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CheckIcon,
  DownloadIcon,
  ShieldLockIcon,
  SparklesIcon,
  UploadIcon,
} from "../components/Icons";
import { JEWELLERY_PRODUCTS } from "../data/jewelleryCatalog";
import {
  AI_MODELS,
  APPEARANCE_OPTIONS,
  BACKGROUND_OPTIONS,
  checkAiServiceHealth,
  DESIGN_LOCK_GUARANTEES,
  generateAiPhotoshoot,
  PHOTOGRAPHY_STYLES,
  POSE_OPTIONS,
} from "../services/aiService";

const HISTORY_KEY = "aurelia_photoshoot_history_v1";

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function AiPhotoshoot() {
  const [params] = useSearchParams();
  const initialProductId = params.get("productId");
  const prefilled = JEWELLERY_PRODUCTS.find((p) => p.id === initialProductId) || JEWELLERY_PRODUCTS[1];

  const fileInputRef = useRef(null);
  const [jewelleryFile, setJewelleryFile] = useState(null);
  const [jewelleryDataUrl, setJewelleryDataUrl] = useState(prefilled.imageUrl);
  const [jewelleryName, setJewelleryName] = useState(prefilled.name);

  const [modelId, setModelId] = useState(AI_MODELS[0].id);
  const [poseId, setPoseId] = useState(POSE_OPTIONS[0].id);
  const [appearanceId, setAppearanceId] = useState(APPEARANCE_OPTIONS[0].id);
  const [backgroundId, setBackgroundId] = useState(BACKGROUND_OPTIONS[0].id);
  const [styleId, setStyleId] = useState(PHOTOGRAPHY_STYLES[0].id);

  const [placement, setPlacement] = useState(AI_MODELS[0].anchor);
  const [rotation, setRotation] = useState(0);
  const [removeWhiteBg, setRemoveWhiteBg] = useState(true);

  const [aiStatus, setAiStatus] = useState({ checked: false, online: false, endpoint: "" });
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState(loadHistory);

  useEffect(() => {
    let cancelled = false;
    checkAiServiceHealth().then((health) => {
      if (!cancelled) setAiStatus({ checked: true, ...health });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedModel = AI_MODELS.find((m) => m.id === modelId) || AI_MODELS[0];
  const selectedPose = POSE_OPTIONS.find((p) => p.id === poseId) || POSE_OPTIONS[0];
  const selectedAppearance =
    APPEARANCE_OPTIONS.find((a) => a.id === appearanceId) || APPEARANCE_OPTIONS[0];
  const selectedBackground =
    BACKGROUND_OPTIONS.find((b) => b.id === backgroundId) || BACKGROUND_OPTIONS[0];
  const selectedStyle =
    PHOTOGRAPHY_STYLES.find((s) => s.id === styleId) || PHOTOGRAPHY_STYLES[0];

  function handleFileChange(file) {
    if (!file) return;
    setError("");
    setJewelleryFile(file);
    setJewelleryName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setJewelleryDataUrl(String(reader.result));
      setResult(null);
    };
    reader.readAsDataURL(file);
  }

  function selectModel(model) {
    setModelId(model.id);
    setPlacement(model.anchor);
    setRotation(0);
  }

  async function handleGenerate() {
    if (!jewelleryDataUrl) {
      setError("Please upload a jewellery photograph or select a sample piece first.");
      return;
    }
    setGenerating(true);
    setError("");
    try {
      const output = await generateAiPhotoshoot({
        jewelleryFile,
        jewelleryDataUrl,
        model: selectedModel,
        pose: selectedPose,
        appearance: selectedAppearance,
        background: selectedBackground,
        style: selectedStyle,
        placement: { ...placement, rotation },
        removeWhiteBg,
      });
      setResult(output);

      const entry = {
        id: `ps-${Date.now()}`,
        jewelleryName,
        modelName: selectedModel.name,
        backgroundLabel: selectedBackground.label,
        mode: output.mode,
        imageUrl: output.imageUrl,
        createdAt: new Date().toISOString(),
      };
      const updated = [entry, ...history].slice(0, 6);
      setHistory(updated);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      } catch {
        // ignore quota errors
      }
    } catch (e) {
      setError(e.message || "Failed to render photoshoot preview.");
    } finally {
      setGenerating(false);
    }
  }

  function handleDownload() {
    if (!result?.imageUrl) return;
    const link = document.createElement("a");
    link.href = result.imageUrl;
    link.download = `aurelia-photoshoot-${Date.now()}.png`;
    link.click();
  }

  return (
    <div>
      <section className="lux-studio-banner">
        <div className="lux-container">
          <span className="lux-eyebrow" style={{ color: "var(--gold-light)" }}>
            <SparklesIcon size={14} /> Seller AI Photography Studio
          </span>
          <h1>AI Jewellery Photoshoot Workspace</h1>
          <p style={{ color: "#cfc6b8", maxWidth: 680, margin: 0 }}>
            Upload an authentic piece from your workshop and stage it on editorial models with
            curated studio lighting—while locking every stone, prong, engraving, and metal hue
            exactly as photographed.
          </p>
        </div>
      </section>

      <div className="lux-container" style={{ paddingTop: 24, paddingBottom: 48 }}>
        {aiStatus.checked && (
          <div className="lux-sim-notice" style={{ marginBottom: 20 }}>
            {aiStatus.online ? (
              <>
                <strong>Python FastAPI AI Service Connected</strong> ({aiStatus.endpoint}) —
                Generations run via your live AI backend with strict pixel-preservation locks.
              </>
            ) : (
              <>
                <strong>Local Compositor Simulation Mode</strong> — Python FastAPI AI service (
                <code>{aiStatus.endpoint}</code>) is currently offline. Previews below composite your{" "}
                <strong>exact untouched jewellery pixels</strong> onto the selected model and
                backdrop via local HTML5 Canvas so you can inspect alignment and export PNG previews
                without altering the jewellery.
              </>
            )}
          </div>
        )}

        <div className="lux-studio-grid">
          {/* Controls Column */}
          <div style={{ display: "grid", gap: 18 }}>
            <div className="lux-panel">
              <span className="lux-step-label">1. Upload Original Jewellery Photo</span>
              <div
                className="lux-dropzone"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileChange(e.dataTransfer.files?.[0]);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                />
                <UploadIcon size={22} />
                <p style={{ margin: "8px 0 4px", fontWeight: 600 }}>
                  Drop jewellery photo or click to upload
                </p>
                <span className="muted small">PNG, JPG, or WEBP · High-res macro recommended</span>
              </div>

              <div style={{ marginTop: 14 }}>
                <span className="muted small" style={{ display: "block", marginBottom: 8 }}>
                  Or test with a workshop piece:
                </span>
                <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
                  {JEWELLERY_PRODUCTS.slice(0, 5).map((p) => (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => {
                        setJewelleryFile(null);
                        setJewelleryDataUrl(p.imageUrl);
                        setJewelleryName(p.name);
                        setResult(null);
                      }}
                      style={{
                        flexShrink: 0,
                        width: 58,
                        height: 58,
                        padding: 0,
                        borderRadius: 6,
                        overflow: "hidden",
                        border:
                          jewelleryDataUrl === p.imageUrl
                            ? "2px solid var(--gold)"
                            : "1px solid var(--border-lux)",
                        cursor: "pointer",
                      }}
                      title={p.name}
                    >
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lux-panel">
              <span className="lux-step-label">2. Select AI Model</span>
              <div className="lux-option-grid">
                {AI_MODELS.map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    className={`lux-option-card ${modelId === m.id ? "is-selected" : ""}`}
                    onClick={() => selectModel(m)}
                  >
                    <img src={m.image} alt={m.name} />
                    <span>{m.name.split("—")[0].trim()}</span>
                  </button>
                ))}
              </div>
              <p className="muted small" style={{ margin: "10px 0 0" }}>
                <strong>{selectedModel.name}</strong> · {selectedModel.tone} ({selectedModel.focus})
              </p>
            </div>

            <div className="lux-panel" style={{ display: "grid", gap: 12 }}>
              <span className="lux-step-label">3. Pose, Appearance &amp; Studio Environment</span>

              <label className="small" style={{ fontWeight: 600 }}>
                Model Pose
                <select
                  value={poseId}
                  onChange={(e) => setPoseId(e.target.value)}
                  style={{
                    width: "100%",
                    marginTop: 5,
                    padding: "9px 10px",
                    border: "1px solid var(--border-lux)",
                    borderRadius: 4,
                  }}
                >
                  {POSE_OPTIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="small" style={{ fontWeight: 600 }}>
                Styling &amp; Appearance
                <select
                  value={appearanceId}
                  onChange={(e) => setAppearanceId(e.target.value)}
                  style={{
                    width: "100%",
                    marginTop: 5,
                    padding: "9px 10px",
                    border: "1px solid var(--border-lux)",
                    borderRadius: 4,
                  }}
                >
                  {APPEARANCE_OPTIONS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="small" style={{ fontWeight: 600 }}>
                Studio Background &amp; Lighting
                <select
                  value={backgroundId}
                  onChange={(e) => setBackgroundId(e.target.value)}
                  style={{
                    width: "100%",
                    marginTop: 5,
                    padding: "9px 10px",
                    border: "1px solid var(--border-lux)",
                    borderRadius: 4,
                  }}
                >
                  {BACKGROUND_OPTIONS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label} — {b.style}
                    </option>
                  ))}
                </select>
              </label>

              <label className="small" style={{ fontWeight: 600 }}>
                Photography Style
                <select
                  value={styleId}
                  onChange={(e) => setStyleId(e.target.value)}
                  style={{
                    width: "100%",
                    marginTop: 5,
                    padding: "9px 10px",
                    border: "1px solid var(--border-lux)",
                    borderRadius: 4,
                  }}
                >
                  {PHOTOGRAPHY_STYLES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="lux-integrity-box">
              <h4>
                <ShieldLockIcon size={16} /> Exact Design Preservation Lock
              </h4>
              <ul className="lux-integrity-list">
                {DESIGN_LOCK_GUARANTEES.map((item) => (
                  <li key={item}>
                    <CheckIcon size={13} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Preview & Output Column */}
          <div style={{ display: "grid", gap: 18 }}>
            <div className="lux-panel">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 16,
                }}
              >
                <div>
                  <span className="lux-step-label" style={{ marginBottom: 2 }}>
                    4. Studio Stage &amp; Placement Controls
                  </span>
                  <strong style={{ fontSize: 16 }}>{jewelleryName}</strong>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    type="button"
                    className="lux-btn lux-btn-primary"
                    onClick={handleGenerate}
                    disabled={generating}
                  >
                    <SparklesIcon size={15} />
                    {generating ? "Generating Studio Shot…" : "Generate Model Photoshoot"}
                  </button>
                  {result?.imageUrl && (
                    <button type="button" className="lux-btn lux-btn-gold" onClick={handleDownload}>
                      <DownloadIcon size={15} /> Download PNG
                    </button>
                  )}
                </div>
              </div>

              {error && <p className="error">{error}</p>}

              {/* Side-by-side Input Reference & Output Stage */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 18,
                  alignItems: "start",
                }}
              >
                <div
                  style={{
                    background: "var(--ivory)",
                    border: "1px solid var(--border-lux)",
                    borderRadius: 10,
                    padding: 12,
                  }}
                >
                  <span className="lux-step-label">Locked Original Input</span>
                  <div
                    style={{
                      aspectRatio: "1 / 1",
                      background: "#fff",
                      borderRadius: 6,
                      overflow: "hidden",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <img
                      src={jewelleryDataUrl}
                      alt="Original Jewellery Input"
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </div>
                  <p className="muted small" style={{ marginTop: 8, marginBottom: 0 }}>
                    Pixels locked: shape, stones, metal hue &amp; engravings cannot be altered.
                  </p>
                </div>

                <div className="lux-canvas-stage">
                  {result?.imageUrl ? (
                    <img src={result.imageUrl} alt="Generated AI Jewellery Photoshoot" />
                  ) : (
                    <div style={{ textAlign: "center", padding: 36, maxWidth: 380 }}>
                      <img
                        src={selectedModel.image}
                        alt={selectedModel.name}
                        style={{
                          width: 210,
                          margin: "0 auto 16px",
                          borderRadius: 10,
                          border: "1px solid var(--border-lux)",
                        }}
                      />
                      <p style={{ margin: "0 0 6px", fontWeight: 600 }}>
                        Ready to Stage on {selectedModel.name.split("—")[0]}
                      </p>
                      <span className="muted small">
                        Click “Generate Model Photoshoot” to composite your untouched jewellery
                        with {selectedBackground.label} lighting.
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Placement Fine-Tuning */}
              <div
                style={{
                  marginTop: 18,
                  paddingTop: 16,
                  borderTop: "1px solid var(--border-subtle)",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                  gap: 14,
                  alignItems: "center",
                }}
              >
                <label className="small">
                  Horizontal ({Math.round(placement.x * 100)}%)
                  <input
                    type="range"
                    min="0.15"
                    max="0.85"
                    step="0.01"
                    value={placement.x}
                    onChange={(e) => setPlacement((p) => ({ ...p, x: Number(e.target.value) }))}
                    style={{ width: "100%" }}
                  />
                </label>
                <label className="small">
                  Vertical ({Math.round(placement.y * 100)}%)
                  <input
                    type="range"
                    min="0.15"
                    max="0.88"
                    step="0.01"
                    value={placement.y}
                    onChange={(e) => setPlacement((p) => ({ ...p, y: Number(e.target.value) }))}
                    style={{ width: "100%" }}
                  />
                </label>
                <label className="small">
                  Scale ({Math.round(placement.scale * 100)}%)
                  <input
                    type="range"
                    min="0.1"
                    max="0.65"
                    step="0.01"
                    value={placement.scale}
                    onChange={(e) =>
                      setPlacement((p) => ({ ...p, scale: Number(e.target.value) }))
                    }
                    style={{ width: "100%" }}
                  />
                </label>
                <label className="small">
                  Angle ({rotation}°)
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    step="1"
                    value={rotation}
                    onChange={(e) => setRotation(Number(e.target.value))}
                    style={{ width: "100%" }}
                  />
                </label>
                <label className="small" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={removeWhiteBg}
                    onChange={(e) => setRemoveWhiteBg(e.target.checked)}
                  />
                  Clean white backdrop
                </label>
              </div>
            </div>

            {history.length > 0 && (
              <div className="lux-panel">
                <span className="lux-step-label">Recent Studio Renders</span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
                  {history.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        border: "1px solid var(--border-lux)",
                        borderRadius: 8,
                        overflow: "hidden",
                        background: "var(--ivory)",
                      }}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.jewelleryName}
                        style={{ width: "100%", aspectRatio: "4 / 5", objectFit: "cover" }}
                      />
                      <div style={{ padding: 8 }}>
                        <div className="small" style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {item.jewelleryName}
                        </div>
                        <div className="muted" style={{ fontSize: 10 }}>
                          {item.backgroundLabel}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
