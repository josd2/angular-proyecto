export interface CompraModel {
  id: string;
  userId: string;
  eventoId: string;
  eventoName: string;
  precioBoleto: number;
  fechaCompra: Date;
  estado: 'confirmada' | 'cancelada';
  codigoQr?: string; 
}