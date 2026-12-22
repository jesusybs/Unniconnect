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
exports.UniversitiesController = void 0;
const common_1 = require("@nestjs/common");
const universities_service_1 = require("./universities.service");
let UniversitiesController = class UniversitiesController {
    universitiesService;
    constructor(universitiesService) {
        this.universitiesService = universitiesService;
    }
    getHealth() {
        return this.universitiesService.getHealth();
    }
    findAll(search, universityId, program, status, minAverage, maxAverage) {
        return this.universitiesService.findAll({
            search,
            universityId,
            program,
            status,
            minAverage: minAverage !== undefined && minAverage !== '' ? Number(minAverage) : undefined,
            maxAverage: maxAverage !== undefined && maxAverage !== '' ? Number(maxAverage) : undefined,
        });
    }
    findByDocument(document) {
        return this.universitiesService.findByDocument(document);
    }
};
exports.UniversitiesController = UniversitiesController;
__decorate([
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], UniversitiesController.prototype, "getHealth", null);
__decorate([
    (0, common_1.Get)('students'),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('universityId')),
    __param(2, (0, common_1.Query)('program')),
    __param(3, (0, common_1.Query)('status')),
    __param(4, (0, common_1.Query)('minAverage')),
    __param(5, (0, common_1.Query)('maxAverage')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object, String, String]),
    __metadata("design:returntype", void 0)
], UniversitiesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('students/:document'),
    __param(0, (0, common_1.Param)('document')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UniversitiesController.prototype, "findByDocument", null);
exports.UniversitiesController = UniversitiesController = __decorate([
    (0, common_1.Controller)('universities'),
    __metadata("design:paramtypes", [universities_service_1.UniversitiesService])
], UniversitiesController);
//# sourceMappingURL=universities.controller.js.map