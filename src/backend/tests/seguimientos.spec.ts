import request from 'supertest';
import app from '../src/app';
import jwt from 'jsonwebtoken';
import { pool, query } from '../src/config/db';

describe('SCRUM-103 / SCRUM-104: Seguimiento post-adopción', () => {
  const secret = process.env.JWT_SECRET || 'aegis_teocat_super_secret_key_2026';
  let adminToken: string;
  let adoptanteToken: string;
  let otroUsuarioToken: string;
  let adoptanteId: string;
  let adminId: string;
  let gatoId: string;
  let postulacionId: string;
  let adopcionId: string;
  let seguimientoId: string;

  beforeAll(async () => {
    const usersRes = await query('SELECT id FROM public.usuarios ORDER BY id ASC LIMIT 2');
    adoptanteId = usersRes.rows[0].id;
    adminId = usersRes.rows[1]?.id || adoptanteId;

    adminToken = jwt.sign({ id: adminId, email: 'admin@teocat.bo', rol: 'ADMIN' }, secret);
    adoptanteToken = jwt.sign({ id: adoptanteId, email: 'adoptante@teocat.bo', rol: 'ADOPTANTE' }, secret);
    otroUsuarioToken = jwt.sign(
      { id: '00000000-0000-0000-0000-000000000777', email: 'otro@teocat.bo', rol: 'ADOPTANTE' },
      secret
    );

    const gRes = await query(
      `INSERT INTO public.gatos (nombre, codigo_felino, estado, esterilizado)
       VALUES ('Michi Seguimiento', $1, 'ADOPTADO', TRUE)
       RETURNING id`,
      [`SEG-${Date.now()}`]
    );
    gatoId = gRes.rows[0].id;

    const pRes = await query(
      `INSERT INTO public.postulaciones_adopcion
         (usuario_id, gato_id, estado, cuestionario_vivienda, presupuesto_mensual, telefono_contacto, direccion_domicilio, documentacion_completa)
       VALUES ($1, $2, 'APROBADA_FINALIZADA', '{}', 450, '77711223', 'Achumani #45', TRUE)
       RETURNING id`,
      [adoptanteId, gatoId]
    );
    postulacionId = pRes.rows[0].id;

    const afRes = await query(
      `INSERT INTO public.adopciones_formales
         (postulacion_id, gato_id, adoptante_id, administrador_id, direccion_tenencia, telefono_tenencia, estado_vinculo)
       VALUES ($1, $2, $3, $4, 'Achumani #45', '77711223', 'VIGENTE')
       RETURNING id`,
      [postulacionId, gatoId, adoptanteId, adminId]
    );
    adopcionId = afRes.rows[0].id;
  });

  afterAll(async () => {
    if (adopcionId) {
      await query('DELETE FROM public.seguimientos_post_adopcion WHERE adopcion_id = $1', [adopcionId]);
      await query('DELETE FROM public.adopciones_formales WHERE id = $1', [adopcionId]);
    }
    if (postulacionId) {
      await query('DELETE FROM public.postulaciones_adopcion WHERE id = $1', [postulacionId]);
    }
    if (gatoId) {
      await query('DELETE FROM public.gatos WHERE id = $1', [gatoId]);
    }
    await pool.end();
  });

  it('DoD 3: Rechaza con 400 Bad Request si falta observación o evidencia mínima', async () => {
    const resSinEvidencia = await request(app)
      .post(`/api/adopciones/${adopcionId}/seguimientos`)
      .set('Authorization', `Bearer ${adoptanteToken}`)
      .send({ observacion: 'Todo bien pero sin foto' });

    expect(resSinEvidencia.status).toBe(400);

    const resSinObservacion = await request(app)
      .post(`/api/adopciones/${adopcionId}/seguimientos`)
      .set('Authorization', `Bearer ${adoptanteToken}`)
      .send({ evidenciaUrl: 'https://cdn.teocat.bo/foto1.jpg' });

    expect(resSinObservacion.status).toBe(400);
  });

  it('DoD 1: Registra un control de seguimiento con texto, peso y fotografía (201 Created)', async () => {
    const res = await request(app)
      .post(`/api/adopciones/${adopcionId}/seguimientos`)
      .set('Authorization', `Bearer ${adoptanteToken}`)
      .field('observacion', 'Excelente adaptación, come bien y juega.')
      .field('pesoKg', '4.2')
      .field('estadoAdaptacion', 'ADAPTADO')
      .attach('evidencia', Buffer.from('fake-image-content'), 'foto-control.jpg');

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.data.observacion).toBe('Excelente adaptación, come bien y juega.');
    seguimientoId = res.body.data.id;
  });

  it('DoD 2: Lista historial cronológico de seguimientos (200 OK) y bloquea terceros (403)', async () => {
    const res = await request(app)
      .get(`/api/adopciones/${adopcionId}/seguimientos`)
      .set('Authorization', `Bearer ${adoptanteToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);

    const resForbidden = await request(app)
      .get(`/api/adopciones/${adopcionId}/seguimientos`)
      .set('Authorization', `Bearer ${otroUsuarioToken}`);

    expect(resForbidden.status).toBe(403);
  });

  it('DoD 4: Administradora califica seguimiento como satisfactorio / con_observacion (200 OK)', async () => {
    const res = await request(app)
      .patch(`/api/admin/seguimientos/${seguimientoId}/calificacion`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ calificacion: 'satisfactorio' });

    expect(res.status).toBe(200);
    expect(res.body.data.calificacion).toBe('satisfactorio');
  });
});
