"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UniversityAAdapter = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let UniversityAAdapter = class UniversityAAdapter {
    config;
    universityId = 'UNI-A';
    universityName = 'Universidad A (NestJS / PostgreSQL)';
    constructor(config) {
        this.config = config;
    }
    async findAll() {
        const baseUrl = this.config.getOrThrow('UNIVERSITY_A_URL');
        const response = await fetch(`${baseUrl}/students`, {
            signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) {
            throw new Error('Error consultando listado de Universidad A');
        }
        const students = (await response.json());
        return students.map((student) => this.adapt(student));
    }
    async findByDocument(document) {
        const baseUrl = this.config.getOrThrow('UNIVERSITY_A_URL');
        const response = await fetch(`${baseUrl}/students/document/${encodeURIComponent(document)}`, { signal: AbortSignal.timeout(5000) });
        if (!response.ok) {
            throw new Error('Error consultando Universidad A');
        }
        const students = (await response.json());
        return students.map((student) => this.adapt(student));
    }
    adapt(student) {
        const statusMap = {
            ACTIVO: 'ACTIVE',
            INACTIVO: 'INACTIVE',
            GRADUADO: 'GRADUATED',
        };
        return {
            universityId: this.universityId,
            enrollmentId: student.matricula,
            document: student.documento,
            fullName: `${student.nombres} ${student.apellidos}`,
            program: student.carrera,
            semester: student.semestre,
            academicYear: Math.ceil(student.semestre / 2),
            average: student.promedio,
            status: statusMap[student.estado],
        };
    }
};
exports.UniversityAAdapter = UniversityAAdapter;
exports.UniversityAAdapter = UniversityAAdapter = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UniversityAAdapter);
//# sourceMappingURL=university-a.adapter.js.map