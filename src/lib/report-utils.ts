const levelMap = {
  good: 11,
  excellent: 12,
  normal: 10,
  bad: 1,
  terrible: 2,
  warning: 1,
  error: 2,
};

const baseline = 70;

export function formatNumber(num) {
  return Math.round(num * 10) / 10;
}

function getDocumentCodeScore(item) {
  const severityScoreMap = {
    warning: 0,
    error: -5,
  };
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
    weight: 40,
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
      return acc + (cur.delta || 0);
    }
    return acc;
  }, item.baseline);

  return sum;
}

export function getReadability(report) {
  const metric = getReadabilityMetrics(report);

  return {
    weight: 30,
    score: formatNumber(metric.reduce((acc, cur) => acc + cur.score, 0) / metric.length),
  };
}

function getDocumentStructureScore(item) {
  const sum = item.details.reduce((acc, cur) => {
    if (['navigability'].includes(cur.dimension)) {
      return acc + (cur.delta || 0);
    }
    return acc;
  }, 0);

  return sum;
}

export function getStructure(report) {
  const metric = getStructureMetrics(report);

  return {
    weight: 30,
    score: formatNumber(metric.reduce((acc, cur) => acc + cur.score, 0) / metric.length),
  };
}

export function getDetails(report) {
  const { documentEvaluations, structureEvaluation } = report;

  const details = [];
  details.push(...structureEvaluation.results.details);
  documentEvaluations.results.forEach((x) => {
    details.push(...x.documentEvaluation.details);
    details.push(...x.codeEvaluation.details);
  });
  return details;
}

export function getCodeEvaluationDetails(report) {
  const { documentEvaluations } = report;

  const details = [];
  documentEvaluations.results.forEach((x) => {
    details.push(...x.codeEvaluation.details);
  });
  const list = details.filter((x) => ['error', 'warning'].includes(x.severity));
  list.sort((a, b) => {
    return levelMap[(b.severity || b.level)?.toLowerCase()] - levelMap[(a.severity || a.level)?.toLowerCase()];
  });
  return list;
}

export function getAttentionIssues(report) {
  const details = getDetails(report);
  const list = details.filter(
    (x) => ['bad', 'terrible'].includes(x.level?.toLowerCase()) || ['error'].includes(x.severity),
  );
  list.sort((a, b) => {
    return levelMap[(b.severity || b.level)?.toLowerCase()] - levelMap[(a.severity || a.level)?.toLowerCase()];
  });
  return list;
}

export function getOutstandingHighlights(report) {
  const details = getDetails(report);
  const list = details.filter((x) => ['good', 'excellent'].includes(x.level?.toLowerCase()));
  list.sort((a, b) => {
    return levelMap[(b.severity || b.level)?.toLowerCase()] - levelMap[(a.severity || a.level)?.toLowerCase()];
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
    return levelMap[(b.severity || b.level)?.toLowerCase()] - levelMap[(a.severity || a.level)?.toLowerCase()];
  });
  return list;
}

export function getReadabilityIssues(report) {
  const details = getReadabilityDetails(report);
  return details.filter((x) => ['bad', 'terrible'].includes(x.level?.toLowerCase()));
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
      score: Math.min(
        100,
        readabilityList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Readability',
    },
    {
      name: 'Coherence',
      key: 'coherence',
      score: Math.min(
        100,
        coherenceList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Coherence',
    },
    {
      name: 'Content Quality',
      key: 'contentQuality',
      score: Math.min(
        100,
        contentQualityList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Content Quality',
    },
    {
      name: 'Translation Quality',
      key: 'translationQuality',
      score: Math.min(
        100,
        translationQualityList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Translation Quality',
    },
    {
      name: 'Consistency',
      key: 'consistency',
      score: Math.min(
        100,
        consistencyList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Consistency',
    },
    {
      name: 'Purpose Alignment',
      key: 'purposeAlignment',
      score: Math.min(
        100,
        purposeAlignmentList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Purpose Alignment',
    },
    {
      name: 'Audience Alignment',
      key: 'audienceAlignment',
      score: Math.min(
        100,
        audienceAlignmentList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Audience Alignment',
    },
    {
      name: 'Knowledge Level Alignment',
      key: 'knowledgeLevelAlignment',
      score: Math.min(
        100,
        knowledgeLevelAlignmentList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Knowledge Level Alignment',
    },
  ];
}

function getDimonsionDetails(details = [], dimensions = []) {
  const list = details.filter((x) => dimensions.includes(x.dimension));
  list.sort((a, b) => {
    return levelMap[(b.severity || b.level)?.toLowerCase()] - levelMap[(a.severity || a.level)?.toLowerCase()];
  });
  return list;
}

export function getStructureDetails(report) {
  const details = getDetails(report);
  const list = details.filter((x) =>
    ['navigability', 'purposeCoverage', 'audienceCoverage', 'depthCoverage'].includes(x.dimension),
  );

  list.sort((a, b) => {
    return levelMap[(b.severity || b.level)?.toLowerCase()] - levelMap[(a.severity || a.level)?.toLowerCase()];
  });
  return list;
}

export function getStructureIssues(report) {
  const details = getStructureDetails(report);
  return details.filter((x) => ['bad', 'terrible'].includes(x.level?.toLowerCase()));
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
      score: Math.min(
        100,
        navigabilityList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Navigability',
    },
    {
      name: 'Purpose Coverage',
      key: 'purposeCoverage',
      score: Math.min(
        100,
        purposeCoverageList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Purpose Coverage',
    },
    {
      name: 'Audience Coverage',
      key: 'audienceCoverage',
      score: Math.min(
        100,
        audienceCoverageList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Audience Coverage',
    },
    {
      name: 'Depth Coverage',
      key: 'depthCoverage',
      score: Math.min(
        100,
        depthCoverageList.reduce((acc, cur) => acc + cur.delta / 2, baseline),
      ),
      target: 80,
      unit: '%',
      description: 'Translation Quality',
    },
  ];
}
