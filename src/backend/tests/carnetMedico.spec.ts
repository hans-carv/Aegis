import request from 'supertest';
import app from '../src/app';
import jwt from 'jsonwebtoken';
import { pool, query } from '../src/config/db';

describe('SCRUM-98 / SCRUM-99: Carnet médico resumido en PDF', () => {
  const secret = process.env.JWT_SECRET || 'aegis_teocat_super_secret_key_2026';
  let adminToken: string;
  let adoptanteToken: string;
  let otroUsuarioToken: string;
  let adoptanteId: string;
  let otroUsuarioId: string;
  let gatoConVacunasId: string;
  let gatoSinVacunasId: string;
  let postulacion1Id: string;
  let postulacion2Id: string;
  let adopcionConVacunasId: string;
  let adopcionSinVacunasId: string;

  const pdfParser = (res: any, callback: any) => {
    const chunks: Buffer[] = [];
    res.on('data', (chunk: Buffer) => chunks.push(chunk));
    res.on('end', () => callback(null, Buffer.concat(chunks)));
  };

  const decodePdfText = (buf: Buffer): string => {
    const raw = buf.toString('latin1');
    const hexTokens = raw.match(/<[0-9a-fA-F]+>/g) || [];
    const decoded = hexTokens
      .map((t) => Buffer.from(t.slice(1, -1), 'hex').toString('latin1'))
      .join('');
    return `${raw}\n${decoded}`;
  };

  beforeAll(async () => {
    const usersRes = await query('SELECT id, email FROM public.usuarios ORDER BY id ASC LIMIT 2');
    adoptanteId = usersRes.rows[0].id;
    otroUsuarioId = usersRes.rows[1]?.id || '00000000-0000-0000-0000-000000000999';

    adminToken = jwt.sign({ id: otroUsuarioId, email: 'admin@teocat.bo', rol: 'ADMIN' }, secret);
    adoptanteToken = jwt.sign({ id: adoptanteId, email: 'adoptante@teocat.bo', rol: 'ADOPTANTE' }, secret);
    otroUsuarioToken = jwt.sign(
      { id: '00000000-0000-0000-0000-000000000888', email: 'intruso@teocat.bo', rol: 'ADOPTANTE' },
      secret
    );

    const ts = Date.now();

    // 1. Gato con vacunas y desparasitación
    const g1 = await query(
      `INSERT INTO public.gatos (nombre, codigo_felino, estado, esterilizado, resultado_vif, resultado_vilef)
       VALUES ('Milo Carnet', $1, 'ADOPTADO', TRUE, 'NEGATIVO', 'NEGATIVO')
       RETURNING id`,
      [`CAR-OK-${ts}`]
    );
    gatoConVacunasId = g1.rows[0].id;

    const p1 = await query(
      `INSERT INTO public.postulaciones_adopcion
         (usuario_id, gato_id, estado, cuestionario_vivienda, presupuesto_mensual, telefono_contacto, direccion_domicilio, documentacion_completa)
       VALUES ($1, $2, 'APROBADA_FINALIZADA', '{}', 400, '77712345', 'Zona Sur #10', TRUE)
       RETURNING id`,
      [adoptanteId, gatoConVacunasId]
    );
    postulacion1Id = p1.rows[0].id;

    const af1 = await query(
      `INSERT INTO public.adopciones_formales
         (postulacion_id, gato_id, adoptante_id, administrador_id, direccion_tenencia, telefono_tenencia, estado_vinculo)
       VALUES ($1, $2, $3, $3, 'Zona Sur #10', '77712345', 'VIGENTE')
       RETURNING id`,
      [postulacion1Id, gatoConVacunasId, adoptanteId]
    );
    adopcionConVacunasId = af1.rows[0].id;

    await query(
      `INSERT INTO public.controles_inmunologicos
         (gato_id, tipo_control, nombre_biologico, fecha_aplicacion, fecha_proximo_refuerzo, observaciones, registrado_por)
       VALUES
         ($1, 'VACUNA', 'Triple Felina', '2026-10-01', '2027-10-01', 'NOTA_INTERNA_SECRETA_COSTO_50BS', $2),
         ($1, 'DESPARASITACION', 'Drontal Gatos', '2026-10-15', '2027-01-15', 'NOTA_PRIVADA_REFUGIO', $2)`,
      [gatoConVacunasId, adoptanteId]
    );

    // 2. Gato sin vacunas registradas
    const g2 = await query(
      `INSERT INTO public.gatos (nombre, codigo_felino, estado, esterilizado)
       VALUES ('Luna SinVacunas', $1, 'ADOPTADO', FALSE)
       RETURNING id`,
      [`CAR-SV-${ts}`]
    );
    gatoSinVacunasId = g2.rows[0].id;

    const p2 = await query(
      `INSERT INTO public.postulaciones_adopcion
         (usuario_id, gato_id, estado, cuestionario_vivienda, presupuesto_mensual, telefono_contacto, direccion_domicilio, documentacion_completa)
       VALUES ($1, $2, 'APROBADA_FINALIZADA', '{}', 350, '77799999', 'Sopocachi #22', TRUE)
       RETURNING id`,
      [adoptanteId, gatoSinVacunasId]
    );
    postulacion2Id = p2.rows[0].id;

    const af2 = await query(
      `INSERT INTO public.adopciones_formales
         (postulacion_id, gato_id, adoptante_id, administrador_id, direccion_tenencia, telefono_tenencia, estado_vinculo)
       VALUES ($1, $2, $3, $3, 'Sopocachi #22', '77799999', 'VIGENTE')
       RETURNING id`,
      [postulacion2Id, gatoSinVacunasId, adoptanteId]
    );
    adopcionSinVacunasId = af2.rows[0].id;
  });

  afterAll(async () => {
    const gatoIds = [gatoConVacunasId, gatoSinVacunasId].filter(Boolean);
    const postIds = [postulacion1Id, postulacion2Id].filter(Boolean);

    if (gatoIds.length > 0) {
      await query('DELETE FROM public.controles_inmunologicos WHERE gato_id = ANY($1::uuid[])', [gatoIds]);
      await query('DELETE FROM public.adopciones_formales WHERE gato_id = ANY($1::uuid[])', [gatoIds]);
    }
    if (postIds.length > 0) {
      await query('DELETE FROM public.postulaciones_adopcion WHERE id = ANY($1::uuid[])', [postIds]);
    }
    if (gatoIds.length > 0) {
      await query('DELETE FROM public.gatos WHERE id = ANY($1::uuid[])', [gatoIds]);
    }
    await pool.end();
  });

  it('DoD 1 y 2: Adoptante legítimo descarga PDF (200 OK) con resumen sanitario y sin notas internas', async () => {
    const res = await request(app)
      .get(`/api/adopciones/${adopcionConVacunasId}/carnet-medico-pdf`)
      .set('Authorization', `Bearer ${adoptanteToken}`)
      .buffer(true)
      .parse(pdfParser);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/pdf/);
    const pdfText = decodePdfText(res.body);
    expect(pdfText.startsWith('%PDF-')).toBe(true);
    expect(pdfText).toContain('Milo Carnet');
    expect(pdfText).toContain('Triple Felina');
    expect(pdfText).toContain('Drontal Gatos');
    expect(pdfText).toContain('Esterilizado/a');
    expect(pdfText).not.toContain('NOTA_INTERNA_SECRETA_COSTO_50BS');
    expect(pdfText).not.toContain('NOTA_PRIVADA_REFUGIO');
  });

  it('DoD 3: Administradora puede descargar el carnet médico PDF (200 OK)', async () => {
    const res = await request(app)
      .get(`/api/adopciones/${adopcionConVacunasId}/carnet-medico-pdf`)
      .set('Authorization', `Bearer ${adminToken}`)
      .buffer(true)
      .parse(pdfParser);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/pdf/);
  });

  it('DoD 3: Otro usuario que no es admin ni el adoptante legítimo recibe 403 Forbidden', async () => {
    const res = await request(app)
      .get(`/api/adopciones/${adopcionConVacunasId}/carnet-medico-pdf`)
      .set('Authorization', `Bearer ${otroUsuarioToken}`);

    expect(res.status).toBe(403);
  });

  it('DoD 4: Gato sin vacunas genera PDF (200 OK) indicando "Esquema pendiente de inicio"', async () => {
    const res = await request(app)
      .get(`/api/adopciones/${adopcionSinVacunasId}/carnet-medico-pdf`)
      .set('Authorization', `Bearer ${adoptanteToken}`)
      .buffer(true)
      .parse(pdfParser);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/pdf/);
    const pdfText = decodePdfText(res.body);
    expect(pdfText).toContain('Luna SinVacunas');
    expect(pdfText).toContain('Esquema pendiente de inicio');
  });

  it('Retorna 404 si la adopción no existe', async () => {
    const res = await request(app)
      .get('/api/adopciones/00000000-0000-0000-0000-000000000000/carnet-medico-pdf')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(404);
  });
});
