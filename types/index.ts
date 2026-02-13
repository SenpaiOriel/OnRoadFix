import type { ProblemType } from '@/lib/pricing';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type JobStatus =
  | 'requested'   // owner sent request
  | 'accepted'    // mechanic accepted
  | 'en_route'    // mechanic on the way
  | 'arrived'     // mechanic at location
  | 'in_progress' // repair in progress
  | 'completed'   // done
  | 'cancelled';

export interface Mechanic {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  rating: number;
  totalJobs: number;
  isAvailable: boolean;
  responseTimeMinutes: number;
  acceptanceRate: number;
  avatar?: string;
  /** Problems this mechanic specializes in */
  specialties?: ProblemType[];
  /** Phone number for contact */
  phoneNumber?: string;
}

export interface Job {
  id: string;
  ownerId: string;
  mechanicId: string | null;
  status: JobStatus;
  problemType: ProblemType;
  location: Coordinates;
  estimatedPrice: number;
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
  mechanic?: Mechanic;
  /** Owner's rating 1–5 after job is completed */
  ownerRating?: number;
  /** How the customer will pay */
  paymentMethod?: PaymentMethod;
  /** Optional notes from customer (e.g. "Near the red gate") */
  customerNotes?: string;
  /** Mechanic's ETA in minutes when en_route */
  mechanicEtaMinutes?: number;
  /** Reason when job was cancelled */
  cancelReason?: string;
  /** Emergency/urgent request flag */
  isEmergency?: boolean;
  /** Problem photo URLs */
  problemPhotos?: string[];
  /** Final price (may differ from estimate) */
  finalPrice?: number;
}

export type CancelReason =
  | 'changed_mind'
  | 'got_help_elsewhere'
  | 'wrong_request'
  | 'other';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  jobId?: string;
  /** User ID who should receive this notification (owner or mechanic) */
  targetUserId?: string;
}

export type PaymentMethod = 'paymaya' | 'gcash' | 'cash';

export type UserRole = 'owner' | 'mechanic';

/** Vehicle type for car owners */
export type VehicleType =
  | 'sedan'
  | 'suv'
  | 'van'
  | 'pickup'
  | 'motorcycle'
  | 'truck'
  | 'other';

export interface VehicleInfo {
  vehicleType: VehicleType;
  vehicleModel: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Only for role === 'owner' */
  vehicleType?: VehicleType;
  vehicleModel?: string;
  /** Phone number */
  phoneNumber?: string;
}

export interface Message {
  id: string;
  jobId: string;
  senderId: string;
  receiverId: string;
  text: string;
  createdAt: string;
  read: boolean;
}
