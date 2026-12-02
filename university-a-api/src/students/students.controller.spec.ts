import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';

describe('StudentsController', () => {
  let controller: StudentsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StudentsController],
      providers: [StudentsService],
    }).compile();

    controller = module.get<StudentsController>(StudentsController);
  });

  it('returns all students', () => {
    const all = controller.findAll();
    expect(all.length).toBeGreaterThanOrEqual(6);
  });

  it('returns only active students', () => {
    const active = controller.findActive();
    expect(active.length).toBeGreaterThan(0);
    expect(active.every((s) => s.estado === 'ACTIVO')).toBe(true);
  });

  it('returns only graduated students', () => {
    const graduated = controller.findGraduated();
    expect(graduated.length).toBeGreaterThan(0);
    expect(graduated.every((s) => s.estado === 'GRADUADO')).toBe(true);
  });

  it('finds a student by document and throws when missing', () => {
    const student = controller.findByDocument('8123456');
    expect(student.matricula).toBe('UNI-A-2026-001');
    expect(() => controller.findByDocument('0000000')).toThrow(
      NotFoundException,
    );
  });

  it('validates enrollment for active and inactive/graduated students', () => {
    const activeResult = controller.validateEnrollment('UNI-A-2026-001');
    expect(activeResult.estado).toBe('ACTIVO');
    expect(activeResult.valido).toBe(true);

    const inactiveResult = controller.validateEnrollment('UNI-A-2025-003');
    expect(inactiveResult.estado).toBe('INACTIVO');
    expect(inactiveResult.valido).toBe(false);

    expect(() => controller.validateEnrollment('NO-EXISTE')).toThrow(
      NotFoundException,
    );
  });

  it('finds a student by id and throws when missing', () => {
    expect(controller.findOne(1).id).toBe(1);
    expect(() => controller.findOne(999)).toThrow(NotFoundException);
  });

  it('filters by semester, career, and minimum average', () => {
    const sem4 = controller.findBySemester(4);
    expect(sem4.length).toBeGreaterThan(0);
    expect(sem4.every((s) => s.semestre === 4)).toBe(true);

    const sistemas = controller.findByCareer('sistemas');
    expect(sistemas.length).toBeGreaterThan(0);
    expect(
      sistemas.every((s) => s.carrera.toLowerCase().includes('sistemas')),
    ).toBe(true);

    const highAvg = controller.findByMinAverage(90);
    expect(highAvg.length).toBeGreaterThan(0);
    expect(highAvg.every((s) => s.promedio >= 90)).toBe(true);
  });

  it('computes academic statistics accurately', () => {
    const stats = controller.getAcademicStats();
    expect(stats.totalEstudiantes).toBe(6);
    expect(stats.activos + stats.inactivos + stats.graduados).toBe(6);
    expect(stats.promedioGeneral).toBeGreaterThan(0);
    expect(stats.estudiantesPorCarrera['Ingeniería de Sistemas']).toBe(3);
  });

  it('rejects out-of-range or empty parameters with BadRequestException', () => {
    expect(() => controller.findOne(0)).toThrow(BadRequestException);
    expect(() => controller.findBySemester(0)).toThrow(BadRequestException);
    expect(() => controller.findBySemester(13)).toThrow(BadRequestException);
    expect(() => controller.findByMinAverage(-1)).toThrow(BadRequestException);
    expect(() => controller.findByMinAverage(101)).toThrow(BadRequestException);
    expect(() => controller.findByCareer('   ')).toThrow(BadRequestException);
    expect(() => controller.findByDocument('   ')).toThrow(BadRequestException);
    expect(() => controller.validateEnrollment('   ')).toThrow(
      BadRequestException,
    );
  });
});
