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
exports.UniversitiesService = void 0;
const common_1 = require("@nestjs/common");
const university_provider_interface_1 = require("./interfaces/university-provider.interface");
let UniversitiesService = class UniversitiesService {
    providers;
    constructor(providers) {
        this.providers = providers;
    }
    async findAll(filters = {}) {
        const results = await Promise.allSettled(this.providers.map((provider) => provider.findAll()));
        const allRecords = results.flatMap((result) => result.status === 'fulfilled' ? result.value : []);
        const unavailableUniversities = results.flatMap((result, index) => result.status === 'rejected' ? [this.providers[index].universityId] : []);
        if (unavailableUniversities.length === this.providers.length) {
            throw new common_1.ServiceUnavailableException('Ninguna universidad está disponible');
        }
        const filteredRecords = this.applyFilters(allRecords, filters);
        return {
            totalRecords: filteredRecords.length,
            totalUnfiltered: allRecords.length,
            complete: unavailableUniversities.length === 0,
            unavailableUniversities,
            filtersApplied: filters,
            records: filteredRecords,
        };
    }
    async findByDocument(document) {
        const results = await Promise.allSettled(this.providers.map((provider) => provider.findByDocument(document)));
        const records = results.flatMap((result) => result.status === 'fulfilled' ? result.value : []);
        const unavailableUniversities = results.flatMap((result, index) => result.status === 'rejected' ? [this.providers[index].universityId] : []);
        if (unavailableUniversities.length === this.providers.length) {
            throw new common_1.ServiceUnavailableException('Ninguna universidad está disponible');
        }
        return {
            document,
            totalRecords: records.length,
            complete: unavailableUniversities.length === 0,
            unavailableUniversities,
            records,
        };
    }
    async getHealth() {
        const results = await Promise.allSettled(this.providers.map(async (provider) => {
            const started = Date.now();
            const records = await provider.findAll();
            return {
                universityId: provider.universityId,
                universityName: provider.universityName,
                status: 'UP',
                recordCount: records.length,
                latencyMs: Date.now() - started,
            };
        }));
        const sources = results.map((result, index) => {
            if (result.status === 'fulfilled') {
                return result.value;
            }
            return {
                universityId: this.providers[index].universityId,
                universityName: this.providers[index].universityName,
                status: 'DOWN',
                recordCount: 0,
                latencyMs: null,
            };
        });
        const upCount = sources.filter((s) => s.status === 'UP').length;
        return {
            status: upCount === sources.length ? 'HEALTHY' : upCount > 0 ? 'DEGRADED' : 'DOWN',
            activeUniversities: upCount,
            totalUniversities: sources.length,
            sources,
        };
    }
    applyFilters(records, filters) {
        return records.filter((record) => {
            if (filters.universityId &&
                record.universityId.toUpperCase() !== filters.universityId.toUpperCase()) {
                return false;
            }
            if (filters.status &&
                record.status.toUpperCase() !== filters.status.toUpperCase()) {
                return false;
            }
            if (filters.program &&
                !record.program.toLowerCase().includes(filters.program.toLowerCase())) {
                return false;
            }
            if (filters.minAverage !== undefined &&
                !Number.isNaN(filters.minAverage) &&
                record.average < filters.minAverage) {
                return false;
            }
            if (filters.maxAverage !== undefined &&
                !Number.isNaN(filters.maxAverage) &&
                record.average > filters.maxAverage) {
                return false;
            }
            if (filters.search) {
                const q = filters.search.toLowerCase().trim();
                const matches = record.fullName.toLowerCase().includes(q) ||
                    record.document.toLowerCase().includes(q) ||
                    record.enrollmentId.toLowerCase().includes(q) ||
                    record.program.toLowerCase().includes(q);
                if (!matches)
                    return false;
            }
            return true;
        });
    }
};
exports.UniversitiesService = UniversitiesService;
exports.UniversitiesService = UniversitiesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(university_provider_interface_1.UNIVERSITY_PROVIDERS)),
    __metadata("design:paramtypes", [Array])
], UniversitiesService);
//# sourceMappingURL=universities.service.js.map