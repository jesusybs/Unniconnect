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
exports.UniversityBAdapter = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let UniversityBAdapter = class UniversityBAdapter {
    config;
    universityId = 'UNI-B';
    universityName = 'Universidad B (Laravel / MySQL)';
    constructor(config) {
        this.config = config;
    }
    async findAll() {
        const baseUrl = this.config.getOrThrow('UNIVERSITY_B_URL');
        const response = await fetch(`${baseUrl}/students`, {
            signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) {
            throw new Error('Error consultando listado de Universidad B');
        }
        const students = (await response.json());
        return students.map((student) => this.adapt(student));
    }
    async findByDocument(document) {
        const baseUrl = this.config.getOrThrow('UNIVERSITY_B_URL');
        const response = await fetch(`${baseUrl}/identity/${encodeURIComponent(document)}`, { signal: AbortSignal.timeout(5000) });
        if (!response.ok) {
            throw new Error('Error consultando Universidad B');
        }
        const students = (await response.json());
        return students.map((student) => this.adapt(student));
    }
    adapt(student) {
        const statusMap = {
            0: 'INACTIVE',
            1: 'ACTIVE',
            2: 'GRADUATED',
        };
        const status = statusMap[student.academic_status];
        if (!status) {
            throw new Error('Estado académico desconocido en Universidad B');
        }
        const programMap = {
            'Systems Engineering': 'Ingenieria de Sistemas',
            'Business Administration': 'Administracion de Empresas',
            'Industrial Engineering': 'Ingenieria Industrial',
        };
        return {
            universityId: this.universityId,
            enrollmentId: student.student_code,
            document: student.identity_number,
            fullName: `${student.first_name} ${student.last_name}`,
            program: programMap[student.program] ?? student.program,
            semester: null,
            academicYear: student.academic_level,
            average: Number((student.gpa * 5).toFixed(2)),
            status,
        };
    }
};
exports.UniversityBAdapter = UniversityBAdapter;
exports.UniversityBAdapter = UniversityBAdapter = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UniversityBAdapter);
//# sourceMappingURL=university-b.adapter.js.map