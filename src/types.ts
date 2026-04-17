export interface Product {
  id: string;
  name: string;
  expiryDate: string; // ISO string or YYYY-MM-DD
  manufactureDate?: string;
  batchNumber?: string;
  scannedAt: string;
  status: 'valid' | 'expired' | 'expiring-soon';
}

export interface ScanResult {
  name: string;
  expiryDate: string;
  manufactureDate?: string;
  batchNumber?: string;
}
