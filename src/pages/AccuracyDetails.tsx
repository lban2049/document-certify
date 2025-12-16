import {
  AlertTriangle,
  ChevronsDownUp,
  ChevronsUpDown,
  // ArrowRight,
  // CheckCircle,
  // Code,
  FileText,
  // Link as LinkIcon,
  Shield,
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
  getCodeEvaluationDetails,
  getCodeSample,
  getReadability,
  getStructure,
} from '@/lib/report-utils';

// Mock data for accuracy metrics

export default function AccuracyDetails({ reportData: reportRawData }: { reportData: object }) {
  const [expand, setExpand] = useState(false);

  const codeSample = getCodeSample(reportRawData);
  const accuracy = getAccuracy(reportRawData);
  const readability = getReadability(reportRawData);
  const structure = getStructure(reportRawData);
  const calculateWeightedScore = formatNumber(
    (accuracy.score * accuracy.weight + readability.score * readability.weight + structure.score * structure.weight) /
      100,
  );

  const issues = getCodeEvaluationDetails(reportRawData);

  const accuracyData = {
    overallScore: accuracy.score,
    weight: accuracy.weight,
    metrics: [
      // {
      //   name: "Signature Parity",
      //   key: "signature_parity",
      //   score: 95.2,
      //   target: 98,
      //   status: "success" as const,
      //   description: "Function signatures in docs match source code",
      //   icon: Code,
      // },
      // {
      //   name: "Link Validity",
      //   key: "link_validity",
      //   score: 87.3,
      //   target: 95,
      //   status: "warning" as const,
      //   description: "Validity of internal links and cross-references",
      //   icon: LinkIcon,
      // },
      {
        name: 'Code Sample Integrity',
        key: 'code_sample_integrity',
        score: codeSample.score,
        target: 90,
        status: 'success' as const,
        description: 'Code example syntax correctness and language tagging',
        icon: FileText,
      },
    ],
    issues: issues.map((x) => {
      return {
        title: x.message,
        description: `${x.source}: ${x.rule}`,
        line: `${x.line}:${x.column}`,
        severity: x.severity,
        file: x.fileName,
      };
    }),
  };

  const getSeverityConfig = (severity: string) => {
    switch (severity) {
      case 'error':
        return {
          color: 'text-critical',
          bgColor: 'bg-critical/10',
          variant: 'destructive' as const,
          icon: XCircle,
        };
      case 'warning':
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

  return (
    <Layout score={calculateWeightedScore}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center space-x-3">
              <Shield className="h-8 w-8 text-accuracy" />
              <span>Accuracy Assessment</span>
            </h1>
            <p className="text-muted-foreground mt-2">Technical content correctness and consistency analysis</p>
          </div>

          <div className="text-right">
            <div className="text-3xl font-bold text-accuracy">{accuracyData.overallScore}</div>
            <div className="text-sm text-muted-foreground">Weight {accuracyData.weight}%</div>
          </div>
        </div>

        {/* Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {accuracyData.metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <MetricCard
                key={metric.key}
                title={metric.name}
                value={metric.score}
                status={metric.status}
                description={metric.description}
                icon={<Icon className="h-4 w-4" />}
                showProgress={false}
                maxValue={metric.target}
              />
            );
          })}
        </div>

        {/* Issues Detail Table */}
        {accuracyData.issues.length > 0 ? (
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-warning" />
                  <span>Identified Issues</span>
                  <Badge variant="outline">{accuracyData.issues.length} items</Badge>
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {accuracyData.issues.slice(0, expand ? undefined : 5).map((issue, index) => {
                  const config = getSeverityConfig(issue.severity);
                  const Icon = config.icon;

                  return (
                    <div
                      key={`${issue.description}_${index}`}
                      className="border border-border rounded-lg p-4 hover:shadow-soft transition-shadow">
                      <div className="flex items-start justify-between space-x-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex flex-col md:flex-row md:space-x-3 space-y-3 md:space-y-0">
                            <div className="flex items-center space-x-3">
                              <Icon className={`h-4 w-4 ${config.color}`} />
                              <Badge variant={config.variant} className="text-xs">
                                {issue.severity === 'error'
                                  ? 'Error'
                                  : issue.severity === 'warning'
                                  ? 'Warning'
                                  : 'Info'}
                              </Badge>
                            </div>
                            <h3 className="font-medium text-foreground pl-7 md:pl-0">{issue.title}</h3>
                          </div>

                          <p className="text-sm text-muted-foreground pl-7">{issue.description}</p>

                          <div className="flex items-center space-x-4 text-xs text-muted-foreground pl-7">
                            {issue.file ? <span>📁 {issue.file}</span> : null}
                            <span>📍 Line {issue.line}</span>
                          </div>

                          {issue.suggestedAction ? (
                            <div className="pl-7">
                              <div className="bg-muted/30 rounded-md p-3 border-l-4 border-info">
                                <p className="text-xs text-foreground">
                                  <strong>Suggested Action:</strong> {issue.suggestedAction}
                                </p>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {accuracyData.issues.length > 5 ? (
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
        ) : null}
      </div>
    </Layout>
  );
}
