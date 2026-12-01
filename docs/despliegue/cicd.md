# Volumen IV: Guía de Despliegue y CI/CD — Sistema Aegis (TeoCat)

## 1. Arquitectura y Requisitos del Entorno

El sistema **Aegis (TeoCat)** opera bajo una arquitectura cliente-servidor desacoplada. Para su ejecución en entornos de desarrollo, pruebas o producción se requieren los siguientes componentes:

* **Runtime Backend:** Node.js v20 LTS y npm v10+
* **Lenguaje y Framework API:** TypeScript 5.x + Express
* **Base de Datos Relacional:** PostgreSQL 15+
* **Cliente Web (Frontend):** React (Vite) + Node.js v20
* **Automatización CI/CD:** GitHub Actions

---

## 2. Configuración de Variables de Entorno (`.env`)

Antes de iniciar el servidor backend, se debe crear un archivo `.env` en el directorio `src/backend/` con las siguientes variables:

```env
PORT=3000
NODE_ENV=production
DATABASE_URL=postgresql://<usuario>:<password>@<host>:5432/<nombre_bd>
JWT_SECRET=<clave_secreta_firma_jwt>
FILE_ENCRYPTION_KEY=<clave_hexadecimal_32_bytes_aes256>
```

---

## 3. Inicialización y Migración de Base de Datos

1. Crear una instancia limpia en **PostgreSQL 15** (por ejemplo, `aegis_teocat`).
2. Ejecutar el script DDL maestro ubicado en `src/backend/src/config/base_de_datos.txt` para desplegar las 12 tablas relacionales, restricciones `CHECK`, índices únicos parciales, triggers de inmutabilidad (`trg_inmutabilidad_adopcion`) y datos semilla iniciales:

```bash
psql -h localhost -U <usuario> -d aegis_teocat -v ON_ERROR_STOP=1 -f src/backend/src/config/base_de_datos.txt
```

---

## 4. Despliegue Manual en Servidor / Local

Para levantar el servicio backend de forma manual en un servidor o máquina local:

```bash
# 1. Ubicarse en el directorio del backend e instalar dependencias exactas
cd src/backend
npm ci

# 2. Compilar el código TypeScript a JavaScript (genera la carpeta dist/)
npm run build

# 3. Iniciar el servidor en modo producción
npm start
```

---

## 5. Pipeline Automatizado CI/CD (GitHub Actions)

El flujo de Integración y Despliegue Continuo está definido en `.github/workflows/ci-cd.yml` y se ejecuta automáticamente ante eventos `push` (en `main`, `develop`, `backend`) y `pull_request` (hacia `main`, `develop`):

1. **Integración Continua (`build-and-test`):**
   * Levanta un contenedor aislado de `postgres:15-alpine` con verificación de salud (`pg_isready`).
   * Instala dependencias con `npm ci` y aplica el esquema completo `src/config/base_de_datos.txt`.
   * Compila TypeScript (`npm run build`) verificando ausencia de errores de tipado.
   * Ejecuta las **16 suites de pruebas de integración (66 casos de prueba)** con **Jest y Supertest** (`npm test`).
2. **Despliegue Continuo (`deploy`):**
   * Depende de que `build-and-test` finalice en verde (`needs: build-and-test`).
   * Se activa únicamente al integrar código en la rama principal (`main`) y dispara el webhook del entorno productivo configurado en GitHub Secrets (`DEPLOY_WEBHOOK_URL`).

### Archivo de Configuración `.github/workflows/ci-cd.yml`

```yaml
name: CI/CD - Backend Aegis (TeoCat)

on:
  push:
    branches: [ main, develop, backend ]
  pull_request:
    branches: [ main, develop ]

jobs:
  build-and-test:
    name: Build, Migraciones PG y Pruebas Jest
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15-alpine
        env:
          POSTGRES_USER: aegis_user
          POSTGRES_PASSWORD: aegis_password
          POSTGRES_DB: aegis_test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    defaults:
      run:
        working-directory: ./src/backend

    steps:
      - name: 1. Descargar código del repositorio
        uses: actions/checkout@v4

      - name: 2. Configurar Node.js 20
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: './src/backend/package-lock.json'

      - name: 3. Instalar dependencias
        run: npm ci

      - name: 4. Inicializar esquema en PostgreSQL
        env:
          PGPASSWORD: aegis_password
        run: |
          sudo apt-get update && sudo apt-get install -y postgresql-client
          psql -h localhost -U aegis_user -d aegis_test -v ON_ERROR_STOP=1 -f src/config/base_de_datos.txt

      - name: 5. Compilar TypeScript (Build)
        run: npm run build

      - name: 6. Ejecutar suites de pruebas (Jest + Supertest)
        env:
          DATABASE_URL: postgresql://aegis_user:aegis_password@localhost:5432/aegis_test
          JWT_SECRET: aegis_teocat_super_secret_key_2026
          FILE_ENCRYPTION_KEY: 0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
          NODE_ENV: test
        run: npm test

  deploy:
    name: Despliegue Automático (CD)
    needs: build-and-test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'

    steps:
      - name: Disparar Deploy Hook en Producción
        env:
          DEPLOY_WEBHOOK_URL: ${{ secrets.DEPLOY_WEBHOOK_URL }}
        run: |
          if [ -n "$DEPLOY_WEBHOOK_URL" ]; then
            curl -X POST "$DEPLOY_WEBHOOK_URL"
          else
            echo "DEPLOY_WEBHOOK_URL no configurado aún en GitHub Secrets. Pipeline CI validado con éxito."
          fi
```