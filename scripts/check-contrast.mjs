const themes = {
  light: { background: "#FBFBF9", foreground: "#0B1410", primaryText: "#114232", successText: "#08635B", warningText: "#6B4F00" },
  dark: { background: "#0A0A0A", foreground: "#FBFBF9", primaryText: "#6EE7B7", successText: "#5EEAD4", warningText: "#FDE68A" },
  batman: { background: "#050505", foreground: "#E5E7EB", primaryText: "#FF7B82", successText: "#66FF8C", warningText: "#FFC266" },
};
const luminance = (hex) => {
  const rgb = hex.match(/[a-f\d]{2}/gi).map((value) => parseInt(value, 16) / 255).map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
};
const ratio = (a, b) => { const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (high + .05) / (low + .05); };
let failed = false;
for (const [theme, colors] of Object.entries(themes)) {
  for (const token of ["foreground", "primaryText", "successText", "warningText"]) {
    const value = ratio(colors[token], colors.background);
    console.log(`${theme}.${token}: ${value.toFixed(2)}:1`);
    if (value < 4.5) failed = true;
  }
}
if (failed) { console.error("Semantic color contrast must be at least 4.5:1."); process.exitCode = 1; }
