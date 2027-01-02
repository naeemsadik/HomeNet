const { withAndroidStyles } = require("expo/config-plugins");

/**
 * Stops Android 15 and newer from hiding the last word of a Bangla line.
 *
 * For apps that target SDK 35+, Android breaks a TextView's lines by the drawn bounds of the
 * letters. React Native still measures text by its advance width (TextLayoutManager.kt), which can
 * be slightly narrower for Bangla. The box then comes out too narrow, the last word moves to a
 * second line, and the box has no room for that line: "লগইন করুন" shows as "লগইন" with a gap.
 *
 * This makes every Text in the app break lines by advance width again, the way it is measured and
 * the way Android 14 and older do it. Remove it once React Native measures with the same rule.
 */
const TEXT_STYLE = "HomenetTextView";

function setStyle(resources, name, parent, item, value) {
  const styles = (resources.style ??= []);
  let style = styles.find((entry) => entry.$.name === name);
  if (!style) {
    style = { $: { name, parent }, item: [] };
    styles.push(style);
  }
  const items = (style.item ??= []);
  const existing = items.find((entry) => entry.$.name === item);
  if (existing) existing._ = value;
  else items.push({ $: { name: item }, _: value });
}

/** Adds the text style and points the app theme at it. Safe to run twice. */
function addAdvanceWidthText(styles) {
  const resources = (styles.resources ??= {});
  if (!(resources.style ?? []).some((entry) => entry.$.name === "AppTheme")) {
    throw new Error("withAndroidTextWidth: AppTheme is missing from styles.xml, so the text fix cannot be applied.");
  }
  setStyle(resources, TEXT_STYLE, "@android:style/Widget.Material.TextView", "android:useBoundsForWidth", "false");
  setStyle(resources, "AppTheme", undefined, "android:textViewStyle", `@style/${TEXT_STYLE}`);
  return styles;
}

module.exports = function withAndroidTextWidth(config) {
  return withAndroidStyles(config, (mod) => {
    mod.modResults = addAdvanceWidthText(mod.modResults);
    return mod;
  });
};
module.exports.addAdvanceWidthText = addAdvanceWidthText;
