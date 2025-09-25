// Type declaration for the global `window.REPORT_DATA` used by document-certify
// Reusable shape so other modules can import the type if needed.
export interface ReportData {
  id: string;
  title?: string;
  createdAt?: string; // ISO timestamp
  author?: string;
  summary?: string;
  // flexible payload for additional metadata or content
  payload?: Record<string, unknown>;
}

declare global {
  interface Window {
    REPORT_DATA?: ReportData | null;
  }
}
