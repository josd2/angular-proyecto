export interface EventoModel {
  id: string;
  agentId: string;
  salonId: string;
  name: string;
  capacity?: number;
  images?: string[];
  description?: string;
  phone?: string;
  email?: string;
  priceBoleto?: number;
  createdAt?: Date;
  updatedAt?: Date;
  // Propiedades específicas para eventos
  fechaEvento: Date;        // Fecha del evento
  horaInicio: string;       // Formato: "HH:MM" o "HH:MM AM/PM"
  horaFin: string;          // Formato: "HH:MM" o "HH:MM AM/PM"
  ubicacion?: string;       // Dirección del evento
  categoria?: string;       // Categoría del evento (concierto, conferencia, etc.)
  estado?: string;          // Estado: activo, cancelado, completado
  boletosVendidos?: number; // Número de boletos vendidos
}