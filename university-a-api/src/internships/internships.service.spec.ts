import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { Student } from '../students/interfaces/student.interface';
import { StudentsService } from '../students/students.service';
import {
  InternshipApplication,
  InternshipModality,
  InternshipStatus,
} from './entities/internship-application.entity';
import { InternshipsService } from './internships.service';
import {
  INTERNSHIPS_REPOSITORY,
  InternshipsRepository,
} from './repositories/internship.repository.interface';

// Datos de prueba alineados con los estudiantes de referencia de la evaluación
const MOCK_STUDENTS: Record<string, Student> = {
  'UA-2026-001': {
    id: 1,
    matricula: 'UA-2026-001',
    documento: '777776',
    nombres: 'Carlos',
    apellidos: 'Perez',
    carrera: 'Ingenieria de Sistemas',
    semestre: 7,
    promedio: 85,
    estado: 'ACTIVO',
  },
  'UA-2026-002': {
    id: 2,
    matricula: 'UA-2026-002',
    documento: '777777',
    nombres: 'Maria',
    apellidos: 'Lopez',
    carrera: 'Administracion de Empresas',
    semestre: 5,
    promedio: 92,
    estado: 'ACTIVO',
  },
  'UA-2026-003': {
    id: 3,
    matricula: 'UA-2026-003',
    documento: '777778',
    nombres: 'Luis',
    apellidos: 'Rojas',
    carrera: 'Ingenieria Industrial',
    semestre: 3,
    promedio: 76,
    estado: 'INACTIVO',
  },
  'UA-2026-004': {
    id: 4,
    matricula: 'UA-2026-004',
    documento: '7777769',
    nombres: 'Ana',
    apellidos: 'Vargas',
    carrera: 'Ingenieria de Sistemas',
    semestre: 10,
    promedio: 88,
    estado: 'GRADUADO',
  },
};

describe('InternshipsService', () => {
  let service: InternshipsService;
  let repository: jest.Mocked<InternshipsRepository>;

  beforeEach(async () => {
    const mockRepository: jest.Mocked<InternshipsRepository> = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findByMatricula: jest.fn(),
      findActiveByMatricula: jest.fn(),
      updateStatus: jest.fn(),
    };

    const mockStudentsService = {
      findByEnrollment: jest.fn((matricula: string) =>
        Promise.resolve(MOCK_STUDENTS[matricula] ?? null),
      ),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InternshipsService,
        {
          provide: INTERNSHIPS_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: StudentsService,
          useValue: mockStudentsService,
        },
      ],
    }).compile();

    service = module.get<InternshipsService>(InternshipsService);
    repository = module.get(INTERNSHIPS_REPOSITORY);
  });

  // CP01: Registrar UA-2026-001, 240 horas -> Éxito en estado PENDIENTE
  it('CP01: registra solicitud válida para UA-2026-001 con 240 horas', async () => {
    repository.findActiveByMatricula.mockResolvedValue(null);
    const created: InternshipApplication = {
      id: 1,
      matricula: 'UA-2026-001',
      empresa: 'Soluciones Tecnologicas SCZ',
      area: 'Desarrollo de Software',
      horas: 240,
      modalidad: InternshipModality.HIBRIDA,
      estado: InternshipStatus.PENDIENTE,
      fechaSolicitud: new Date('2026-12-11T12:00:00.000Z'),
    };
    repository.create.mockResolvedValue(created);

    const result = await service.create({
      matricula: 'UA-2026-001',
      empresa: 'Soluciones Tecnologicas SCZ',
      area: 'Desarrollo de Software',
      horas: 240,
      modalidad: InternshipModality.HIBRIDA,
    });

    expect(result.estado).toBe(InternshipStatus.PENDIENTE);
    expect(result.id).toBe(1);
  });

  // CP02: Registrar UA-2026-002, 180 horas -> Éxito
  it('CP02: registra solicitud válida para UA-2026-002 con 180 horas', async () => {
    repository.findActiveByMatricula.mockResolvedValue(null);
    repository.create.mockResolvedValue({
      id: 2,
      matricula: 'UA-2026-002',
      empresa: 'Banco SCZ',
      area: 'Finanzas',
      horas: 180,
      modalidad: InternshipModality.PRESENCIAL,
      estado: InternshipStatus.PENDIENTE,
      fechaSolicitud: new Date(),
    });

    const result = await service.create({
      matricula: 'UA-2026-002',
      empresa: 'Banco SCZ',
      area: 'Finanzas',
      horas: 180,
      modalidad: InternshipModality.PRESENCIAL,
    });

    expect(result.matricula).toBe('UA-2026-002');
    expect(result.estado).toBe(InternshipStatus.PENDIENTE);
  });

  // CP03: UA-2026-003 (INACTIVO, sem 3, prom 76) -> Rechazo
  it('CP03: rechaza solicitud de estudiante INACTIVO (UA-2026-003)', async () => {
    await expect(
      service.create({
        matricula: 'UA-2026-003',
        empresa: 'Empresa X',
        area: 'Redes',
        horas: 200,
        modalidad: InternshipModality.REMOTA,
      }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  // CP04: UA-2026-004 (GRADUADO) -> Rechazo
  it('CP04: rechaza solicitud de estudiante GRADUADO (UA-2026-004)', async () => {
    await expect(
      service.create({
        matricula: 'UA-2026-004',
        empresa: 'Empresa X',
        area: 'Redes',
        horas: 200,
        modalidad: InternshipModality.REMOTA,
      }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  // CP05: Matrícula inexistente -> NotFoundException (HTTP 404)
  it('CP05: lanza NotFoundException para matrícula inexistente', async () => {
    await expect(
      service.create({
        matricula: 'UA-9999-999',
        empresa: 'Empresa X',
        area: 'Redes',
        horas: 200,
        modalidad: InternshipModality.REMOTA,
      }),
    ).rejects.toThrow(NotFoundException);
  });

  // CP06: Registrar con 80 horas -> BadRequestException (HTTP 400)
  it('CP06: lanza BadRequestException si las horas son menores a 120', async () => {
    await expect(
      service.create({
        matricula: 'UA-2026-001',
        empresa: 'Empresa X',
        area: 'Redes',
        horas: 80,
        modalidad: InternshipModality.REMOTA,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  // CP07: Segunda solicitud pendiente o aprobada -> ConflictException (HTTP 409)
  it('CP07: lanza ConflictException si ya existe una solicitud PENDIENTE o APROBADA', async () => {
    repository.findActiveByMatricula.mockResolvedValue({
      id: 1,
      matricula: 'UA-2026-001',
      empresa: 'Empresa X',
      area: 'Redes',
      horas: 240,
      modalidad: InternshipModality.HIBRIDA,
      estado: InternshipStatus.PENDIENTE,
      fechaSolicitud: new Date(),
    });

    await expect(
      service.create({
        matricula: 'UA-2026-001',
        empresa: 'Otra Empresa',
        area: 'Backend',
        horas: 200,
        modalidad: InternshipModality.REMOTA,
      }),
    ).rejects.toThrow(ConflictException);
  });

  // CP09: Aprobar una solicitud pendiente -> Actualiza a APROBADA
  it('CP09: aprueba una solicitud en estado PENDIENTE', async () => {
    repository.findById.mockResolvedValue({
      id: 1,
      matricula: 'UA-2026-001',
      empresa: 'Empresa X',
      area: 'Desarrollo',
      horas: 240,
      modalidad: InternshipModality.HIBRIDA,
      estado: InternshipStatus.PENDIENTE,
      fechaSolicitud: new Date(),
    });
    repository.updateStatus.mockResolvedValue({
      id: 1,
      matricula: 'UA-2026-001',
      empresa: 'Empresa X',
      area: 'Desarrollo',
      horas: 240,
      modalidad: InternshipModality.HIBRIDA,
      estado: InternshipStatus.APROBADA,
      fechaSolicitud: new Date(),
    });

    const result = await service.updateStatus(1, {
      estado: InternshipStatus.APROBADA,
    });

    expect(result.estado).toBe(InternshipStatus.APROBADA);
  });

  // CP10: Modificar una solicitud aprobada -> ConflictException (HTTP 409)
  it('CP10: impide modificar una solicitud ya APROBADA', async () => {
    repository.findById.mockResolvedValue({
      id: 1,
      matricula: 'UA-2026-001',
      empresa: 'Empresa X',
      area: 'Desarrollo',
      horas: 240,
      modalidad: InternshipModality.HIBRIDA,
      estado: InternshipStatus.APROBADA,
      fechaSolicitud: new Date(),
    });

    await expect(
      service.updateStatus(1, { estado: InternshipStatus.RECHAZADA }),
    ).rejects.toThrow(ConflictException);
  });

  // CP11: Buscar solicitud inexistente -> NotFoundException (HTTP 404)
  it('CP11: lanza NotFoundException al buscar un ID inexistente', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.findById(999)).rejects.toThrow(NotFoundException);
  });
});
