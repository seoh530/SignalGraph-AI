import { apiClient } from "./client";
import type { Company, MarketSnapshot } from "../types/company";

export async function fetchCompanies(): Promise<Company[]> {
  const response = await apiClient.get<Company[]>("/companies");
  return response.data;
}

export async function fetchCompany(ticker: string): Promise<Company> {
  const response = await apiClient.get<Company>(
    `/companies/${ticker.trim().toUpperCase()}`
  );
  return response.data;
}

export async function fetchCompanyMarketSnapshot(
  ticker: string
): Promise<MarketSnapshot> {
  const response = await apiClient.get<MarketSnapshot>(
    `/companies/${ticker.trim().toUpperCase()}/market-snapshot`
  );
  return response.data;
}
