import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Students API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  it('GET /api returns Hello World!', () => {
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect('Hello World!');
  });

  it('GET /api/students and filters return 200 with expected payloads', async () => {
    await request(app.getHttpServer())
      .get('/api/students')
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(6);
      });

    await request(app.getHttpServer())
      .get('/api/students/active')
      .expect(200)
      .expect((res) => {
        expect(res.body.every((s: { estado: string }) => s.estado === 'ACTIVO')).toBe(
          true,
        );
      });

    await request(app.getHttpServer())
      .get('/api/students/graduated')
      .expect(200)
      .expect((res) => {
        expect(
          res.body.every((s: { estado: string }) => s.estado === 'GRADUADO'),
        ).toBe(true);
      });

    await request(app.getHttpServer())
      .get('/api/students/semester/4')
      .expect(200)
      .expect((res) => {
        expect(res.body.length).toBe(2);
      });

    await request(app.getHttpServer())
      .get('/api/students/career/sistemas')
      .expect(200)
      .expect((res) => {
        expect(res.body.length).toBe(3);
      });

    await request(app.getHttpServer())
      .get('/api/students/min-average/90')
      .expect(200)
      .expect((res) => {
        expect(res.body.length).toBe(2);
      });

    await request(app.getHttpServer())
      .get('/api/students/stats')
      .expect(200)
      .expect((res) => {
        expect(res.body.totalEstudiantes).toBe(6);
        expect(res.body.activos).toBe(3);
        expect(res.body.graduados).toBe(2);
      });
  });

  it('GET /api/students/:id, document, and validate handle 200, 400, and 404', async () => {
    await request(app.getHttpServer()).get('/api/students/1').expect(200);
    await request(app.getHttpServer()).get('/api/students/abc').expect(400);
    await request(app.getHttpServer()).get('/api/students/0').expect(400);
    await request(app.getHttpServer()).get('/api/students/999').expect(404);

    await request(app.getHttpServer())
      .get('/api/students/semester/abc')
      .expect(400);
    await request(app.getHttpServer())
      .get('/api/students/semester/15')
      .expect(400);

    await request(app.getHttpServer())
      .get('/api/students/min-average/abc')
      .expect(400);
    await request(app.getHttpServer())
      .get('/api/students/min-average/105')
      .expect(400);

    await request(app.getHttpServer())
      .get('/api/students/document/8123456')
      .expect(200);
    await request(app.getHttpServer())
      .get('/api/students/document/0000000')
      .expect(404);

    await request(app.getHttpServer())
      .get('/api/students/validate/UNI-A-2026-001')
      .expect(200)
      .expect((res) => {
        expect(res.body.valido).toBe(true);
      });
    await request(app.getHttpServer())
      .get('/api/students/validate/NO-EXISTE')
      .expect(404);
  });

  afterEach(async () => {
    await app.close();
  });
});
