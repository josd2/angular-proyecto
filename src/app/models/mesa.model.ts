export interface MesaModel {
  id: string;
  salonId: string;
  code?: string;      
  seats: number;
  x?: number; y?: number;
  status?: 'available'|'reserved'|'sold';
}