import request from 'supertest';
import ExcelJS from 'exceljs';
import app from '../src/app';
import jwt from 'jsonwebtoken';
import { pool, query } from '../src/config/db';

describe('SCRUM-113 / SCRUM-114: Exportación de reportes operativos a Excel (.xlsx)', () => {
  const secret = process.env.JWT_SECRET || 'aegis_teocat_super_secret_key_2026';
  let adminToken: string;
  let usuarioToken: string;
  let userId: string;
  let gatoId: string;

  const binaryParser = (res: any, callback: any) => {
    const chunks: Buffer[] = [];
    res.on('data', (chunk: Buffer) => chunks.push(chunk));
    res.on('end', () => callback(null, Buffer.concat(chunks)));
  };

  beforeAll(async () => {
    const userRes = await query('SELECT id FROM public.usuarios LIMIT 1');
    userId = userRes.rows[0].id;
    adminToken = jwt.sign({ id: userId, email: 'admin@teocat.bo', rol: 'ADMIN' }, secret);
    usuarioToken = jwt.sign({ id: userId, email: 'user@teocat.bo', rol: 'USUARIO' }, secret);

    const gRes = await query(
      `INSERT INTO public.gatos (nombre, codigo_felino, estado, peso, edad_meses, sexo, esterilizado)
       VALUES ('Gato Excel Export', $1, 'DISPONIBLE', 3.5, 14, 'HEMBRA', TRUE)
       RETURNING id`,
      [`XLSX-${Date.now()}`]
    );
    gatoId = gRes.rows[0].id;
  });

  afterAll(async () => {
    if (gatoId) {
      await query('DELETE FROM public.gatos WHERE id = $1', [gatoId]);
    }
    await pool.end();
  });

  it('DoD 1, 2 y 4: Exporta módulo felinos en .xlsx válido (200 OK) con encabezados, filtros y sin datos sensibles', async () => {
    const res = await request(app)
      .get('/api/admin/reportes/exportar-excel?modulo=felinos&estado=DISPONIBLE')
      .set('Authorization', `Bearer ${adminToken}`)
      .buffer(true)
      .parse(binaryParser);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(res.body);
    const sheet = wb.getWorksheet('Reporte_felinos');
    expect(sheet).toBeDefined();

    const headers = sheet!.getRow(1).values as any[];
    expect(headers).toContain('Código Felino');
    expect(headers).toContain('Nombre');
    expect(headers).not.toContain('password_hash');

    let encontrado = false;
    sheet!.eachRow((row, rowNumber) => {
      if (rowNumber > 1 && row.getCell(2).value === 'Gato Excel Export') {
        encontrado = true;
      }
    });
    expect(encontrado).toBe(true);
  });

  it('Exporta módulo adopciones y visitas correctamente (200 OK)', async () => {
    for (const modulo of ['adopciones', 'visitas']) {
      const res = await request(app)
        .get(`/api/admin/reportes/exportar-excel?modulo=${modulo}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .buffer(true)
        .parse(binaryParser);

      expect(res.status).toBe(200);
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(res.body);
      expect(wb.worksheets.length).toBe(1);
    }
  });

  it('Retorna 400 si el módulo es inválido', async () => {
    const res = await request(app)
      .get('/api/admin/reportes/exportar-excel?modulo=otro')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(400);
  });

  it('DoD 3: Usuarios sin rol ADMIN reciben 403 Forbidden', async () => {
    const res = await request(app)
      .get('/api/admin/reportes/exportar-excel?modulo=felinos')
      .set('Authorization', `Bearer ${usuarioToken}`);

    expect(res.status).toBe(403);
  });
});
