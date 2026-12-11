import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { StudentsService } from '../students/students.service';
import { CreateInternshipDto } from './dto/create-internship.dto';
import { UpdateInternshipStatusDto } from './dto/update-internship-status.dto';
import {
  InternshipApplication,
  InternshipStatus,
} from './entities/internship-application.entity';
import { INTERNSHIPS_REPOSITORY } from './repositories/internship.repository.interface';
import type { InternshipsRepository } from './repositories/internship.repository.interface';

/**
 * Servicio de negocio para la gestión de solicitudes de pasantías.
 * Aplica todas las reglas académicas (RN01-RN07) y delega el acceso a datos
 * al contrato InternshipsRepository (Patrón Repository).
 */
@Injectable()
export class InternshipsService {
  constructor(
    @Inject(INTERNSHIPS_REPOSITORY)
    private readonly repository: InternshipsRepository,
    // Reutilizamos StudentsService del módulo students para validar los datos académicos
    private readonly studentsService: StudentsService,
  ) {}

  /**
   * Registra una nueva solicitud de pasantía verificando todos los requisitos académicos.
   */
  async create(dto: CreateInternshipDto): Promise<InternshipApplication> {
    const matricula = dto.matricula.trim();
    const empresa = dto.empresa.trim();
    const area = dto.area.trim();

    // RN06: Empresa y área no pueden estar vacías
    if (!empresa || !area) {
      throw new BadRequestException(
        'Los campos empresa y área son obligatorios y no pueden estar vacíos.',
      );
    }

    // RN05: La duración debe estar entre 120 y 480 horas
    if (dto.horas < 120 || dto.horas > 480) {
      throw new BadRequestException(
        'La duración de la pasantía debe estar entre 120 y 480 horas.',
      );
    }

    // RN01: La matrícula debe existir en Universidad A
    const student = await this.studentsService.findByEnrollment(matricula);
    if (!student) {
      throw new NotFoundException(
        `No existe ningún estudiante registrado con la matrícula ${matricula}.`,
      );
    }

    // RN02: El estudiante debe estar en estado ACTIVO
    if (student.estado !== 'ACTIVO') {
      throw new UnprocessableEntityException(
        `El estudiante debe tener estado ACTIVO para solicitar pasantías (estado actual: ${student.estado}).`,
      );
    }

    // RN03: Debe cursar quinto semestre o superior
    if (student.semestre < 5) {
      throw new UnprocessableEntityException(
        `El estudiante debe cursar al menos quinto semestre (semestre actual: ${student.semestre}).`,
      );
    }

    // RN04: Debe tener promedio igual o superior a 80
    if (student.promedio < 80) {
      throw new UnprocessableEntityException(
        `El estudiante debe tener un promedio mínimo de 80 (promedio actual: ${student.promedio}).`,
      );
    }

    // RN07: No puede existir otra solicitud PENDIENTE o APROBADA para la misma matrícula
    const existingActive =
      await this.repository.findActiveByMatricula(matricula);
    if (existingActive) {
      throw new ConflictException(
        `El estudiante ${matricula} ya tiene una solicitud en estado ${existingActive.estado}.`,
      );
    }

    // Toda solicitud nueva inicia en estado PENDIENTE
    return this.repository.create({
      matricula,
      empresa,
      area,
      horas: dto.horas,
      modalidad: dto.modalidad,
      estado: InternshipStatus.PENDIENTE,
    });
  }

  // Lista todas las solicitudes de pasantía registradas
  findAll(): Promise<InternshipApplication[]> {
    return this.repository.findAll();
  }

  // Busca una solicitud por su ID; lanza 404 si no existe
  async findById(id: number): Promise<InternshipApplication> {
    const application = await this.repository.findById(id);
    if (!application) {
      throw new NotFoundException(
        `No se encontró la solicitud de pasantía con ID ${id}.`,
      );
    }
    return application;
  }

  // Consulta todas las solicitudes registradas para una matrícula específica
  findByMatricula(matricula: string): Promise<InternshipApplication[]> {
    return this.repository.findByMatricula(matricula.trim());
  }

  /**
   * Actualiza el estado de una solicitud (PENDIENTE -> APROBADA o RECHAZADA).
   * Impide modificar solicitudes que ya fueron aprobadas o rechazadas.
   */
  async updateStatus(
    id: number,
    dto: UpdateInternshipStatusDto,
  ): Promise<InternshipApplication> {
    const application = await this.findById(id);

    // Solo se permiten transiciones desde PENDIENTE
    if (application.estado !== InternshipStatus.PENDIENTE) {
      throw new ConflictException(
        `No se puede modificar una solicitud que ya está en estado ${application.estado}.`,
      );
    }

    return this.repository.updateStatus(id, dto.estado);
  }
}
