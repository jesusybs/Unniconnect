import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import { InternshipModality } from '../entities/internship-application.entity';

/**
 * DTO de entrada para registrar una nueva solicitud de pasantía (POST /api/internships).
 * ValidationPipe valida automáticamente tipos, rangos y campos obligatorios antes de llegar al servicio.
 */
export class CreateInternshipDto {
  // Matrícula del estudiante (se eliminan espacios en los extremos)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La matrícula debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'La matrícula es obligatoria.' })
  @MaxLength(30, { message: 'La matrícula no puede superar los 30 caracteres.' })
  matricula: string;

  // RN06: La empresa no puede estar vacía (incluye rechazo de solo espacios)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La empresa debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'La empresa no puede estar vacía.' })
  @MaxLength(150, { message: 'La empresa no puede superar los 150 caracteres.' })
  empresa: string;

  // RN06: El área no puede estar vacía (incluye rechazo de solo espacios)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El área debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El área no puede estar vacía.' })
  @MaxLength(150, { message: 'El área no puede superar los 150 caracteres.' })
  area: string;

  // RN05: La duración debe ser un entero entre 120 y 480 horas
  @IsInt({ message: 'Las horas deben ser un número entero.' })
  @Min(120, { message: 'La duración mínima de la pasantía es de 120 horas.' })
  @Max(480, { message: 'La duración máxima de la pasantía es de 480 horas.' })
  horas: number;

  // Modalidad válida según el catálogo definido en InternshipModality
  @IsEnum(InternshipModality, {
    message: 'La modalidad debe ser PRESENCIAL, REMOTA o HIBRIDA.',
  })
  modalidad: InternshipModality;
}
