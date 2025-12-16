export const config = {
  baseline: window.REPORT_CONFIG?.baseline ?? 80,
  scale: window.REPORT_CONFIG?.scale ?? 1,
  accuracy: {
    weight: window.REPORT_CONFIG?.accuracyWeight ?? 30,
    dimension: {
      codeEvaluation: 100,
    },
  },
  readability: {
    weight: window.REPORT_CONFIG?.readabilityWeight ?? 40,
    dimension: {
      readability: 20,
      coherence: 10,
      contentQuality: 25,
      consistency: 10,
      purposeAlignment: 15,
      audienceAlignment: 10,
      knowledgeLevelAlignment: 10,
    },
  },
  structure: {
    weight: window.REPORT_CONFIG?.structureWeight ?? 30,
    dimension: {
      purposeCoverage: 40,
      audienceCoverage: 35,
      depthCoverage: 25,
    },
  },
};
