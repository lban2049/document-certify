export const config = {
  baseline: window.REPORT_CONFIG?.baseline ?? 80,
  scale: window.REPORT_CONFIG?.scale ?? 0.5,
  accuracyWeight: window.REPORT_CONFIG?.accuracyWeight ?? 40,
  readabilityWeight: window.REPORT_CONFIG?.readabilityWeight ?? 30,
  structureWeight: window.REPORT_CONFIG?.structureWeight ?? 30,
};
