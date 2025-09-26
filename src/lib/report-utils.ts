import { config } from '@/lib/config';

const levelSortMap = {
  excellent: 12,
  good: 11,
  meets: 10,
  critical: 2,
  minor: 1,
};

const levelScoreMap = {
  excellent: 10,
  good: 2,
  meets: 0,
  critical: -10,
  minor: -2,
};

const severityScoreMap = {
  warning: 0,
  error: -5,
};

const baseline = config.baseline;
const scale = config.scale;

export function formatNumber(num) {
  return Math.min(Math.max(0, Math.round(num * 10) / 10), 100);
}

function getDocumentCodeScore(item) {
  const sum = item.details.reduce((acc, cur) => {
    return acc + (severityScoreMap[cur.severity] || 0);
  }, item.baseline);

  return sum;
}

export function getCodeSample(report) {
  const { documentEvaluations } = report;
  const sum = documentEvaluations.results.reduce((acc, cur) => {
    return acc + getDocumentCodeScore(cur.codeEvaluation);
  }, 0);
  return {
    score: formatNumber(sum / documentEvaluations.results.length),
  };
}
export function getAccuracy(report) {
  return {
    weight: config.accuracyWeight,
    score: getCodeSample(report).score,
  };
}

function getDocumentReadabilityScore(item) {
  const sum = item.details.reduce((acc, cur) => {
    if (
      [
        'readability',
        'coherence',
        'contentQuality',
        'translationQuality',
        'consistency',
        'purposeAlignment',
        'audienceAlignment',
        'knowledgeLevelAlignment',
      ].includes(cur.dimension)
    ) {
      return acc + (levelScoreMap[cur.level] || 0);
    }
    return acc;
  }, item.baseline);

  return sum;
}

export function getReadability(report) {
  const metric = getReadabilityMetrics(report);

  return {
    weight: config.readabilityWeight,
    score: formatNumber(metric.reduce((acc, cur) => acc + cur.score, 0) / metric.length),
  };
}

function getDocumentStructureScore(item) {
  const sum = item.details.reduce((acc, cur) => {
    if (['navigability'].includes(cur.dimension)) {
      return acc + (levelScoreMap[cur.level] || 0);
    }
    return acc;
  }, 0);

  return sum;
}

export function getStructure(report) {
  const metric = getStructureMetrics(report);

  return {
    weight: config.structureWeight,
    score: formatNumber(metric.reduce((acc, cur) => acc + cur.score, 0) / metric.length),
  };
}

export function getDetails(report) {
  const { documentEvaluations, structureEvaluation } = report;

  const details = [];
  details.push(...structureEvaluation.results.details);
  documentEvaluations.results.forEach((x) => {
    const docPath = x.path;
    const fileName = `${docPath.replace(/^\//, '').replace(/\//g, '-')}.md`;
    details.push(...x.documentEvaluation.details.map((x) => ({ ...x, fileName })));
    details.push(...x.codeEvaluation.details.map((x) => ({ ...x, fileName })));
  });
  return details;
}

export function getCodeEvaluationDetails(report) {
  const { documentEvaluations } = report;

  const details = [];
  documentEvaluations.results.forEach((x) => {
    const docPath = x.path;
    const fileName = `${docPath.replace(/^\//, '').replace(/\//g, '-')}.md`;
    details.push(...x.codeEvaluation.details.map((x) => ({ ...x, fileName })));
  });
  const list = details.filter((x) => ['error', 'warning'].includes(x.severity));
  list.sort((a, b) => {
    return levelSortMap[b.level] - levelSortMap[a.level];
  });
  return list;
}

export function getAttentionIssues(report) {
  const details = getDetails(report);
  const list = details.filter((x) => ['minor', 'critical'].includes(x.level));
  list.sort((a, b) => {
    return levelSortMap[b.level] - levelSortMap[a.level];
  });
  return list;
}

export function getOutstandingHighlights(report) {
  const details = getDetails(report);
  const list = details.filter((x) => ['good', 'excellent'].includes(x.level));
  list.sort((a, b) => {
    return levelSortMap[b.level] - levelSortMap[a.level];
  });
  return list;
}

export function getReadabilityDetails(report) {
  const details = getDetails(report);
  const list = details.filter((x) =>
    [
      'readability',
      'coherence',
      'contentQuality',
      'translationQuality',
      'consistency',
      'purposeAlignment',
      'audienceAlignment',
      'knowledgeLevelAlignment',
    ].includes(x.dimension),
  );

  list.sort((a, b) => {
    return levelSortMap[b.level] - levelSortMap[a.level];
  });
  return list;
}

export function getReadabilityIssues(report) {
  const details = getReadabilityDetails(report);
  return details.filter((x) => ['minor', 'critical'].includes(x.level));
}

export function getReadabilityMetrics(report) {
  // {
  //   name: 'Active Voice Ratio',
  //   key: 'active_voice',
  //   score: 78.5,
  //   target: 80,
  //   unit: '%',
  //   status: 'warning' as const,
  //   description: 'Ratio of active to passive voice usage',
  //   icon: Volume2,
  //   trend: 'up' as const,
  // }
  const details = getDetails(report);
  const readabilityList = getDimonsionDetails(details, ['readability']);
  const coherenceList = getDimonsionDetails(details, ['coherence']);
  const contentQualityList = getDimonsionDetails(details, ['contentQuality']);
  const translationQualityList = getDimonsionDetails(details, ['translationQuality']);
  const consistencyList = getDimonsionDetails(details, ['consistency']);
  const purposeAlignmentList = getDimonsionDetails(details, ['purposeAlignment']);
  const audienceAlignmentList = getDimonsionDetails(details, ['audienceAlignment']);
  const knowledgeLevelAlignmentList = getDimonsionDetails(details, ['knowledgeLevelAlignment']);

  return [
    {
      name: 'Readability',
      key: 'readability',
      score: formatNumber(readabilityList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline)),
      target: 80,
      unit: '',
      description: 'Language clarity, grammar, spelling, and fluency',
    },
    {
      name: 'Coherence',
      key: 'coherence',
      score: formatNumber(coherenceList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline)),
      target: 80,
      unit: '',
      description: 'Logical flow, transitions, and absence of contradictions',
    },
    {
      name: 'Content Quality',
      key: 'contentQuality',
      score: formatNumber(contentQualityList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline)),
      target: 80,
      unit: '',
      description: 'Coverage, accuracy, examples, and actionable detail relative to the plan',
    },
    {
      name: 'Translation Quality',
      key: 'translationQuality',
      score: formatNumber(
        translationQualityList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline),
      ),
      target: 80,
      unit: '',
      description: 'Fidelity, terminology, and fluency versus source',
    },
    {
      name: 'Consistency',
      key: 'consistency',
      score: formatNumber(consistencyList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline)),
      target: 80,
      unit: '',
      description: 'Terminology, style, formatting, and references',
    },
    {
      name: 'Purpose Alignment',
      key: 'purposeAlignment',
      score: formatNumber(purposeAlignmentList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline)),
      target: 80,
      unit: '',
      description: 'Relevance to user-selected purposes',
    },
    {
      name: 'Audience Alignment',
      key: 'audienceAlignment',
      score: formatNumber(audienceAlignmentList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline)),
      target: 80,
      unit: '',
      description: 'Tone, assumptions, and artifacts for target persona(s)',
    },
    {
      name: 'Knowledge Level Alignment',
      key: 'knowledgeLevelAlignment',
      score: formatNumber(
        knowledgeLevelAlignmentList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline),
      ),
      target: 80,
      unit: '',
      description: 'Depth versus reader expertise',
    },
  ];
}

function getDimonsionDetails(details = [], dimensions = []) {
  const list = details.filter((x) => dimensions.includes(x.dimension));
  list.sort((a, b) => {
    return levelSortMap[b.level] - levelSortMap[a.level];
  });
  return list;
}

export function getStructureDetails(report) {
  const details = getDetails(report);
  const list = details.filter((x) =>
    ['navigability', 'purposeCoverage', 'audienceCoverage', 'depthCoverage'].includes(x.dimension),
  );

  list.sort((a, b) => {
    return levelSortMap[b.level] - levelSortMap[a.level];
  });
  return list;
}

export function getStructureIssues(report) {
  const details = getStructureDetails(report);
  return details.filter((x) => ['minor', 'critical'].includes(x.level));
}

export function getStructureMetrics(report) {
  const details = getDetails(report);
  const navigabilityList = getDimonsionDetails(details, ['navigability']);
  const purposeCoverageList = getDimonsionDetails(details, ['purposeCoverage']);
  const audienceCoverageList = getDimonsionDetails(details, ['audienceCoverage']);
  const depthCoverageList = getDimonsionDetails(details, ['depthCoverage']);

  return [
    {
      name: 'Navigability',
      key: 'navigability',
      score: formatNumber(navigabilityList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline)),
      target: 80,
      unit: '',
      description: 'Link accuracy, anchor availability, and cross-reference integrity',
    },
    {
      name: 'Purpose Coverage',
      key: 'purposeCoverage',
      score: formatNumber(purposeCoverageList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline)),
      target: 80,
      unit: '',
      description: 'Evaluate every selected purpose, paying special attention to declared priorities',
    },
    {
      name: 'Audience Coverage',
      key: 'audienceCoverage',
      score: formatNumber(audienceCoverageList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline)),
      target: 80,
      unit: '',
      description: 'Review each audience group defined in the repo configuration or user request',
    },
    {
      name: 'Depth Coverage',
      key: 'depthCoverage',
      score: formatNumber(depthCoverageList.reduce((acc, cur) => acc + levelScoreMap[cur.level] * scale, baseline)),
      target: 80,
      unit: '',
      description: 'Check both depth alignment and structural hygiene',
    },
  ];
}
