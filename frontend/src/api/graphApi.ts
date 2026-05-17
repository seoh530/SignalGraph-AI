import { apiClient } from "./client";
import type { GraphResponse } from "../types/graph";

export async function fetchGraph(
  ticker: string,
  snapshotDate?: string
): Promise<GraphResponse> {
  const params: Record<string, string | number> = { depth: 1 };
  if (snapshotDate) {
    params.snapshot_date = snapshotDate;
  }

  const response = await apiClient.get<GraphResponse>(
    `/graph/${ticker.trim().toUpperCase()}`,
    { params }
  );
  return response.data;
}
