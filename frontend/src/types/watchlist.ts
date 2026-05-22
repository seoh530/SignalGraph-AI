export interface WatchlistItem {
  ticker: string;
  name: string;
  sector: string | null;
  industry: string | null;
  priority: number | null;
  notes: string | null;
  daily_change_percent: number | null;
  five_day_change_percent: number | null;
  thirty_day_change_percent: number | null;
  volume_change_percent: number | null;
  attention_summary?: string | null;
}

export interface WatchlistCreateRequest {
  ticker: string;
  priority?: number | null;
  notes?: string | null;
}

export interface WatchlistUpdateRequest {
  priority?: number | null;
  notes?: string | null;
}
