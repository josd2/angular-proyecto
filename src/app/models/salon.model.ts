export interface SalonModel {
  id: string;
  agentId: string;
  name: string;
  address?: string;
  sillas: number;
  mesas: number;
  capacity?: number;
  images?: string[];
  description?: string;
  phone?: string;
  email?: string;
  pricePerHour?: number;
  amenities?: string[];
  isActive?: boolean;
  isReservado?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}