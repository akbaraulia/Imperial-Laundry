import test from "node:test";
import assert from "node:assert/strict";
import {
  THEME_PRESETS,
  calculateContrastRatio,
  checkAccessibilityContrast,
  isValidHexColor,
} from "../src/lib/whitelabel";
import { businessProfileSchema } from "../src/lib/validation/business-profile";

test("hex color validator identifies valid and invalid hex strings", () => {
  assert.equal(isValidHexColor("#1D4ED8"), true);
  assert.equal(isValidHexColor("#0B1736"), true);
  assert.equal(isValidHexColor("#FFF"), true);
  assert.equal(isValidHexColor("1D4ED8"), false);
  assert.equal(isValidHexColor("#1D4ED899"), false);
  assert.equal(isValidHexColor("invalid"), false);
});

test("theme presets contain valid palettes", () => {
  const keys = Object.keys(THEME_PRESETS);
  assert.equal(keys.length >= 6, true);
  for (const key of keys) {
    const preset = THEME_PRESETS[key as keyof typeof THEME_PRESETS];
    assert.equal(isValidHexColor(preset.colors.primaryColor), true);
    assert.equal(isValidHexColor(preset.colors.secondaryColor), true);
    assert.equal(isValidHexColor(preset.colors.accentColor), true);
  }
});

test("WCAG contrast ratio computation matches standard expectations", () => {
  // Black on white ratio is 21:1
  const ratioBW = calculateContrastRatio("#000000", "#FFFFFF");
  assert.equal(Math.round(ratioBW), 21);

  const check = checkAccessibilityContrast("#0F172A", "#FFFFFF");
  assert.equal(check.passAA, true);
  assert.equal(check.ratio > 10, true);
});

test("business profile schema parses white-label and regional fields safely", () => {
  const validData = {
    businessName: "LaundryFlow Store",
    shortName: "LFS",
    address: "Jl. Merdeka No. 123",
    phone: "081234567890",
    email: "",
    website: "",
    primaryColor: "#059669",
    secondaryColor: "#064E3B",
    themePreset: "FRESH_GREEN",
    locale: "id",
    currency: "IDR",
    timezone: "Asia/Jakarta",
  };

  const parsed = businessProfileSchema.parse(validData);
  assert.equal(parsed.businessName, "LaundryFlow Store");
  assert.equal(parsed.primaryColor, "#059669");
  assert.equal(parsed.locale, "id");
  assert.equal(parsed.currency, "IDR");
});

test("business profile schema rejects invalid hex colors", () => {
  const invalidData = {
    businessName: "Bad Store",
    address: "Jl. Test No. 1",
    phone: "081234567890",
    email: "",
    website: "",
    primaryColor: "not-a-hex",
  };

  assert.throws(() => businessProfileSchema.parse(invalidData));
});
