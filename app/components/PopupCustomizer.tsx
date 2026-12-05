import { useState } from "react";
import {
  ANIMATION_STYLE_OPTIONS,
  FONT_WEIGHT_OPTIONS,
  type AnimationStyle,
  type PopupSettings,
  type ShowFrequency,
} from "../types/popup-settings";

type TabId = "content" | "colors" | "typography" | "layout";

interface PopupCustomizerProps {
  settings: PopupSettings;
  onChange: (next: PopupSettings) => void;
  onSave: () => void;
  onReset: () => void;
  isSaving: boolean;
  themeEditorUrl: string;
}

const cardStyle: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  padding: "20px",
  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "13px",
  fontWeight: 600,
  color: "#374151",
  marginBottom: "6px",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "8px 10px",
  borderRadius: "8px",
  border: "1px solid #d1d5db",
  fontSize: "14px",
  color: "#111827",
  background: "#ffffff",
};

function ColorControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "38px",
            height: "36px",
            padding: "2px",
            borderRadius: "8px",
            border: "1px solid #d1d5db",
            background: "#ffffff",
            cursor: "pointer",
          }}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ ...inputStyle, fontFamily: "monospace" }}
        />
      </div>
    </div>
  );
}

function RangeControl({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "px",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "6px",
        }}
      >
        <label style={{ ...labelStyle, marginBottom: 0 }}>{label}</label>
        <span style={{ fontSize: "12px", color: "#6b7280", fontWeight: 600 }}>
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: "100%", cursor: "pointer" }}
      />
    </div>
  );
}

function WeightSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={inputStyle}
      >
        {FONT_WEIGHT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function hexToRgba(hex: string, opacity: number): string {
  if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) return `rgba(0,0,0,${opacity})`;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export function PopupCustomizer({
  settings,
  onChange,
  onSave,
  onReset,
  isSaving,
  themeEditorUrl,
}: PopupCustomizerProps) {
  const [activeTab, setActiveTab] = useState<TabId>("content");
  const [previewSuccess, setPreviewSuccess] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const update = <K extends keyof PopupSettings>(
    key: K,
    value: PopupSettings[K],
  ) => {
    onChange({ ...settings, [key]: value });
  };

  const replayAnimation = () => {
    setAnimKey((k) => k + 1);
  };

  const handleCopyPreview = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(settings.discountCode);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: "content", label: "Content" },
    { id: "colors", label: "Colors" },
    { id: "typography", label: "Typography" },
    { id: "layout", label: "Layout, Timing & Animation" },
  ];

  const animationNameMap: Record<AnimationStyle, string> = {
    "fade-scale": "npPreviewFadeScale",
    "slide-up": "npPreviewSlideUp",
    "slide-down": "npPreviewSlideDown",
    bounce: "npPreviewBounce",
  };

  const animationTiming =
    settings.animationStyle === "bounce"
      ? "cubic-bezier(0.34, 1.56, 0.64, 1)"
      : "cubic-bezier(0.16, 1, 0.3, 1)";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <style>{`
        @keyframes npPreviewFadeScale {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes npPreviewSlideUp {
          from { opacity: 0; transform: translateY(32px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes npPreviewSlideDown {
          from { opacity: 0; transform: translateY(-32px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes npPreviewBounce {
          from { opacity: 0; transform: scale(0.82); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes npPreviewSuccessIn {
          from { opacity: 0; transform: translateY(10px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes npPreviewStroke {
          100% { stroke-dashoffset: 0; }
        }
        .np-studio-btn {
          transition: transform 150ms ease, opacity 150ms ease, box-shadow 150ms ease;
        }
        .np-studio-btn:hover {
          transform: translateY(-1px);
          opacity: 0.94;
        }
        .np-studio-btn:active {
          transform: translateY(0) scale(0.98);
        }
      `}</style>

      {/* Theme Activation Banner */}
      <div
        style={{
          ...cardStyle,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          background: "#f8fafc",
        }}
      >
        <div>
          <div style={{ fontSize: "15px", fontWeight: 700, color: "#111827" }}>
            Theme App Embed
          </div>
          <div style={{ fontSize: "13px", color: "#4b5563", marginTop: "2px" }}>
            Click below to open your Shopify Theme Editor and enable{" "}
            <strong>Newsletter PopUp</strong> in App Embeds.
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button
            type="button"
            className="np-studio-btn"
            onClick={() =>
              window.open(themeEditorUrl, "_blank", "noopener,noreferrer")
            }
            style={{
              padding: "9px 16px",
              borderRadius: "8px",
              border: "none",
              background: "#008060",
              color: "#ffffff",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Select &amp; Enable in Theme
          </button>
          <button
            type="button"
            className="np-studio-btn"
            onClick={onReset}
            style={{
              padding: "9px 14px",
              borderRadius: "8px",
              border: "1px solid #d1d5db",
              background: "#ffffff",
              color: "#374151",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Reset Defaults
          </button>
          <button
            type="button"
            className="np-studio-btn"
            disabled={isSaving}
            onClick={onSave}
            style={{
              padding: "9px 18px",
              borderRadius: "8px",
              border: "none",
              background: isSaving ? "#6b7280" : "#111827",
              color: "#ffffff",
              fontSize: "13px",
              fontWeight: 600,
              cursor: isSaving ? "not-allowed" : "pointer",
            }}
          >
            {isSaving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>

      {/* Main Two-Column Studio */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(320px, 1fr) minmax(360px, 1.15fr)",
          gap: "20px",
          alignItems: "start",
        }}
      >
        {/* Left: Controls */}
        <div style={cardStyle}>
          <div
            style={{
              display: "flex",
              gap: "6px",
              borderBottom: "1px solid #e5e7eb",
              paddingBottom: "12px",
              marginBottom: "16px",
              flexWrap: "wrap",
            }}
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: "7px 12px",
                    borderRadius: "8px",
                    border: "none",
                    background: active ? "#111827" : "#f3f4f6",
                    color: active ? "#ffffff" : "#374151",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "background 150ms ease, color 150ms ease",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "content" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label style={labelStyle}>Heading Text</label>
                <input
                  type="text"
                  value={settings.headingText}
                  onChange={(e) => update("headingText", e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Subtitle Text</label>
                <textarea
                  rows={3}
                  value={settings.subtitleText}
                  onChange={(e) => update("subtitleText", e.target.value)}
                  style={{ ...inputStyle, resize: "vertical" }}
                />
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <div>
                  <label style={labelStyle}>Email Placeholder</label>
                  <input
                    type="text"
                    value={settings.placeholderText}
                    onChange={(e) => update("placeholderText", e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Button Text</label>
                  <input
                    type="text"
                    value={settings.buttonText}
                    onChange={(e) => update("buttonText", e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Success Message</label>
                <input
                  type="text"
                  value={settings.successMessage}
                  onChange={(e) => update("successMessage", e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>
                  Discount Code (optional, shown after signup)
                </label>
                <input
                  type="text"
                  value={settings.discountCode}
                  placeholder="e.g. WELCOME10"
                  onChange={(e) => update("discountCode", e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>
          )}

          {activeTab === "colors" && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "14px",
              }}
            >
              <ColorControl
                label="Popup Background"
                value={settings.bgColor}
                onChange={(v) => update("bgColor", v)}
              />
              <ColorControl
                label="Backdrop Overlay"
                value={settings.overlayColor}
                onChange={(v) => update("overlayColor", v)}
              />
              <ColorControl
                label="Heading Color"
                value={settings.headingColor}
                onChange={(v) => update("headingColor", v)}
              />
              <ColorControl
                label="Subtitle Color"
                value={settings.subtitleColor}
                onChange={(v) => update("subtitleColor", v)}
              />
              <ColorControl
                label="Input Background"
                value={settings.inputBgColor}
                onChange={(v) => update("inputBgColor", v)}
              />
              <ColorControl
                label="Input Text Color"
                value={settings.inputTextColor}
                onChange={(v) => update("inputTextColor", v)}
              />
              <ColorControl
                label="Input Border Color"
                value={settings.inputBorderColor}
                onChange={(v) => update("inputBorderColor", v)}
              />
              <ColorControl
                label="Close Icon Color"
                value={settings.closeColor}
                onChange={(v) => update("closeColor", v)}
              />
              <ColorControl
                label="Button Background"
                value={settings.buttonBgColor}
                onChange={(v) => update("buttonBgColor", v)}
              />
              <ColorControl
                label="Button Text Color"
                value={settings.buttonTextColor}
                onChange={(v) => update("buttonTextColor", v)}
              />
            </div>
          )}

          {activeTab === "typography" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <RangeControl
                  label="Heading Font Size"
                  value={settings.headingFontSize}
                  min={16}
                  max={44}
                  onChange={(v) => update("headingFontSize", v)}
                />
                <WeightSelect
                  label="Heading Font Weight"
                  value={settings.headingFontWeight}
                  onChange={(v) => update("headingFontWeight", v)}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <RangeControl
                  label="Subtitle Font Size"
                  value={settings.subtitleFontSize}
                  min={11}
                  max={24}
                  onChange={(v) => update("subtitleFontSize", v)}
                />
                <WeightSelect
                  label="Subtitle Font Weight"
                  value={settings.subtitleFontWeight}
                  onChange={(v) => update("subtitleFontWeight", v)}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <RangeControl
                  label="Button Font Size"
                  value={settings.buttonFontSize}
                  min={12}
                  max={22}
                  onChange={(v) => update("buttonFontSize", v)}
                />
                <WeightSelect
                  label="Button Font Weight"
                  value={settings.buttonFontWeight}
                  onChange={(v) => update("buttonFontWeight", v)}
                />
              </div>

              <RangeControl
                label="Input Font Size"
                value={settings.inputFontSize}
                min={12}
                max={20}
                onChange={(v) => update("inputFontSize", v)}
              />
            </div>
          )}

          {activeTab === "layout" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#111827",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => update("enabled", e.target.checked)}
                />
                Popup Enabled on Storefront
              </label>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <div>
                  <label style={labelStyle}>Animation Style</label>
                  <select
                    value={settings.animationStyle}
                    onChange={(e) => {
                      update(
                        "animationStyle",
                        e.target.value as AnimationStyle,
                      );
                      replayAnimation();
                    }}
                    style={inputStyle}
                  >
                    {ANIMATION_STYLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <RangeControl
                  label="Animation Speed"
                  value={settings.animationDuration}
                  min={150}
                  max={800}
                  step={25}
                  unit="ms"
                  onChange={(v) => update("animationDuration", v)}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <div>
                  <label style={labelStyle}>Max Times Per User</label>
                  <select
                    value={settings.maxViewsPerUser}
                    onChange={(e) =>
                      update("maxViewsPerUser", Number(e.target.value))
                    }
                    style={inputStyle}
                  >
                    <option value={1}>1 time total</option>
                    <option value={2}>2 times total</option>
                    <option value={3}>3 times total</option>
                    <option value={5}>5 times total</option>
                    <option value={10}>10 times total</option>
                    <option value={0}>Unlimited</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Show Frequency</label>
                  <select
                    value={settings.frequency}
                    onChange={(e) =>
                      update("frequency", e.target.value as ShowFrequency)
                    }
                    style={inputStyle}
                  >
                    <option value="session">Once per session</option>
                    <option value="day">Once per day (24h)</option>
                    <option value="week">Once every 7 days</option>
                    <option value="month">Once every 30 days</option>
                    <option value="always">Every page load</option>
                  </select>
                </div>
              </div>

              <RangeControl
                label="Show Delay"
                value={settings.delaySeconds}
                min={0}
                max={30}
                unit="s"
                onChange={(v) => update("delaySeconds", v)}
              />
              <RangeControl
                label="Backdrop Overlay Opacity"
                value={settings.overlayOpacity}
                min={0}
                max={0.95}
                step={0.05}
                unit=""
                onChange={(v) => update("overlayOpacity", v)}
              />
              <RangeControl
                label="Popup Max Width"
                value={settings.maxWidth}
                min={320}
                max={640}
                step={10}
                onChange={(v) => update("maxWidth", v)}
              />
              <RangeControl
                label="Popup Border Radius"
                value={settings.borderRadius}
                min={0}
                max={32}
                onChange={(v) => update("borderRadius", v)}
              />
              <RangeControl
                label="Input & Button Radius"
                value={settings.buttonRadius}
                min={0}
                max={32}
                onChange={(v) => update("buttonRadius", v)}
              />
              <RangeControl
                label="Popup Inner Padding"
                value={settings.padding}
                min={16}
                max={56}
                onChange={(v) => update("padding", v)}
              />
            </div>
          )}
        </div>

        {/* Right: Live Preview */}
        <div style={{ ...cardStyle, position: "sticky", top: "16px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "12px",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <div style={{ fontSize: "14px", fontWeight: 700, color: "#111827" }}>
              Live Storefront Preview
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                className="np-studio-btn"
                onClick={replayAnimation}
                style={{
                  padding: "5px 10px",
                  borderRadius: "6px",
                  border: "1px solid #d1d5db",
                  background: "#ffffff",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Replay Animation
              </button>
              <button
                type="button"
                className="np-studio-btn"
                onClick={() => setPreviewSuccess((prev) => !prev)}
                style={{
                  padding: "5px 10px",
                  borderRadius: "6px",
                  border: "1px solid #d1d5db",
                  background: "#ffffff",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {previewSuccess ? "Show Form View" : "Preview Success View"}
              </button>
            </div>
          </div>

          <div
            style={{
              minHeight: "430px",
              borderRadius: "10px",
              padding: "24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Overlay */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: hexToRgba(
                  settings.overlayColor,
                  settings.overlayOpacity,
                ),
                backdropFilter: "blur(3px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "20px",
                transition: "background-color 250ms ease",
              }}
            >
              {/* Popup Card */}
              <div
                key={animKey}
                style={{
                  position: "relative",
                  width: "100%",
                  maxWidth: `${settings.maxWidth}px`,
                  backgroundColor: settings.bgColor,
                  borderRadius: `${settings.borderRadius}px`,
                  padding: `${settings.padding}px`,
                  boxShadow: "0 24px 55px rgba(0, 0, 0, 0.28)",
                  boxSizing: "border-box",
                  textAlign: "center",
                  opacity: settings.enabled ? 1 : 0.55,
                  animation: `${animationNameMap[settings.animationStyle]} ${settings.animationDuration}ms ${animationTiming} both`,
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: "12px",
                    right: "16px",
                    fontSize: "22px",
                    lineHeight: 1,
                    color: settings.closeColor,
                    cursor: "pointer",
                  }}
                >
                  &times;
                </span>

                <h2
                  style={{
                    margin: "0 0 10px 0",
                    color: settings.headingColor,
                    fontSize: `${settings.headingFontSize}px`,
                    fontWeight: settings.headingFontWeight,
                    lineHeight: 1.25,
                  }}
                >
                  {settings.headingText || "Join our newsletter"}
                </h2>

                <p
                  style={{
                    margin: "0 0 20px 0",
                    color: settings.subtitleColor,
                    fontSize: `${settings.subtitleFontSize}px`,
                    fontWeight: settings.subtitleFontWeight,
                    lineHeight: 1.5,
                  }}
                >
                  {settings.subtitleText}
                </p>

                {!previewSuccess ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <input
                      type="email"
                      readOnly
                      placeholder={settings.placeholderText}
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "12px 14px",
                        backgroundColor: settings.inputBgColor,
                        color: settings.inputTextColor,
                        border: `1px solid ${settings.inputBorderColor}`,
                        borderRadius: `${settings.buttonRadius}px`,
                        fontSize: `${settings.inputFontSize}px`,
                      }}
                    />
                    <button
                      type="button"
                      className="np-studio-btn"
                      onClick={() => setPreviewSuccess(true)}
                      style={{
                        width: "100%",
                        padding: "12px 18px",
                        backgroundColor: settings.buttonBgColor,
                        color: settings.buttonTextColor,
                        border: "none",
                        borderRadius: `${settings.buttonRadius}px`,
                        fontSize: `${settings.buttonFontSize}px`,
                        fontWeight: settings.buttonFontWeight,
                        cursor: "pointer",
                      }}
                    >
                      {settings.buttonText || "Subscribe"}
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      color: settings.headingColor,
                      fontSize: `${settings.subtitleFontSize}px`,
                      fontWeight: 600,
                      animation: "npPreviewSuccessIn 320ms cubic-bezier(0.16, 1, 0.3, 1) both",
                    }}
                  >
                    <svg
                      viewBox="0 0 52 52"
                      style={{
                        width: "48px",
                        height: "48px",
                        margin: "0 auto 10px auto",
                        display: "block",
                      }}
                      aria-hidden="true"
                    >
                      <circle
                        cx="26"
                        cy="26"
                        r="24"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="3"
                        strokeDasharray="166"
                        strokeDashoffset="166"
                        style={{
                          animation:
                            "npPreviewStroke 500ms cubic-bezier(0.65, 0, 0.45, 1) forwards",
                        }}
                      />
                      <path
                        d="M14 27l7 7 16-16"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="48"
                        strokeDashoffset="48"
                        style={{
                          animation:
                            "npPreviewStroke 350ms cubic-bezier(0.65, 0, 0.45, 1) 240ms forwards",
                        }}
                      />
                    </svg>
                    <p style={{ margin: 0 }}>{settings.successMessage}</p>
                    {settings.discountCode && (
                      <div
                        style={{
                          marginTop: "12px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "8px 12px",
                          border: `1.5px dashed ${settings.inputBorderColor}`,
                          borderRadius: "8px",
                          background: "rgba(0, 0, 0, 0.03)",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "monospace",
                            fontSize: "16px",
                            fontWeight: 700,
                            letterSpacing: "1.2px",
                          }}
                        >
                          {settings.discountCode}
                        </span>
                        <button
                          type="button"
                          className="np-studio-btn"
                          onClick={handleCopyPreview}
                          style={{
                            padding: "5px 10px",
                            borderRadius: "6px",
                            border: "none",
                            background: settings.buttonBgColor,
                            color: settings.buttonTextColor,
                            fontSize: "12px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          {copied ? "Copied ✓" : "Copy"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
