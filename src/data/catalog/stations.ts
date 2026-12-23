import type { Station } from '@/src/types/railway';

/**
 * Static Indian Railways station reference catalog (public geography only).
 * Contains NO simulated/demo live arrivals, delays, or platform assignments.
 */
export const RAILWAY_STATIONS: Station[] = [
  { code: 'NDLS', name: 'New Delhi', city: 'New Delhi', state: 'Delhi', zone: 'NR', coordinates: { lng: 77.22027, lat: 28.64177 }, platformsCount: 16, isMajorJunction: true },
  { code: 'HWH', name: 'Howrah Junction', city: 'Howrah', state: 'West Bengal', zone: 'ER', coordinates: { lng: 88.3426, lat: 22.5839 }, platformsCount: 23, isMajorJunction: true },
  { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai', state: 'Maharashtra', zone: 'WR', coordinates: { lng: 72.8194, lat: 18.9696 }, platformsCount: 9, isMajorJunction: true },
  { code: 'CSMT', name: 'Chhatrapati Shivaji Maharaj Terminus', city: 'Mumbai', state: 'Maharashtra', zone: 'CR', coordinates: { lng: 72.8355, lat: 18.94 }, platformsCount: 18, isMajorJunction: true },
  { code: 'MAS', name: 'MGR Chennai Central', city: 'Chennai', state: 'Tamil Nadu', zone: 'SR', coordinates: { lng: 80.275, lat: 13.0827 }, platformsCount: 17, isMajorJunction: true },
  { code: 'SBC', name: 'KSR Bengaluru City', city: 'Bengaluru', state: 'Karnataka', zone: 'SWR', coordinates: { lng: 77.5712, lat: 12.9781 }, platformsCount: 10, isMajorJunction: true },
  { code: 'BSB', name: 'Varanasi Junction', city: 'Varanasi', state: 'Uttar Pradesh', zone: 'NR', coordinates: { lng: 82.9866, lat: 25.3274 }, platformsCount: 9, isMajorJunction: true },
  { code: 'CNB', name: 'Kanpur Central', city: 'Kanpur', state: 'Uttar Pradesh', zone: 'NCR', coordinates: { lng: 80.3508, lat: 26.4539 }, platformsCount: 10, isMajorJunction: true },
  { code: 'PRYJ', name: 'Prayagraj Junction', city: 'Prayagraj', state: 'Uttar Pradesh', zone: 'NCR', coordinates: { lng: 81.8295, lat: 25.4451 }, platformsCount: 10, isMajorJunction: true },
  { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad', state: 'Gujarat', zone: 'WR', coordinates: { lng: 72.6002, lat: 23.0266 }, platformsCount: 12, isMajorJunction: true },
  { code: 'PNBE', name: 'Patna Junction', city: 'Patna', state: 'Bihar', zone: 'ECR', coordinates: { lng: 85.1376, lat: 25.6033 }, platformsCount: 10, isMajorJunction: true },
  { code: 'NJP', name: 'New Jalpaiguri', city: 'Siliguri', state: 'West Bengal', zone: 'NFR', coordinates: { lng: 88.4391, lat: 26.6852 }, platformsCount: 8, isMajorJunction: true },
  { code: 'GHY', name: 'Guwahati', city: 'Guwahati', state: 'Assam', zone: 'NFR', coordinates: { lng: 91.7519, lat: 26.1818 }, platformsCount: 7, isMajorJunction: true },
  { code: 'NGP', name: 'Nagpur Junction', city: 'Nagpur', state: 'Maharashtra', zone: 'CR', coordinates: { lng: 79.0882, lat: 21.152 }, platformsCount: 8, isMajorJunction: true },
  { code: 'SC', name: 'Secunderabad Junction', city: 'Hyderabad', state: 'Telangana', zone: 'SCR', coordinates: { lng: 78.5015, lat: 17.4344 }, platformsCount: 10, isMajorJunction: true },
  { code: 'BPL', name: 'Bhopal Junction', city: 'Bhopal', state: 'Madhya Pradesh', zone: 'WCR', coordinates: { lng: 77.4126, lat: 23.2675 }, platformsCount: 6, isMajorJunction: true },
  { code: 'JP', name: 'Jaipur Junction', city: 'Jaipur', state: 'Rajasthan', zone: 'NWR', coordinates: { lng: 75.7878, lat: 26.9196 }, platformsCount: 8, isMajorJunction: true },
  { code: 'LKO', name: 'Lucknow Charbagh', city: 'Lucknow', state: 'Uttar Pradesh', zone: 'NR', coordinates: { lng: 80.9197, lat: 26.8318 }, platformsCount: 9, isMajorJunction: true },
];

export const STATION_BY_CODE: Record<string, Station> = Object.fromEntries(
  RAILWAY_STATIONS.map((s) => [s.code, s])
);
