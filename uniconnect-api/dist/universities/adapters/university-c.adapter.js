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
exports.UniversityCAdapter = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let UniversityCAdapter = class UniversityCAdapter {
    config;
    universityId = 'UPDS';
    universityName = 'UPDS Santa Cruz (ASP.NET Core 8 / EF Core)';
    constructor(config) {
        this.config = config;
    }
    async findAll() {
        const baseUrl = this.config.getOrThrow('UNIVERSITY_C_URL');
        const response = await fetch(`${baseUrl}/students`, {
            signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) {
            throw new Error('Error consultando listado de Universidad C');
        }
        const students = (await response.json());
        return students.map((student) => this.adapt(student));
    }
    async findByDocument(document) {
        const baseUrl = this.config.getOrThrow('UNIVERSITY_C_URL');
        const response = await fetch(`${baseUrl}/students/ci/${encodeURIComponent(document)}`, { signal: AbortSignal.timeout(5000) });
        if (!response.ok) {
            throw new Error('Error consultando Universidad C');
        }
        const students = (await response.json());
        return students.map((student) => this.adapt(student));
    }
    adapt(student) {
        const statusMap = {
            VIGENTE: 'ACTIVE',
            SUSPENDIDO: 'INACTIVE',
            EGRESADO: 'GRADUATED',
        };
        const status = statusMap[student.status_code];
        if (!status) {
            throw new Error('Estado académico desconocido en Universidad C');
        }
        const programMap = {
            'Ing. en Sistemas': 'Ingenieria de Sistemas',
            'Ing. Comercial': 'Ingenieria Comercial',
        };
        return {
            universityId: this.universityId,
            enrollmentId: student.est_code,
            document: student.number_identify,
            fullName: `${student.first_name} ${student.last_name}`,
            program: programMap[student.program] ?? student.program,
            semester: student.semester,
            academicYear: Math.ceil(student.semester / 2),
            average: Number(student.final_score),
            status,
        };
    }
};
exports.UniversityCAdapter = UniversityCAdapter;
exports.UniversityCAdapter = UniversityCAdapter = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UniversityCAdapter);
//# sourceMappingURL=university-c.adapter.js.map