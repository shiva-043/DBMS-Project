export type UserRole = 'USER' | 'ADMIN';

export interface User {
  user_id: number;
  full_name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface UserSession {
  user_id: number;
  full_name: string;
  email: string;
  role: UserRole;
}

export interface Station {
  station_id: number;
  station_name: string;
  station_code: string;
  city: string;
}

export interface Train {
  train_id: number;
  train_number: string;
  train_name: string;
  source_station_id: number;
  destination_station_id: number;
  departure_time: string;
  arrival_time: string;
  total_seats: number;
  fare: number;
  source_station_name?: string;
  source_station_code?: string;
  destination_station_name?: string;
  destination_station_code?: string;
}

export interface TrainSearchResult extends Train {
  available_seats: number;
  is_available: boolean;
  duration_minutes: number;
  formatted_duration: string;
  is_next_day: boolean;
}

export type BookingStatus =
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'PAYMENT_FAILED'
  | 'CANCELLED';

export type PaymentStatus =
  | 'CREATED'
  | 'PENDING'
  | 'SUCCESS'
  | 'FAILED';

export interface Passenger {
  passenger_id?: number;
  booking_id?: number;
  passenger_name: string;
  age: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
}

export interface Booking {
  booking_id: number;
  pnr: string;
  user_id: number;
  train_id: number;
  journey_date: string;
  booking_date: string;
  fare_per_passenger: number;
  booking_status: BookingStatus;
  pending_expires_at: string | null;
  updated_at: string;
  // Computed / Joined details
  total_amount?: number;
  passenger_count?: number;
  train_number?: string;
  train_name?: string;
  source_station_name?: string;
  source_station_code?: string;
  destination_station_name?: string;
  destination_station_code?: string;
  departure_time?: string;
  arrival_time?: string;
  duration_minutes?: number;
  formatted_duration?: string;
  is_next_day?: boolean;
  user_name?: string;
  user_email?: string;
  passengers?: Passenger[];
  payment?: PaymentRecord;
}

export interface PaymentRecord {
  payment_id: number;
  booking_id: number;
  provider: 'RAZORPAY';
  provider_order_id: string;
  provider_payment_id?: string | null;
  amount: number;
  currency: string;
  payment_status: PaymentStatus;
  payment_method?: string | null;
  failure_reason?: string | null;
  paid_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentWebhookEvent {
  webhook_event_id: number;
  provider: 'RAZORPAY';
  provider_event_id: string;
  event_type: string;
  processing_status: 'RECEIVED' | 'PROCESSED' | 'FAILED';
  received_at: string;
  processed_at?: string | null;
}
