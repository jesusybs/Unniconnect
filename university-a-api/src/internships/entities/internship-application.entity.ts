import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * Modalidades permitidas para una pasantía universitaria.
 */
export enum InternshipModality {
  PRESENCIAL = 'PRESENCIAL',
  REMOTA = 'REMOTA',
  HIBRIDA = 'HIBRIDA',
}

/**
 * Estados posibles del ciclo de vida de una solicitud de pasantía.
 */
export enum InternshipStatus {
  PENDIENTE = 'PENDIENTE',
  APROBADA = 'APROBADA',
  RECHAZADA = 'RECHAZADA',
}

/**
 * Entidad TypeORM que representa una solicitud de pasantía en la tabla "internship_applications".
 */
@Entity('internship_applications')
export class InternshipApplication {
  // Clave primaria autogenerada por PostgreSQL
  @PrimaryGeneratedColumn()
  id: number;

  // Matrícula del estudiante solicitante (referencia al registro académico en students)
  @Column({ length: 30 })
  matricula: string;

  // Nombre de la empresa donde realizará la pasantía
  @Column({ length: 150 })
  empresa: string;

  // Área o departamento de la empresa asignado a la pasantía
  @Column({ length: 150 })
  area: string;

  // Duración total solicitada en horas (entre 120 y 480 según RN05)
  @Column({ type: 'int' })
  horas: number;

  // Modalidad de trabajo: PRESENCIAL, REMOTA o HIBRIDA
  @Column({
    type: 'enum',
    enum: InternshipModality,
  })
  modalidad: InternshipModality;

  // Estado de la solicitud; toda solicitud nueva inicia en PENDIENTE
  @Column({
    type: 'enum',
    enum: InternshipStatus,
    default: InternshipStatus.PENDIENTE,
  })
  estado: InternshipStatus;

  // Fecha y hora de registro generada automáticamente al insertar el registro
  @CreateDateColumn({ name: 'fecha_solicitud' })
  fechaSolicitud: Date;
}
