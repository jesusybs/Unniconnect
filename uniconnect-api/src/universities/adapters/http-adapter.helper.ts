import { BadGatewayException, NotFoundException } from '@nestjs/common';

/**
 * Ejecuta una petición GET JSON hacia una API universitaria y normaliza
 * los errores HTTP/red en excepciones estándar de NestJS.
 */
export async function fetchUniversityJson<T>(
  url: string,
  universityName: string,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Error de red';
    throw new BadGatewayException(
      `No se pudo conectar con ${universityName}: ${detail}`,
    );
  }

  if (response.status === 404) {
    throw new NotFoundException(
      `Recurso no encontrado en ${universityName}`,
    );
  }

  if (!response.ok) {
    throw new BadGatewayException(
      `Error HTTP ${response.status} al consultar ${universityName}`,
    );
  }

  return (await response.json()) as T;
}
