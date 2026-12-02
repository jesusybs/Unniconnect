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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentsController = void 0;
const common_1 = require("@nestjs/common");
const students_service_1 = require("./students.service");
let StudentsController = class StudentsController {
    studentsService;
    constructor(studentsService) {
        this.studentsService = studentsService;
    }
    findAll() {
        return this.studentsService.findAll();
    }
    findActive() {
        return this.studentsService.findActive();
    }
    findGraduated() {
        return this.studentsService.findGraduated();
    }
    getAcademicStats() {
        return this.studentsService.getAcademicStats();
    }
    findBySemester(semestre) {
        return this.studentsService.findBySemester(semestre);
    }
    findByCareer(carrera) {
        return this.studentsService.findByCareer(carrera);
    }
    findByMinAverage(promedio) {
        return this.studentsService.findByMinAverage(promedio);
    }
    findByDocument(documento) {
        return this.studentsService.findByDocument(documento);
    }
    validateEnrollment(matricula) {
        return this.studentsService.validateEnrollment(matricula);
    }
    findOne(id) {
        return this.studentsService.findOne(id);
    }
};
exports.StudentsController = StudentsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Array)
], StudentsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('active'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Array)
], StudentsController.prototype, "findActive", null);
__decorate([
    (0, common_1.Get)('graduated'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Array)
], StudentsController.prototype, "findGraduated", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], StudentsController.prototype, "getAcademicStats", null);
__decorate([
    (0, common_1.Get)('semester/:semestre'),
    __param(0, (0, common_1.Param)('semestre', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Array)
], StudentsController.prototype, "findBySemester", null);
__decorate([
    (0, common_1.Get)('career/:carrera'),
    __param(0, (0, common_1.Param)('carrera')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Array)
], StudentsController.prototype, "findByCareer", null);
__decorate([
    (0, common_1.Get)('min-average/:promedio'),
    __param(0, (0, common_1.Param)('promedio', common_1.ParseFloatPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Array)
], StudentsController.prototype, "findByMinAverage", null);
__decorate([
    (0, common_1.Get)('document/:documento'),
    __param(0, (0, common_1.Param)('documento')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Object)
], StudentsController.prototype, "findByDocument", null);
__decorate([
    (0, common_1.Get)('validate/:matricula'),
    __param(0, (0, common_1.Param)('matricula')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Object)
], StudentsController.prototype, "validateEnrollment", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Object)
], StudentsController.prototype, "findOne", null);
exports.StudentsController = StudentsController = __decorate([
    (0, common_1.Controller)('students'),
    __metadata("design:paramtypes", [students_service_1.StudentsService])
], StudentsController);
//# sourceMappingURL=students.controller.js.map