export interface ProductData {
  name: string;
  price?: string;
  store?: string;
  url?: string;
  confidence?: string;
  timestamp: number;
}

export enum AppState {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING',
  ANALYZING = 'ANALYZING',
  SEARCHING = 'SEARCHING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export interface ScanResult {
  productName: string;
  rawSearchText: string;
  sourceUrl?: string;
}
