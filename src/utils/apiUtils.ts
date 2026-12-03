// API utilities for data fetching and storage
import type { PreparednessData, SupplyItem } from '@/contexts/SupplyContext';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://auth-worker.petersenrj.workers.dev/api';

export interface ApiResponse {
  kit?: SupplyItem[];
  storage?: SupplyItem[];
  preparedness?: PreparednessData;
  report?: unknown;
  peopleCount?: number;
  kitPeopleCount?: number;
  user?: {
    id: string;
    email: string;
    name: string;
    avatarUrl?: string | null;
  };
}

export interface SaveUserDataPayload {
  kit: SupplyItem[];
  storage: SupplyItem[];
  preparedness: PreparednessData;
  report: unknown;
  peopleCount?: number;
  kitPeopleCount?: number;
}

// Function to fetch all user data
export const fetchUserData = async (authToken: string): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_URL}/data`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      },
      // Ensure we're not using cached data
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('API error:', response.status, response.statusText);
      throw new Error(`Failed to fetch data: ${response.status}`);
    }

    const data = await response.json();
    // Return the data with default empty arrays if kit/storage are missing
    return {
      ...data,
      kit: data.kit || [],
      storage: data.storage || [],
      report: data.report || null
    };
  } catch (error) {
    console.error('Error fetching data:', error);
    throw error; // Never turn a failed read into an empty household that can be saved over real data.
  }
};

// Function to save user data
export const saveUserData = async (
  authToken: string, 
  data: SaveUserDataPayload
): Promise<boolean> => {
  try {
    // Add timestamp to help see when data was updated
    const dataToSave = {
      ...data,
      lastUpdated: new Date().toISOString()
    };
    
    const response = await fetch(`${API_URL}/data`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dataToSave),
    });

    if (!response.ok) {
      console.error('API error:', response.status, response.statusText);
      throw new Error(`Failed to save data: ${response.status}`);
    }

    await response.json();
    return true;
  } catch (error) {
    console.error('Error saving data:', error);
    return false;
  }
};
