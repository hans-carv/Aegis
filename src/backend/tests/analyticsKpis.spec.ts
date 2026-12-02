import request from 'supertest';
import app from '../src/app';
import jwt from 'jsonwebtoken';
import { pool, query } from '../src/config/db';

describe('SCRUM-123 / SCRUM-124: Dashboard de KPIs y Analytics', () => {
  const secret = process.env.JWT_SECRET || 'aegis_teocat_super_secret_key_2026';
  let adminToken: string;
  let usuarioToken: string;
  let userId: string;
  let gatoId: string;

  beforeAll(async () => {
    const userRes = await query('SELECT id FROM public.usuarios LIMIT 1');
    userId = userRes.rows[0].id;
    adminToken = jwt.sign({ id: userId, email: 'admin@teocat.bo', rol: 'ADMIN' }, secret);
    usuarioToken = jwt.sign({ id: userId, email: 'user@teocat.bo', rol: 'USUARIO' }, secret);

    const gRes = await query(
      `INSERT INTO public.gatos (nombre, codigo_felino, estado, esterilizado)
       VALUES ('KPI Cat', $1, 'DISPONIBLE', TRUE)
       RETURNING id`,
      [`KPI-${Date.now()}`]
    );
    gatoId = gRes.rows[0].id;
  });

  afterAll(async () => {
    if (gatoId) {
      await query('DELETE FROM public.gatos WHERE id = $1', [gatoId]);
    }
    await pool.end();
  });

  it('DoD 1 y 2: Retorna 200 OK con métricas agregadas y refleja cambios de estado en tiempo real', async () => {
    const res1 = await request(app)
      .get('/api/admin/analytics/kpis')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res1.status).toBe(200);
    expect(res1.body.ok).toBe(true);
    expect(res1.body.poblacionGatos.total).toBeGreaterThanOrEqual(1);
    expect(res1.body.adopciones).toHaveProperty('tasaConversionPorcentaje');
    expect(res1.body.ocupacionSala).toHaveProperty('aforoSemanalConfigurado');
    expect(Array.isArray(res1.body.motivosRechazo)).toBe(true);

    const disponiblesAntes = res1.body.poblacionGatos.porEstado.DISPONIBLE || 0;
    const adoptadosAntes = res1.body.poblacionGatos.porEstado.ADOPTADO || 0;

    // Cambio de estado en tiempo real
    await query(`UPDATE public.gatos SET estado = 'ADOPTADO' WHERE id = $1`, [gatoId]);

    const res2 = await request(app)
      .get('/api/admin/analytics/kpis')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res2.status).toBe(200);
    expect(res2.body.poblacionGatos.porEstado.DISPONIBLE || 0).toBe(disponiblesAntes - 1);
    expect(res2.body.poblacionGatos.porEstado.ADOPTADO || 0).toBe(adoptadosAntes + 1);
  });

  it('DoD 3: Soporta filtros por periodo mensual, trimestral y anual (200 OK) y rechaza inválidos (400)', async () => {
    for (const periodo of ['mensual', 'trimestral', 'anual']) {
      const res = await request(app)
        .get(`/api/admin/analytics/kpis?periodo=${periodo}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.filtro.periodo).toBe(periodo);
      expect(res.body.filtro.fechaInicio).toBeTruthy();
    }

    const resBad = await request(app)
      .get('/api/admin/analytics/kpis?periodo=invalido')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(resBad.status).toBe(400);
  });

  it('DoD 4: Acceso restringido exclusivamente a ADMIN (403 Forbidden para otros roles)', async () => {
    const res = await request(app)
      .get('/api/admin/analytics/kpis')
      .set('Authorization', `Bearer ${usuarioToken}`);

    expect(res.status).toBe(403);
  });
});
