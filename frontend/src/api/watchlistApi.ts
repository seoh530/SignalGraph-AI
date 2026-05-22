import { apiClient } from "./client";
import type {
  WatchlistCreateRequest,
  WatchlistItem,
  WatchlistUpdateRequest
} from "../types/watchlist";

export async function fetchWatchlist(): Promise<WatchlistItem[]> {
  const response = await apiClient.get<WatchlistItem[]>("/watchlist");
  return response.data;
}

export async function addWatchlistItem(
  payload: WatchlistCreateRequest
): Promise<WatchlistItem> {
  const response = await apiClient.post<WatchlistItem>("/watchlist", payload);
  return response.data;
}

export async function updateWatchlistItem(
  ticker: string,
  payload: WatchlistUpdateRequest
): Promise<WatchlistItem> {
  const response = await apiClient.patch<WatchlistItem>(
    `/watchlist/${ticker.trim().toUpperCase()}`,
    payload
  );
  return response.data;
}

export async function deleteWatchlistItem(ticker: string): Promise<void> {
  await apiClient.delete(`/watchlist/${ticker.trim().toUpperCase()}`);
}
