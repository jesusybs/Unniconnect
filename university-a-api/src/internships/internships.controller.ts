import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';

import { CreateInternshipDto } from './dto/create-internship.dto';
import { UpdateInternshipStatusDto } from './dto/update-internship-status.dto';
import { InternshipsService } from './internships.service';

/**
 * Controlador HTTP para el módulo de solicitudes de pasantías.
 * Expone los endpoints bajo la ruta base /api/internships.
 */
@Controller('internships')
export class InternshipsController {
  constructor(private readonly internshipsService: InternshipsService) {}

  // POST /api/internships -> Registra una nueva solicitud de pasantía (HTTP 201)
  @Post()
  create(@Body() dto: CreateInternshipDto) {
    return this.internshipsService.create(dto);
  }

  // GET /api/internships -> Lista todas las solicitudes registradas (HTTP 200)
  @Get()
  findAll() {
    return this.internshipsService.findAll();
  }

  // GET /api/internships/student/:matricula -> Consulta solicitudes por matrícula
  // Se define antes de :id para evitar que "student" sea interpretado como un parámetro numérico
  @Get('student/:matricula')
  findByMatricula(@Param('matricula') matricula: string) {
    return this.internshipsService.findByMatricula(matricula);
  }

  // GET /api/internships/:id -> Busca una solicitud por su ID numérico (HTTP 200 o 404)
  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.internshipsService.findById(id);
  }

  // PATCH /api/internships/:id/status -> Aprueba o rechaza una solicitud pendiente
  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateInternshipStatusDto,
  ) {
    return this.internshipsService.updateStatus(id, dto);
  }
}
