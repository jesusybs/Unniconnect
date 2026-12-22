"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UniversitiesModule = void 0;
const common_1 = require("@nestjs/common");
const universities_controller_1 = require("./universities.controller");
const universities_service_1 = require("./universities.service");
const university_a_adapter_1 = require("./adapters/university-a.adapter");
const university_b_adapter_1 = require("./adapters/university-b.adapter");
const university_c_adapter_1 = require("./adapters/university-c.adapter");
const university_provider_interface_1 = require("./interfaces/university-provider.interface");
let UniversitiesModule = class UniversitiesModule {
};
exports.UniversitiesModule = UniversitiesModule;
exports.UniversitiesModule = UniversitiesModule = __decorate([
    (0, common_1.Module)({
        controllers: [universities_controller_1.UniversitiesController],
        providers: [
            universities_service_1.UniversitiesService,
            university_a_adapter_1.UniversityAAdapter,
            university_b_adapter_1.UniversityBAdapter,
            university_c_adapter_1.UniversityCAdapter,
            {
                provide: university_provider_interface_1.UNIVERSITY_PROVIDERS,
                useFactory: (universityA, universityB, universityC) => [universityA, universityB, universityC],
                inject: [university_a_adapter_1.UniversityAAdapter, university_b_adapter_1.UniversityBAdapter, university_c_adapter_1.UniversityCAdapter],
            },
        ],
    })
], UniversitiesModule);
//# sourceMappingURL=universities.module.js.map