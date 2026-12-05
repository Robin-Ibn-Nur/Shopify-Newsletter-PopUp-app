export type AnimationStyle = "fade-scale" | "slide-up" | "slide-down" | "bounce";

export type ShowFrequency = "session" | "day" | "week" | "month" | "always";

export interface PopupSettings {
  enabled: boolean;
  headingText: string;
  subtitleText: string;
  placeholderText: string;
  buttonText: string;
  successMessage: string;
  discountCode: string;

  bgColor: string;
  overlayColor: string;
  overlayOpacity: number;
  headingColor: string;
  subtitleColor: string;
  inputBgColor: string;
  inputTextColor: string;
  inputBorderColor: string;
  buttonBgColor: string;
  buttonTextColor: string;
  closeColor: string;

  headingFontSize: number;
  headingFontWeight: string;
  subtitleFontSize: number;
  subtitleFontWeight: string;
  inputFontSize: number;
  buttonFontSize: number;
  buttonFontWeight: string;

  maxWidth: number;
  borderRadius: number;
  buttonRadius: number;
  padding: number;
  delaySeconds: number;
  frequency: ShowFrequency;
  maxViewsPerUser: number;
  animationStyle: AnimationStyle;
  animationDuration: number;
}

export const DEFAULT_POPUP_SETTINGS: PopupSettings = {
  enabled: true,
  headingText: "Join our newsletter",
  subtitleText:
    "Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.",
  placeholderText: "Enter your email address",
  buttonText: "Subscribe",
  successMessage: "Thank you for subscribing!",
  discountCode: "WELCOME10",

  bgColor: "#ffffff",
  overlayColor: "#000000",
  overlayOpacity: 0.55,
  headingColor: "#111827",
  subtitleColor: "#4b5563",
  inputBgColor: "#f9fafb",
  inputTextColor: "#111827",
  inputBorderColor: "#d1d5db",
  buttonBgColor: "#111827",
  buttonTextColor: "#ffffff",
  closeColor: "#6b7280",

  headingFontSize: 26,
  headingFontWeight: "700",
  subtitleFontSize: 15,
  subtitleFontWeight: "400",
  inputFontSize: 14,
  buttonFontSize: 15,
  buttonFontWeight: "600",

  maxWidth: 460,
  borderRadius: 16,
  buttonRadius: 8,
  padding: 32,
  delaySeconds: 2,
  frequency: "session",
  maxViewsPerUser: 3,
  animationStyle: "fade-scale",
  animationDuration: 350,
};

export const FONT_WEIGHT_OPTIONS = [
  { label: "Light (300)", value: "300" },
  { label: "Regular (400)", value: "400" },
  { label: "Medium (500)", value: "500" },
  { label: "Semi-Bold (600)", value: "600" },
  { label: "Bold (700)", value: "700" },
  { label: "Extra Bold (800)", value: "800" },
];

export const ANIMATION_STYLE_OPTIONS: { label: string; value: AnimationStyle }[] =
  [
    { label: "Fade & Scale (Smooth)", value: "fade-scale" },
    { label: "Slide Up", value: "slide-up" },
    { label: "Slide Down", value: "slide-down" },
    { label: "Spring Bounce", value: "bounce" },
  ];
