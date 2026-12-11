import { IsIn } from 'class-validator';

import { InternshipStatus } from '../entities/internship-application.entity';

/**
 * DTO para actualizar el estado de una solicitud de pasantía (PATCH /api/internships/:id/status).
 * Solo permite transicionar hacia APROBADA o RECHAZADA.
 */
export class UpdateInternshipStatusDto {
  @IsIn([InternshipStatus.APROBADA, InternshipStatus.RECHAZADA], {
    message: 'El estado solo puede actualizarse a APROBADA o RECHAZADA.',
  })
  estado: InternshipStatus.APROBADA | InternshipStatus.RECHAZADA;
}
