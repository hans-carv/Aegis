import request from 'supertest';
import app from '../src/app';
import jwt from 'jsonwebtoken';
import { pool, query } from '../src/config/db';

describe('SCRUM-108 / SCRUM-109: Alertas preventivas sanitarias', () => {
  const secret = process.env.JWT_SECRET || 'aegis_teocat_super_secret_key_2026';
  let adminToken: string;
  let usuarioToken: string;
  let userId: string;
  let gatoVencidaId: string;
  let gatoProximaId: string;
  let gatoCastracionId: string;

  beforeAll(async () => {
    const userRes = await query('SELECT id FROM public.usuarios LIMIT 1');
    userId = userRes.rows[0].id;
    adminToken = jwt.sign({ id: userId, email: 'admin@teocat.bo', rol: 'ADMIN' }, secret);
    usuarioToken = jwt.sign({ id: userId, email: 'user@teocat.bo', rol: 'USUARIO' }, secret);

    const ts = Date.now();

    // 1. Gato esterilizado con vacuna vencida (rojo)
    const g1 = await query(
      `INSERT INTO public.gatos (nombre, codigo_felino, estado, esterilizado, edad_meses)
       VALUES ('Gato Vencida', $1, 'DISPONIBLE', TRUE, 12)
       RETURNING id`,
      [`ALR-VENC-${ts}`]
    );
    gatoVencidaId = g1.rows[0].id;

    await query(
      `INSERT INTO public.controles_inmunologicos
         (gato_id, tipo_control, nombre_biologico, fecha_aplicacion, fecha_proximo_refuerzo, registrado_por)
       VALUES ($1, 'VACUNA', 'Rabia', CURRENT_DATE - INTERVAL '370 days', CURRENT_DATE - INTERVAL '5 days', $2)`,
      [gatoVencidaId, userId]
    );

    // 2. Gato esterilizado con refuerzo próximo en 3 días (amarillo)
    const g2 = await query(
      `INSERT INTO public.gatos (nombre, codigo_felino, estado, esterilizado, edad_meses)
       VALUES ('Gato Proxima', $1, 'DISPONIBLE', TRUE, 10)
       RETURNING id`,
      [`ALR-PROX-${ts}`]
    );
    gatoProximaId = g2.rows[0].id;

    await query(
      `INSERT INTO public.controles_inmunologicos
         (gato_id, tipo_control, nombre_biologico, fecha_aplicacion, fecha_proximo_refuerzo, registrado_por)
       VALUES ($1, 'DESPARASITACION', 'Drontal', CURRENT_DATE - INTERVAL '87 days', CURRENT_DATE + INTERVAL '3 days', $2)`,
      [gatoProximaId, userId]
    );

    // 3. Cachorro >= 6 meses sin esterilizar (castración pendiente)
    const g3 = await query(
      `INSERT INTO public.gatos (nombre, codigo_felino, estado, esterilizado, edad_meses)
       VALUES ('Cachorro Sin Castrar', $1, 'ADOPTADO', FALSE, 6)
       RETURNING id`,
      [`ALR-CAST-${ts}`]
    );
    gatoCastracionId = g3.rows[0].id;
  });

  afterAll(async () => {
    const ids = [gatoVencidaId, gatoProximaId, gatoCastracionId].filter(Boolean);
    if (ids.length > 0) {
      await query('DELETE FROM public.controles_inmunologicos WHERE gato_id = ANY($1::uuid[])', [ids]);
      await query('DELETE FROM public.gatos WHERE id = ANY($1::uuid[])', [ids]);
    }
    await pool.end();
  });

  it('DoD 1 y 2: Retorna 200 OK clasificando alertas en vencidas (rojo), proximas_7_dias (amarillo) y castración >= 6 meses', async () => {
    const inicio = Date.now();
    const res = await request(app)
      .get('/api/admin/alertas-sanitarias')
      .set('Authorization', `Bearer ${adminToken}`);
    const duracionMs = Date.now() - inicio;

    expect(res.status).toBe(200);
    expect(duracionMs).toBeLessThan(2000);
    expect(res.body.ok).toBe(true);
    expect(Array.isArray(res.body.vencidas)).toBe(true);
    expect(Array.isArray(res.body.proximas_7_dias)).toBe(true);

    const alertaVencida = res.body.vencidas.find((a: any) => a.gatoId === gatoVencidaId);
    expect(alertaVencida).toBeDefined();
    expect(alertaVencida.color).toBe('rojo');
    expect(alertaVencida.tipoAlerta).toBe('VACUNA');

    const alertaProxima = res.body.proximas_7_dias.find((a: any) => a.gatoId === gatoProximaId);
    expect(alertaProxima).toBeDefined();
    expect(alertaProxima.color).toBe('amarillo');
    expect(alertaProxima.tipoAlerta).toBe('DESPARASITACION');

    const alertaCastracion = res.body.vencidas.find(
      (a: any) => a.gatoId === gatoCastracionId && a.tipoAlerta === 'CASTRACION_PENDIENTE'
    );
    expect(alertaCastracion).toBeDefined();
  });

  it('DoD 3: Al registrar el refuerzo o esterilización, la alerta desaparece de pendientes (ATENDIDA)', async () => {
    await query(
      `INSERT INTO public.controles_inmunologicos
         (gato_id, tipo_control, nombre_biologico, fecha_aplicacion, fecha_proximo_refuerzo, registrado_por)
       VALUES ($1, 'VACUNA', 'Rabia', CURRENT_DATE, CURRENT_DATE + INTERVAL '365 days', $2)`,
      [gatoVencidaId, userId]
    );
    await query(`UPDATE public.gatos SET esterilizado = TRUE WHERE id = $1`, [gatoCastracionId]);

    const res = await request(app)
      .get('/api/admin/alertas-sanitarias')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.vencidas.find((a: any) => a.gatoId === gatoVencidaId)).toBeUndefined();
    expect(res.body.vencidas.find((a: any) => a.gatoId === gatoCastracionId)).toBeUndefined();
  });

  it('Usuario sin rol ADMIN recibe 403 Forbidden', async () => {
    const res = await request(app)
      .get('/api/admin/alertas-sanitarias')
      .set('Authorization', `Bearer ${usuarioToken}`);

    expect(res.status).toBe(403);
  });
});
