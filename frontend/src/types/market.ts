export interface MarketSnapshot {
  id: number;
  company_id: number;
  ticker: string;
  name: string;
  sector: string | null;
  industry: string | null;
  snapshot_date: string;
  daily_change_percent: number | null;
  five_day_change_percent: number | null;
  thirty_day_change_percent: number | null;
  volume_change_percent: number | null;
}

export interface TopMover {
  ticker: string;
  name: string;
  sector: string | null;
  industry: string | null;
  daily_change_percent: number | null;
  five_day_change_percent: number | null;
  thirty_day_change_percent: number | null;
  volume_change_percent: number | null;
  snapshot_date: string;
}
