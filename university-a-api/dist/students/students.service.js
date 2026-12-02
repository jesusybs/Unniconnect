"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentsService = void 0;
const common_1 = require("@nestjs/common");
const students_data_1 = require("./data/students.data");
let StudentsService = class StudentsService {
    students = students_data_1.STUDENTS;
    findByState(estado) {
        return this.students.filter((item) => item.estado === estado);
    }
    normalizeRequiredParam(value, fieldName) {
        const trimmed = value.trim();
        if (!trimmed) {
            throw new common_1.BadRequestException(`El parámetro ${fieldName} no puede estar vacío`);
        }
        return trimmed;
    }
    findAll() {
        return this.students;
    }
    findActive() {
        return this.findByState('ACTIVO');
    }
    findByDocument(documento) {
        const normalized = this.normalizeRequiredParam(documento, 'documento');
        const found = this.students.find((item) => item.documento === normalized);
        if (!found) {
            throw new common_1.NotFoundException(`Estudiante con documento ${normalized} no encontrado`);
        }
        return found;
    }
    validateEnrollment(matricula) {
        const normalized = this.normalizeRequiredParam(matricula, 'matricula');
        const found = this.students.find((item) => item.matricula === normalized);
        if (!found) {
            throw new common_1.NotFoundException(`Estudiante con matrícula ${normalized} no encontrado`);
        }
        return {
            matricula: found.matricula,
            nombreCompleto: `${found.nombres} ${found.apellidos}`,
            carrera: found.carrera,
            semestre: found.semestre,
            estado: found.estado,
            valido: found.estado === 'ACTIVO',
        };
    }
    findOne(id) {
        if (!Number.isInteger(id) || id < 1) {
            throw new common_1.BadRequestException('El id debe ser un entero positivo');
        }
        const found = this.students.find((item) => item.id === id);
        if (!found) {
            throw new common_1.NotFoundException(`Estudiante con id ${id} no encontrado`);
        }
        return found;
    }
    findBySemester(semestre) {
        if (!Number.isInteger(semestre) || semestre < 1 || semestre > 12) {
            throw new common_1.BadRequestException('El semestre debe estar entre 1 y 12');
        }
        return this.students.filter((item) => item.semestre === semestre);
    }
    findByCareer(carrera) {
        const query = this.normalizeRequiredParam(carrera, 'carrera').toLowerCase();
        return this.students.filter((item) => item.carrera.toLowerCase().includes(query));
    }
    findGraduated() {
        return this.findByState('GRADUADO');
    }
    findByMinAverage(minPromedio) {
        if (!Number.isFinite(minPromedio) || minPromedio < 0 || minPromedio > 100) {
            throw new common_1.BadRequestException('El promedio mínimo debe estar entre 0 y 100');
        }
        return this.students.filter((item) => item.promedio >= minPromedio);
    }
    getAcademicStats() {
        const totalEstudiantes = this.students.length;
        const promedioGeneral = totalEstudiantes === 0
            ? 0
            : Number((this.students.reduce((acc, item) => acc + item.promedio, 0) /
                totalEstudiantes).toFixed(2));
        const estudiantesPorCarrera = this.students.reduce((acc, item) => {
            acc[item.carrera] = (acc[item.carrera] ?? 0) + 1;
            return acc;
        }, {});
        return {
            totalEstudiantes,
            activos: this.findByState('ACTIVO').length,
            inactivos: this.findByState('INACTIVO').length,
            graduados: this.findByState('GRADUADO').length,
            promedioGeneral,
            estudiantesPorCarrera,
        };
    }
};
exports.StudentsService = StudentsService;
exports.StudentsService = StudentsService = __decorate([
    (0, common_1.Injectable)()
], StudentsService);
//# sourceMappingURL=students.service.js.map