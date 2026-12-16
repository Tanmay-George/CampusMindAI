export type Building = {
  id: number;
  code: string;
  name: string;
  building_type: string;
  location: string | null;
};

function getApiBaseUrl(): string {
  const baseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

  if (!baseUrl) {
    throw new Error(
      "VITE_API_BASE_URL is not configured. Set it in frontend/.env.local and restart the frontend."
    );
  }

  return baseUrl.replace(/\/+$/, "");
}

export async function fetchBuildings(
  signal?: AbortSignal
): Promise<Building[]> {
  const response = await fetch(`${getApiBaseUrl()}/api/buildings/`, {
    headers: {
      Accept: "application/json",
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(
      `Could not load buildings (${response.status} ${response.statusText}).`
    );
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("The buildings API returned an unexpected response.");
  }

  return data as Building[];
}
