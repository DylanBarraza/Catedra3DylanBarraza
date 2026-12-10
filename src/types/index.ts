export interface Especialidad {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string;
}

export interface Profesional {
  id: string;
  nombre: string;
  especialidadId: string;
  especialidad: string;
  imagen: string;
  descripcion: string;
  valorConsulta: number;
  box: string;
  horariosDisponibles: string[];
}

export interface Reserva {
  id: string;
  profesionalId: string;
  profesionalNombre: string;
  especialidad: string;
  valorConsulta: number;
  box: string;
  fecha: string; // Formato YYYY-MM-DD
  horario: string; // Formato HH:mm
  pacienteNombre: string;
  pacienteRut: string;
  motivo: string;
  creadaEn: string;
}

export interface Database {
  centroMedico: {
    nombre: string;
    eslogan: string;
    direccion: string;
    horarioAtencion: string;
  };
  especialidades: Especialidad[];
  profesionales: Profesional[];
  reservasIniciales: Reserva[];
}