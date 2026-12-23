import {
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';

import { AcademicRecord } from './interfaces/academic-record.interface';
import { UNIVERSITY_PROVIDERS } from './interfaces/university-provider.interface';
import type { UniversityProvider } from './interfaces/university-provider.interface';

export interface StudentFilters {
  search?: string;
  universityId?: string;
  program?: string;
  status?: AcademicRecord['status'];
  minAverage?: number;
  maxAverage?: number;
}

/**
 * PATRÓN API COMPOSITION / AGGREGATOR (Microservices.io) + PRINCIPIOS DIP, OCP y SRP:
 * - DIP: recibe `UniversityProvider[]` por token Symbol; no conoce ni NestJS, ni Laravel, ni C#.
 * - OCP: agregar Universidad C no obligó a modificar este servicio.
 * - RESILIENCIA: usa `Promise.allSettled` (NO `Promise.all`) para tolerar fallos parciales.
 */
@Injectable()
export class UniversitiesService {
  constructor(
    @Inject(UNIVERSITY_PROVIDERS)
    private readonly providers: UniversityProvider[],
  ) {}

  /**
   * Consulta en paralelo a todas las universidades, consolida los registros
   * normalizados y aplica los filtros solicitados.
   */
  async findAll(filters: StudentFilters = {}) {
    // Promise.allSettled espera a todas aunque alguna universidad esté caída
    const results = await Promise.allSettled(
      this.providers.map((provider) => provider.findAll()),
    );

    // Extrae solo los registros de las universidades que respondieron con éxito
    const allRecords = results.flatMap((result) =>
      result.status === 'fulfilled' ? result.value : [],
    );

    // Identifica qué universidades fallaron para informar degradación elegante
    const unavailableUniversities = results.flatMap((result, index) =>
      result.status === 'rejected' ? [this.providers[index].universityId] : [],
    );

    // Solo lanza HTTP 503 si TODAS las universidades están caídas
    if (unavailableUniversities.length === this.providers.length) {
      throw new ServiceUnavailableException(
        'Ninguna universidad está disponible',
      );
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

  /**
   * Busca el historial académico consolidado de un estudiante por su documento/CI
   * en todas las universidades integradas.
   */
  async findByDocument(document: string) {
    const results = await Promise.allSettled(
      this.providers.map((provider) => provider.findByDocument(document)),
    );

    const records = results.flatMap((result) =>
      result.status === 'fulfilled' ? result.value : [],
    );

    const unavailableUniversities = results.flatMap((result, index) =>
      result.status === 'rejected' ? [this.providers[index].universityId] : [],
    );

    if (unavailableUniversities.length === this.providers.length) {
      throw new ServiceUnavailableException(
        'Ninguna universidad está disponible',
      );
    }

    return {
      document,
      totalRecords: records.length,
      complete: unavailableUniversities.length === 0,
      unavailableUniversities,
      records,
    };
  }

  /** Verifica en paralelo el estado de salud, latencia y cantidad de registros de cada universidad. */
  async getHealth() {
    const results = await Promise.allSettled(
      this.providers.map(async (provider) => {
        const started = Date.now();
        const records = await provider.findAll();
        return {
          universityId: provider.universityId,
          universityName: provider.universityName,
          status: 'UP' as const,
          recordCount: records.length,
          latencyMs: Date.now() - started,
        };
      }),
    );

    const sources = results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      }
      return {
        universityId: this.providers[index].universityId,
        universityName: this.providers[index].universityName,
        status: 'DOWN' as const,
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

  /** Filtra registros consolidados por universidad, estado, carrera, promedio y texto libre. */
  private applyFilters(
    records: AcademicRecord[],
    filters: StudentFilters,
  ): AcademicRecord[] {
    return records.filter((record) => {
      if (
        filters.universityId &&
        record.universityId.toUpperCase() !== filters.universityId.toUpperCase()
      ) {
        return false;
      }

      if (
        filters.status &&
        record.status.toUpperCase() !== filters.status.toUpperCase()
      ) {
        return false;
      }

      if (
        filters.program &&
        !record.program.toLowerCase().includes(filters.program.toLowerCase())
      ) {
        return false;
      }

      if (
        filters.minAverage !== undefined &&
        !Number.isNaN(filters.minAverage) &&
        record.average < filters.minAverage
      ) {
        return false;
      }

      if (
        filters.maxAverage !== undefined &&
        !Number.isNaN(filters.maxAverage) &&
        record.average > filters.maxAverage
      ) {
        return false;
      }

      if (filters.search) {
        const q = filters.search.toLowerCase().trim();
        const matches =
          record.fullName.toLowerCase().includes(q) ||
          record.document.toLowerCase().includes(q) ||
          record.enrollmentId.toLowerCase().includes(q) ||
          record.program.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });
  }
}
