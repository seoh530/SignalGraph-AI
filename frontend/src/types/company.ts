export interface Company {
  id: number;
  name: string;
  ticker: string;
  sector: string | null;
  industry: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface MarketSnapshot {
  id: number;
  company_id: number;
  snapshot_date: string;
  daily_change_percent: number | null;
  five_day_change_percent: number | null;
  thirty_day_change_percent: number | null;
  volume_change_percent: number | null;
  created_at: string;
}
