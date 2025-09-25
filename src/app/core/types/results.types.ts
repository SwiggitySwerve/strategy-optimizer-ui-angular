export type DriftAlertType = 'parameter' | 'behavior' | 'regime';
export type DriftAlertSeverity = 'info' | 'warning' | 'critical';
export type ParameterDriftInterval = 'hour' | 'day' | 'week' | 'month';

export interface ParameterDriftRequestOptions {
  bucketInterval?: ParameterDriftInterval;
  windowSize?: number;
  stddevThreshold?: number;
  minSamplesPerBucket?: number;
}

export interface ParameterDriftSeriesPoint {
  bucketStart: string;
  bucketEnd: string;
  sampleCount: number;
  parameterMeans: Record<string, number>;
  rollingMeans: Record<string, number>;
  scoreVariance: number;
  rollingScoreVariance: number;
  driftMagnitude: Record<string, number>;
}

export interface ParameterDriftAlert {
  timestamp: string;
  type: DriftAlertType;
  severity: DriftAlertSeverity;
  message: string;
  parameter?: string;
  details?: Record<string, string | number>;
}

export interface ParameterDriftAnalysisResponse {
  campaignId: string;
  bucketInterval: ParameterDriftInterval;
  windowSize: number;
  minSamplesPerBucket: number;
  series: ParameterDriftSeriesPoint[];
  alerts: ParameterDriftAlert[];
}
