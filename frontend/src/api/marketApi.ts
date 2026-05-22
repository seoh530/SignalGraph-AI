import { apiClient } from "./client";
import type { MarketSnapshot, TopMover } from "../types/market";

export async function fetchMarketSnapshots(
  snapshotDate?: string
): Promise<MarketSnapshot[]> {
  const response = await apiClient.get<MarketSnapshot[]>("/market-snapshots", {
    params: snapshotDate ? { snapshot_date: snapshotDate } : undefined
  });
  return response.data;
}

export async function fetchTopMovers(limit = 10, snapshotDate?: string): Promise<TopMover[]> {
  const response = await apiClient.get<TopMover[]>("/market-snapshots/top-movers", {
    params: {
      limit,
      ...(snapshotDate ? { snapshot_date: snapshotDate } : {})
    }
  });
  return response.data;
}
