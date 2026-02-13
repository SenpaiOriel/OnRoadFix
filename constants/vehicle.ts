import type { VehicleType } from '@/types';

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  sedan: 'Sedan',
  suv: 'SUV',
  van: 'Van',
  pickup: 'Pickup',
  truck: 'Truck',
  motorcycle: 'Motorcycle',
  other: 'Other',
};

export const VEHICLE_TYPES: VehicleType[] = [
  'sedan',
  'suv',
  'van',
  'pickup',
  'motorcycle',
  'truck',
  'other',
];
