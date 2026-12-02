import request from 'supertest';
import ExcelJS from 'exceljs';
import app from '../src/app';
import jwt from 'jsonwebtoken';
import { pool, query } from '../src/config/db';

describe('SCRUM-118 / SCRUM-119: Importación masiva desde Excel (.xlsx)', () => {
  const secret = process.env.JWT_SECRET || 'aegis_teocat_super_secret_key_2026';
  let adminToken: string;
  let usuarioToken: string;
  let userId: string;
  const ts = Date.now();
  const codOk1 = `IMP-OK1-${ts}`;
  const codOk2 = `IMP-OK2-${ts}`;
  const codRollback = `IMP-RB-${ts}`;

  const binaryParser = (res: any, callback: any) => {
    const chunks: Buffer[] = [];
    res.on('data', (chunk: Buffer) => chunks.push(chunk));
    res.on('end', () => callback(null, Buffer.concat(chunks)));
  };

  async function crearXlsxBuffer(filas: any[][]): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    const sheet = wb.addWorksheet('Felinos');
    sheet.addRow([
      'codigo_felino',
      'nombre',
      'peso',
      'edad_meses',
      'sexo',
      'estado',
      'talla',
      'color_pelaje',
      'temperamento',
      'esterilizado',
    ]);
    for (const f of filas) {
      sheet.addRow(f);
    }
    const raw = await wb.xlsx.writeBuffer();
    return Buffer.from(raw);
  }

  beforeAll(async () => {
    const userRes = await query('SELECT id FROM public.usuarios LIMIT 1');
    userId = userRes.rows[0].id;
    adminToken = jwt.sign({ id: userId, email: 'admin@teocat.bo', rol: 'ADMIN' }, secret);
    usuarioToken = jwt.sign({ id: userId, email: 'user@teocat.bo', rol: 'USUARIO' }, secret);
  });

  afterAll(async () => {
    await query('DELETE FROM public.gatos WHERE codigo_felino = ANY($1::text[])', [
      [codOk1, codOk2, codRollback],
    ]);
    await pool.end();
  });

  it('DoD 4: Descarga plantilla oficial vacía .xlsx (200 OK)', async () => {
    const res = await request(app)
      .get('/api/admin/reportes/plantilla-importacion')
      .set('Authorization', `Bearer ${adminToken}`)
      .buffer(true)
      .parse(binaryParser);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(res.body);
    const sheet = wb.worksheets[0];
    const headers = sheet.getRow(1).values as any[];
    expect(headers).toContain('codigo_felino');
    expect(headers).toContain('nombre');
    expect(headers).toContain('peso');
    expect(headers).toContain('edad_meses');
  });

  it('DoD 3: Rechaza de inmediato archivos no .xlsx o corruptos con 400 Bad Request', async () => {
    const resTxt = await request(app)
      .post('/api/admin/importar-excel')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('archivo', Buffer.from('texto plano'), 'datos.txt');

    expect(resTxt.status).toBe(400);

    const resCorrupto = await request(app)
      .post('/api/admin/importar-excel')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('archivo', Buffer.from('esto no es un zip xlsx valido'), 'corrupto.xlsx');

    expect(resCorrupto.status).toBe(400);
  });

  it('DoD 2: Aplica rollback transaccional (422) si hay peso negativo o código duplicado', async () => {
    const buffer = await crearXlsxBuffer([
      [codRollback, 'Gato Valido En Lote Fallido', 3.2, 10, 'MACHO', 'DISPONIBLE', 'MEDIANO', 'Negro', 'Docil', 'Si'],
      ['', 'Sin Codigo', -1.5, 8, 'HEMBRA', 'DISPONIBLE', 'PEQUENO', 'Blanco', 'Timido', 'No'],
    ]);

    const res = await request(app)
      .post('/api/admin/importar-excel')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('archivo', buffer, 'lote_con_errores.xlsx');

    expect(res.status).toBe(422);
    expect(res.body.ok).toBe(false);
    expect(Array.isArray(res.body.errores)).toBe(true);
    expect(res.body.errores.length).toBeGreaterThanOrEqual(2);

    // Verificar que el rollback evitó insertar incluso la fila válida
    const checkDb = await query('SELECT id FROM public.gatos WHERE codigo_felino = $1', [codRollback]);
    expect(checkDb.rows.length).toBe(0);
  });

  it('DoD 1: Importa lote válido (201 Created) con el conteo de filas insertadas', async () => {
    const buffer = await crearXlsxBuffer([
      [codOk1, 'Nieve Importada', 3.4, 12, 'HEMBRA', 'DISPONIBLE', 'MEDIANO', 'Blanco', 'Cariñosa', 'Si'],
      [codOk2, 'Tigre Importado', 4.1, 18, 'MACHO', 'CUARENTENA', 'GRANDE', 'Atigrado', 'Juguetón', 'No'],
    ]);

    const res = await request(app)
      .post('/api/admin/importar-excel')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('archivo', buffer, 'lote_valido.xlsx');

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.insertados).toBe(2);
  });

  it('DoD 2 (duplicado en BD): Rechaza código ya existente en BD con 422', async () => {
    const buffer = await crearXlsxBuffer([
      [codOk1, 'Duplicado DB', 3.0, 12, 'HEMBRA', 'DISPONIBLE', 'MEDIANO', 'Gris', 'Docil', 'Si'],
    ]);

    const res = await request(app)
      .post('/api/admin/importar-excel')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('archivo', buffer, 'duplicado_bd.xlsx');

    expect(res.status).toBe(422);
    expect(res.body.errores[0].columna).toBe('codigo_felino');
  });

  it('Usuario sin rol ADMIN recibe 403 Forbidden', async () => {
    const res = await request(app)
      .get('/api/admin/reportes/plantilla-importacion')
      .set('Authorization', `Bearer ${usuarioToken}`);

    expect(res.status).toBe(403);
  });
});
