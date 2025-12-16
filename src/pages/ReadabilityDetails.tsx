import {
  AlertTriangle,
  // ArrowRight,
  BookOpen,
  ChevronsDownUp,
  ChevronsUpDown,
  // CheckCircle,
  // Eye,
  // TrendingUp,
  // Type,
  // Volume2,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
// import { Link } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { MetricCard } from '@/components/MetricCard';
import { Badge } from '@/components/ui/badge';
// import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Progress } from '@/components/ui/progress';
import {
  formatNumber,
  getAccuracy,
  getReadability,
  getReadabilityIssues,
  getReadabilityMetrics,
  getStructure,
} from '@/lib/report-utils';

// Mock data for readability metrics

export default function ReadabilityDetails({ reportData: reportRawData }: { reportData: object }) {
  const [expand, setExpand] = useState(false);
  const [choosedMetric, setChosenMetric] = useState<string | null>(null);

  const issues = getReadabilityIssues(reportRawData);
  const accuracy = getAccuracy(reportRawData);
  const readability = getReadability(reportRawData);
  const structure = getStructure(reportRawData);
  const calculateWeightedScore = formatNumber(
    (accuracy.score * accuracy.weight + readability.score * readability.weight + structure.score * structure.weight) /
      100,
  );
  const readabilityData = {
    overallScore: readability.score,
    weight: readability.weight,
    metrics: getReadabilityMetrics(reportRawData),
    // readabilityTrend: [
    //   { month: '2023-09', score: 10.8 },
    //   { month: '2023-10', score: 11.1 },
    //   { month: '2023-11', score: 10.9 },
    //   { month: '2023-12', score: 11.3 },
    //   { month: '2024-01', score: 11.2 },
    // ],
    issues: issues.map((x) => {
      return {
        type: x.dimension,
        title: x.topic,
        description: x.description,
        line: x.line,
        severity: x.level,
        file: x.fileName,
      };
    }),
    // improvements: [
    //   {
    //     area: 'Sentence Structure',
    //     current: 'Average 18.3 words per sentence',
    //     target: 'Average ≤ 15 words per sentence',
    //     impact: '15% faster comprehension',
    //   },
    //   {
    //     area: 'Active Voice',
    //     current: '78.5% active voice',
    //     target: '85% active voice',
    //     impact: '20% better guidance',
    //   },
    //   {
    //     area: 'Term Explanation',
    //     current: '94.7% terms defined',
    //     target: '100% terms defined',
    //     impact: 'Lower learning barrier',
    //   },
    // ],
  };

  const getSeverityConfig = (severity: string) => {
    switch (severity) {
      case 'critical':
        return {
          color: 'text-critical',
          bgColor: 'bg-critical/10',
          variant: 'destructive' as const,
          icon: XCircle,
        };
      case 'minor':
        return {
          color: 'text-warning',
          bgColor: 'bg-warning/10',
          variant: 'secondary' as const,
          icon: AlertTriangle,
        };
      default:
        return {
          color: 'text-muted-foreground',
          bgColor: 'bg-muted/10',
          variant: 'outline' as const,
          icon: AlertTriangle,
        };
    }
  };

  function getMetricStatus(score) {
    if (score >= 80) return 'success';
    if (score >= 60) return 'info';
    if (score >= 40) return 'warning';
    return 'critical';
  }

  const severityLabels = {
    critical: 'Critical',
    minor: 'Minor',
    meets: 'Meets',
    good: 'Good',
    excellent: 'Excellent',
  };

  const dimensionLabels = {
    readability: 'Readability',
    coherence: 'Coherence',
    contentQuality: 'Content Quality',
    // translationQuality: 'Translation Quality',
    consistency: 'Consistency',
    purposeAlignment: 'Purpose Alignment',
    audienceAlignment: 'Audience Alignment',
    knowledgeLevelAlignment: 'Knowledge Level Alignment',
  };

  const issueList = readabilityData.issues.filter((issue) => (choosedMetric ? issue.type === choosedMetric : true));

  return (
    <Layout score={calculateWeightedScore}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center space-x-3">
              <BookOpen className="h-8 w-8 text-readability" />
              <span>Readability Assessment</span>
            </h1>
            <p className="text-muted-foreground mt-2">
              Documentation readability and user comprehension difficulty analysis
            </p>
          </div>

          <div className="text-right">
            <div className="text-3xl font-bold text-readability">{readabilityData.overallScore.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">Weight {readabilityData.weight}%</div>
          </div>
        </div>

        {/* Metrics Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {readabilityData.metrics.map((metric) => {
            // const Icon = metric.icon;
            return (
              <MetricCard
                key={metric.key}
                title={metric.name}
                value={metric.score}
                maxValue={metric.target}
                unit={metric.unit}
                status={getMetricStatus(metric.score)}
                // trend={metric.trend}
                description={metric.description}
                // icon={<Icon className="h-4 w-4" />}
                // showProgress={metric.unit === '%'}
                showProgress={false}
                onClick={(e) => {
                  // HACK: 连续点击三次才触发
                  if (e.detail === 5) {
                    if (choosedMetric === metric.key) {
                      setChosenMetric(null);
                    } else {
                      setChosenMetric(metric.key);
                    }
                  }
                }}
                className={choosedMetric === metric.key ? 'active' : ''}
              />
            );
          })}
        </div>

        {/* Readability Trend and Improvements */}
        {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-readability" />
                <span>Readability Trend</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {readabilityData.readabilityTrend.map((point, index) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded">
                    <span className="text-sm text-muted-foreground">{point.month}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-foreground">{point.score.toFixed(1)} grade</span>
                      <div className="w-20">
                        <Progress value={(point.score / 12) * 100} className="h-1" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-border">
                <div className="flex items-center space-x-2 text-success">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Maintaining target range</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Flesch-Kincaid grade ≤12, suitable for technical documentation
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Eye className="h-5 w-5 text-info" />
                <span>Improvement Opportunities</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {readabilityData.improvements.map((improvement, index) => (
                <div key={index} className="space-y-2 p-3 bg-muted/20 rounded-lg">
                  <h4 className="font-medium text-sm text-foreground">{improvement.area}</h4>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Current:</span>
                      <span className="text-foreground">{improvement.current}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Target:</span>
                      <span className="text-foreground">{improvement.target}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Expected Impact:</span>
                      <span className="text-success font-medium">{improvement.impact}</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div> */}

        {/* Issues Detail */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-warning" />
                <span>Readability Issues</span>
                <Badge variant="outline">{issueList.length} items</Badge>
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {issueList.slice(0, expand || choosedMetric ? undefined : 5).map((issue, index) => {
                const config = getSeverityConfig(issue.severity);
                const Icon = config.icon;

                return (
                  <div
                    key={`${issue.description}_${index}`}
                    className="border border-border rounded-lg p-4 hover:shadow-soft transition-shadow">
                    <div className="space-y-3">
                      <div className="flex flex-col md:flex-row md:space-x-3 space-y-3 md:space-y-0">
                        <div className="flex items-center space-x-3">
                          <Icon className={`h-4 w-4 ${config.color}`} />
                          <Badge variant="outline" className="text-xs">
                            {dimensionLabels[issue.type]}
                          </Badge>
                          <Badge variant={config.variant} className="text-xs">
                            {severityLabels[issue.severity]}
                          </Badge>
                        </div>
                        <h3 className="font-medium text-foreground">{issue.title}</h3>
                      </div>

                      <p className="text-sm text-muted-foreground">{issue.description}</p>

                      <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                        {issue.file ? <span>📁 {issue.file}</span> : null}
                        {/* <span>📍 Line {issue.line}</span> */}
                      </div>

                      {issue.suggestion ? (
                        <div className="bg-info/5 rounded-md p-3 border-l-4 border-info">
                          <p className="text-xs text-foreground">
                            <strong>Improvement Suggestion:</strong> {issue.suggestion}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
              {readabilityData.issues.length > 5 && !choosedMetric ? (
                <div className="flex justify-center !-mb-2">
                  {expand ? (
                    <div className="hover:scale-75 cursor-pointer transition-all" onClick={() => setExpand(!expand)}>
                      <ChevronsDownUp className="w-5 h-5" />
                    </div>
                  ) : (
                    <div className="hover:scale-125 cursor-pointer transition-all" onClick={() => setExpand(!expand)}>
                      <ChevronsUpDown className="w-5 h-5" />
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* <div className="mt-6 pt-4 border-t border-border">
              <Button asChild>
                <Link to="/recommendations">
                  View Improvement Recommendations
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div> */}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
