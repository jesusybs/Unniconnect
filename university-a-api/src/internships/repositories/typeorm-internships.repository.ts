import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import {
  InternshipApplication,
  InternshipStatus,
} from '../entities/internship-application.entity';
import {
  CreateInternshipData,
  InternshipsRepository,
} from './internship.repository.interface';

/**
 * Implementación concreta del repositorio de pasantías usando TypeORM y PostgreSQL.
 */
@Injectable()
export class TypeOrmInternshipsRepository implements InternshipsRepository {
  constructor(
    @InjectRepository(InternshipApplication)
    private readonly repository: Repository<InternshipApplication>,
  ) {}

  // Crea la entidad y la persiste en la tabla internship_applications
  async create(data: CreateInternshipData): Promise<InternshipApplication> {
    const application = this.repository.create(data);
    return this.repository.save(application);
  }

  // Retorna todas las solicitudes ordenadas de la más reciente a la más antigua
  findAll(): Promise<InternshipApplication[]> {
    return this.repository.find({
      order: { id: 'DESC' },
    });
  }

  // Busca una solicitud puntual por su clave primaria
  findById(id: number): Promise<InternshipApplication | null> {
    return this.repository.findOneBy({ id });
  }

  // Devuelve el historial de solicitudes de un estudiante según su matrícula
  findByMatricula(matricula: string): Promise<InternshipApplication[]> {
    return this.repository.find({
      where: { matricula },
      order: { id: 'DESC' },
    });
  }

  // Busca si el estudiante ya tiene una solicitud en curso (PENDIENTE) o ya aprobada (APROBADA)
  findActiveByMatricula(
    matricula: string,
  ): Promise<InternshipApplication | null> {
    return this.repository.findOne({
      where: {
        matricula,
        estado: In([InternshipStatus.PENDIENTE, InternshipStatus.APROBADA]),
      },
    });
  }

  // Actualiza únicamente el campo estado y retorna la entidad resultante
  async updateStatus(
    id: number,
    estado: InternshipStatus,
  ): Promise<InternshipApplication> {
    await this.repository.update({ id }, { estado });
    const updated = await this.findById(id);
    if (!updated) {
      throw new Error(`InternshipApplication ${id} not found after update`);
    }
    return updated;
  }
}
