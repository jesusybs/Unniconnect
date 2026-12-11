import {
  InternshipApplication,
  InternshipModality,
  InternshipStatus,
} from '../entities/internship-application.entity';

/**
 * Token de inyección de dependencias para desacoplar InternshipsService de TypeORM.
 */
export const INTERNSHIPS_REPOSITORY = Symbol('INTERNSHIPS_REPOSITORY');

/**
 * Datos mínimos requeridos para persistir una nueva solicitud de pasantía.
 */
export interface CreateInternshipData {
  matricula: string;
  empresa: string;
  area: string;
  horas: number;
  modalidad: InternshipModality;
  estado: InternshipStatus;
}

/**
 * Contrato (Patrón Repository) para el acceso a datos de solicitudes de pasantía.
 * Permite cambiar el ORM o motor de base de datos sin modificar la lógica de negocio.
 */
export interface InternshipsRepository {
  // Guarda una nueva solicitud en la base de datos
  create(data: CreateInternshipData): Promise<InternshipApplication>;

  // Lista todas las solicitudes registradas
  findAll(): Promise<InternshipApplication[]>;

  // Busca una solicitud por su ID único
  findById(id: number): Promise<InternshipApplication | null>;

  // Consulta todas las solicitudes asociadas a una matrícula
  findByMatricula(matricula: string): Promise<InternshipApplication[]>;

  // Verifica si existe una solicitud PENDIENTE o APROBADA para la matrícula dada (RN07)
  findActiveByMatricula(
    matricula: string,
  ): Promise<InternshipApplication | null>;

  // Actualiza el estado de una solicitud existente y devuelve el registro actualizado
  updateStatus(
    id: number,
    estado: InternshipStatus,
  ): Promise<InternshipApplication>;
}
