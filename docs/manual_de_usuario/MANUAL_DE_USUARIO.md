# Manual de Usuario — Proyecto Teo & Teo Cat Café

**Plataforma de Gestión de Refugio, Reservas y Adopción Responsable**  
**Fecha:** Diciembre 2026  

---

## Índice General

- **SECCIÓN INTRODUCTORIA**
  - [1. Acerca de la Plataforma y Matriz de Permisos](#1-acerca-de-la-plataforma-y-matriz-de-permisos)
  - [2. Acceso al Sistema, Gestión de Sesión y Puesta en Marcha del Local](#2-acceso-al-sistema-gestión-de-sesión-y-puesta-en-marcha-del-local)
  - [3. Estados, Etiquetas y Reglas Generales del Sistema](#3-estados-etiquetas-y-reglas-generales-del-sistema)
- **PARTE I — OPERACIÓN DIARIA DEL LOCAL (PANEL ADMINISTRATIVO)**
  - [4. Panel de Inicio, Indicadores Clave (KPIs) y Campana de Alertas](#4-panel-de-inicio-indicadores-clave-kpis-y-campana-de-alertas)
  - [5. Alta de Nuevos Felinos](#5-alta-de-nuevos-felinos)
  - [6. Registro de Ingresos y Procedencia](#6-registro-de-ingresos-y-procedencia)
  - [7. Historial Clínico, Vacunación, Bioseguridad y Reporte Excel](#7-historial-clínico-vacunación-bioseguridad-y-reporte-excel)
  - [8. Alertas Sanitarias Preventivas](#8-alertas-sanitarias-preventivas)
  - [9. Horarios de Visita y Control de Aforo](#9-horarios-de-visita-y-control-de-aforo)
  - [10. Postulaciones de Adopción y Visitas Domiciliarias](#10-postulaciones-de-adopción-y-visitas-domiciliarias)
  - [11. Formalización de Adopción, Contratos PDF, Carnet Sanitario y Seguimiento](#11-formalización-de-adopción-contratos-pdf-carnet-sanitario-y-seguimiento)
  - [12. Importación Masiva de Felinos desde Excel (.xlsx)](#12-importación-masiva-de-felinos-desde-excel-xlsx)
- **PARTE II — GUÍA PARA VISITANTES Y ADOPTANTES (PORTAL PÚBLICO)**
  - [13. Navegación Pública y Catálogo de Felinos](#13-navegación-pública-y-catálogo-de-felinos)
  - [14. Cómo Reservar una Visita a la Sala de Gatos](#14-cómo-reservar-una-visita-a-la-sala-de-gatos)
  - [15. Cómo Postular para Adoptar (Asistente de 4 Pasos)](#15-cómo-postular-para-adoptar-asistente-de-4-pasos)
  - [16. Uso de "Mi Perfil" (Reservas, Postulaciones, Carnet y Seguimiento)](#16-uso-de-mi-perfil-reservas-postulaciones-carnet-y-seguimiento)
- **PARTE III — GUÍAS RÁPIDAS DEL MOSTRADOR, EXCEPCIONES, FAQ Y SOPORTE**
  - [17. Hojas de Referencia Rápida para el Mostrador](#17-hojas-de-referencia-rápida-para-el-mostrador)
  - [18. Seguridad y Buenas Prácticas de Operación](#18-seguridad-y-buenas-prácticas-de-operación)
  - [19. Catálogo Maestro de Excepciones y Solución de Problemas](#19-catálogo-maestro-de-excepciones-y-solución-de-problemas)
  - [20. Preguntas Frecuentes (FAQ)](#20-preguntas-frecuentes-faq)
  - [21. Glosario de Términos](#21-glosario-de-términos)
  - [22. Contacto y Soporte del Local](#22-contacto-y-soporte-del-local)

---

## 1. Acerca de la Plataforma y Matriz de Permisos

La plataforma web de **Proyecto Teo & Teo Cat Café** centraliza toda la operación del establecimiento y de su programa de rescate y adopción responsable: registro de felinos e ingresos, control veterinario, semáforo preventivo de vacunas y castraciones, administración de turnos y aforo de la sala de gatos, evaluación de postulaciones, visitas domiciliarias, contratos legales en PDF, carnets sanitarios, seguimiento post-adopción, indicadores de gestión y carga/descarga de hojas de cálculo Excel.

### Perfiles de Usuario

El sistema reconoce tres niveles de acceso y aplica automáticamente los permisos correspondientes en cada pantalla:

```mermaid
flowchart LR
    V["🌐 Visitante sin cuenta"] --> V1["Explorar inicio, catálogo y disponibilidad de turnos"]
    U["👤 Usuario Registrado / Adoptante"] --> U1["Reservar visitas, postular a adopción y gestionar Mi Perfil"]
    A["🛡️ Administrador del Local"] --> A1["Operación completa de los 9 módulos administrativos"]
```

### Matriz de Permisos por Perfil

| Acción en la plataforma | Visitante sin cuenta | Usuario Registrado / Adoptante | Administrador del Local |
| :--- | :---: | :---: | :---: |
| Ver página de inicio y catálogo de gatitos disponibles | ✅ | ✅ | ✅ |
| Consultar calendario y cupos de turnos de visita | ✅ | ✅ | ✅ |
| Confirmar una reserva de visita | ❌ (pide iniciar sesión) | ✅ | ✅ |
| Enviar una solicitud de adopción y subir documentos | ❌ (pide iniciar sesión) | ✅ | ✅ |
| Ver historial de reservas y estado de sus postulaciones | ❌ | ✅ (solo propias) | ✅ |
| Subir evidencias de adecuaciones domiciliarias | ❌ | ✅ (solo propias y en plazo) | ❌ |
| Cancelar una solicitud de adopción no aprobada | ❌ | ✅ (solo propias) | ✅ (cualquiera) |
| Descargar Carnet Médico PDF y usar Bitácora Post-Adopción | ❌ | ✅ (solo de sus adopciones) | ✅ (todos) |
| Calificar controles de la Bitácora Post-Adopción | ❌ | ❌ | ✅ |
| Acceder al Panel Administrativo (`/admin`), KPIs y Alertas | ❌ | ❌ | ✅ |
| Dar de alta felinos, registrar ingresos e historial clínico | ❌ | ❌ | ✅ |
| Configurar, editar y bloquear horarios y aforo | ❌ | ❌ | ✅ |
| Ver documentos confidenciales en el Visor Seguro | ❌ | ❌ | ✅ |
| Programar visitas domiciliarias y emitir dictámenes | ❌ | ❌ | ✅ |
| Formalizar adopciones, emitir Contrato PDF y subir firma | ❌ | ❌ | ✅ |
| Exportar reportes Excel e Importar lotes masivos `.xlsx` | ❌ | ❌ | ✅ |

### Requisitos para Utilizar el Sistema
- **Dispositivos compatibles:** Computadora de escritorio, laptop, tablet o teléfono celular (el diseño se adapta automáticamente a pantallas pequeñas).
- **Navegadores recomendados:** Google Chrome, Microsoft Edge, Mozilla Firefox o Safari actualizados.
- **Conexión a internet** estable.
- **Herramientas de apoyo en oficina:** Visor de archivos PDF (para imprimir contratos y carnets) y Microsoft Excel o LibreOffice Calc (para abrir reportes y llenar la plantilla de importación `.xlsx`).

---

## 2. Acceso al Sistema, Gestión de Sesión y Puesta en Marcha del Local

### 2.1 Cómo Crear una Cuenta (Visitantes y Futuros Adoptantes)
Toda cuenta creada desde el portal web nace automáticamente con perfil de **Usuario Registrado / Adoptante**. Las cuentas de **Administrador** se asignan únicamente por administración interna.

1. Haz clic en **"Iniciar sesión"** en la esquina superior derecha y luego en **"Regístrate aquí"** (o accede directamente a `/register`).
2. Completa los 4 campos obligatorios:
   - **Nombre completo (\*):** Nombre y apellido del titular.
   - **Correo electrónico (\*):** Formato válido (ej. `nombre@correo.com`); debe ser único en el sistema.
   - **Contraseña (\*):** Mínimo **6 caracteres** (puedes pulsar el ícono del ojo para verificarla).
   - **Confirmar contraseña (\*):** Debe coincidir exactamente con la contraseña escrita arriba.
3. Presiona **"Crear cuenta"**. Si todo es correcto, ingresarás automáticamente con tu sesión abierta.

![Figura 1: Pantalla de creación de cuenta](./capturas/04_registro_cuenta.png)

> **Excepción / Validaciones en el registro:** Si dejas algún campo vacío, escribes un correo sin formato válido, usas una contraseña de menos de 6 caracteres o las contraseñas no coinciden, el formulario marcará cada error debajo del campo correspondiente antes de enviar. Si el correo ya existe en el sistema, aparecerá el aviso: *"Ya existe una cuenta registrada con este correo electrónico."*

![Figura 2: Ejemplo de mensajes de validación en el formulario de registro](./capturas/05_registro_error_validacion.png)

### 2.2 Cómo Iniciar Sesión y Cerrar Sesión
1. Haz clic en **"Iniciar sesión"** en la barra superior (ruta `/login`).
2. Escribe tu **correo electrónico** y **contraseña**, y presiona **"Iniciar sesión"**.
3. **Redirección automática según perfil:**
   - Si tu cuenta es de **Administrador**, ingresarás directamente al **Panel de administración** (`/admin`).
   - Si tu cuenta es de **Visitante / Adoptante**, ingresarás al portal principal (`/`) y verás tu nombre en la barra superior para acceder a **Mi perfil**.

![Figura 3: Pantalla de inicio de sesión](./capturas/06_iniciar_sesion.png)

> **Excepción / Error de acceso:** Si el correo o la contraseña no coinciden, o si la cuenta fue desactivada, aparecerá un recuadro rojo en la parte superior del formulario indicando el error de credenciales.

![Figura 4: Aviso de error ante credenciales incorrectas en el inicio de sesión](./capturas/07_iniciar_sesion_error.png)

> **Regla automática de vigencia de sesión:** Por seguridad, cada sesión iniciada permanece activa durante **4 horas**. Pasado ese tiempo el sistema cerrará la sesión automáticamente y solicitará iniciar sesión nuevamente. Si un usuario sin permisos administrativos intenta abrir una dirección de `/admin`, el sistema lo redirigirá automáticamente a la página principal.

- **Cómo cerrar sesión:**
  - *Personal del local:* Haz clic en **"Cerrar sesión"** en la parte inferior del menú lateral izquierdo.
  - *Visitante / Adoptante:* Entra a **Mi perfil** y haz clic en el botón rojo **"Cerrar sesión"** en la esquina superior derecha.

### 2.3 Guía Rápida de Puesta en Marcha (Primer Día en el Local)
Antes de abrir la plataforma al público por primera vez, el responsable del café debe completar estos **4 pasos iniciales**:

1. **Verificar acceso administrativo:** Inicia sesión con la cuenta administradora en la computadora de recepción y asegúrate de resguardar las credenciales únicamente entre el personal autorizado.
2. **Configurar horarios y aforo real (Módulo *Horarios de visita y aforo*):** Crea todas las franjas horarias de atención de lunes a domingo con la capacidad máxima real de visitantes por turno. Si no existen franjas creadas para un día, el calendario público mostrará *"No hay turnos programados para este día"*.
3. **Cargar el inventario actual de gatitos (Módulo *Felinos* o *Importación masiva*):** Si son pocos gatos, regístralos uno a uno desde *Felinos* (con foto e historia); si tienes un listado extenso, usa *Importación masiva (.xlsx)* con la plantilla oficial y luego completa sus fotos e historias.
4. **Actualizar el estado sanitario inicial (Módulo *Historial clínico*):** Registra las esterilizaciones, pruebas VIF/ViLeF y vacunas vigentes de los gatitos actuales. Así, el semáforo de **Alertas Sanitarias** arrancará reflejando únicamente los controles que realmente estén pendientes o próximos a vencer.

### 2.4 Mapa Rápido de Enlaces Directos de la Plataforma
Esta tabla facilita compartir enlaces directos con clientes (por ejemplo, vía WhatsApp o redes sociales) o abrir un módulo administrativo puntual:

| Destino / Pantalla | Ruta directa | Alias aceptados | Acceso requerido |
| :--- | :--- | :--- | :---: |
| **Inicio público** | `/` | — | Público |
| **Catálogo de gatitos disponibles** | `/catalogo` | `/gatos`, `/cats` | Público |
| **Reservar visita a la sala** | `/visita` | `/reservas`, `/reserva` | Público (confirmación con cuenta) |
| **Crear cuenta nueva** | `/register` | — | Público |
| **Iniciar sesión** | `/login` | — | Público |
| **Mi perfil (reservas, solicitudes, carnet y bitácora)** | `/perfil` | — | Usuario / Adoptante |
| **Postular a un felino específico** | `/adoptar/<ID>` | `/postular/<ID>` | Usuario / Adoptante |
| **Panel Administrativo — Inicio y KPIs** | `/admin` | — | Administrador |
| **Alta de felinos** / **Ingresos** | `/admin/felinos` · `/admin/ingresos` | — | Administrador |
| **Historial clínico** / **Alertas sanitarias** | `/admin/clinica` · `/admin/alertas-sanitarias` | — | Administrador |
| **Horarios de visita y aforo** | `/admin/horarios` | — | Administrador |
| **Postulaciones** / **Adopciones y contratos** | `/admin/postulaciones` · `/admin/adopciones` | — | Administrador |
| **Importación masiva (.xlsx)** | `/admin/importar-excel` | — | Administrador |

> **Consejo operativo:** Para responder consultas por WhatsApp, puedes enviar directamente `<tu-dominio>/visita` cuando un cliente pregunte por reservas, o `<tu-dominio>/catalogo` cuando pregunte qué gatitos están disponibles para adopción.

---

## 3. Estados, Etiquetas y Reglas Generales del Sistema

### 3.1 Estados Operativos de los Felinos

| Estado | Etiqueta visual | Significado | ¿Visible en Catálogo Público? |
| :--- | :--- | :--- | :---: |
| `CUARENTENA` | **En cuarentena** | Felino recién ingresado o bajo tratamiento/aislamiento médico. | **No** (oculto por bioseguridad) |
| `DISPONIBLE` | **Disponible** | Felino sano, evaluado y habilitado para recibir solicitudes de adopción. | **Sí** |
| `ADOPCION` | **En adopción** | Felino en proceso reservado de adopción. | **No** (solo `DISPONIBLE` aparece en catálogo público) |
| `ADOPTADO` | **Adoptado** | Felino con propietario legal vigente y adopción formalizada. | **No** (pasa a archivo histórico) |

### 3.2 Estados de Reservas de Visita

| Estado | Significado |
| :--- | :--- |
| **Confirmada** | Turno reservado y cupos descontados del aforo de la sala. |
| **Completada** | Visita realizada en el local. |
| **Cancelada** | Reserva anulada; los cupos quedan liberados. |
| **No asistió** | El visitante no se presentó al turno reservado. |

### 3.3 Estados de Postulaciones y Dictámenes Domiciliarios

| Estado de Postulación | Significado y siguiente paso |
| :--- | :--- |
| **Pendiente de revisión** | Solicitud recibida; el personal debe revisar el cuestionario y los 3 documentos cifrados. |
| **Visita domiciliaria programada** | Ya se agendó fecha y hora para inspeccionar la vivienda del postulante. |
| **Pendiente de adecuaciones** | La visita detectó mejoras necesarias; el postulante debe subir fotos antes de la fecha límite. |
| **Aprobada** | Visita domiciliaria favorable; se habilita confirmar adopción y emitir Contrato PDF. |
| **Adopción formalizada / Finalizada** | Vínculo legal creado y felino en estado *Adoptado*. |
| **Rechazada** | Vivienda no cumple criterios de seguridad; el felino vuelve automáticamente a *Disponible*. |
| **Cancelada** | Baja solicitada por el postulante o la administración; el felino vuelve a *Disponible*. |

### 3.4 Semáforo Sanitario y Calificaciones de Bitácora

| Módulo | Etiqueta / Color | Significado exacto |
| :--- | :--- | :--- |
| **Alertas Sanitarias** | **Rojo — Vencida** | Refuerzo cuya fecha ya pasó (`días < 0`), castración programada vencida, o gato no esterilizado que alcanzó **≥ 6 meses** de edad estimada. |
| **Alertas Sanitarias** | **Amarillo — Próximas 7 días** | Vacuna, desparasitación o castración programada cuya fecha objetivo cae **hoy o dentro de los próximos 7 días**. |
| **Bitácora Post-Adopción** | **Pendiente de revisión** | Reporte enviado por el adoptante que aún no fue revisado por administración. |
| **Bitácora Post-Adopción** | **Satisfactorio** (verde) | Control revisado y aprobado sin novedades por administración. |
| **Bitácora Post-Adopción** | **Con observación** (ámbar) | Control que requiere atención o contacto de seguimiento con el adoptante. |

---

# PARTE I — OPERACIÓN DIARIA DEL LOCAL (PANEL ADMINISTRATIVO)

## 4. Panel de Inicio, Indicadores Clave (KPIs) y Campana de Alertas

**¿Para qué sirve y quién lo usa?**  
Es el centro de control principal del personal administrativo. Permite consultar de inmediato las métricas del café y del refugio, monitorear alertas veterinarias urgentes, acceder rápidamente a los módulos más usados y consultar el estado clínico o propietario legal de cualquier gatito.

### 4.1 Navegación del Menú Lateral (PC y Móvil)
El panel lateral izquierdo agrupa los **9 módulos operativos**: *Inicio*, *Ingresos de gatos*, *Felinos*, *Historial clínico*, *Horarios de visita y aforo*, *Postulaciones de adopción*, *Adopciones y contratos*, *Alertas sanitarias* e *Importación masiva*, más el botón **Cerrar sesión** al pie.

- **En computadora:** Puedes hacer clic en el botón **Retraer menú lateral** (junto al logotipo de Proyecto Teo) para dejar solo los íconos y ganar mayor ancho de trabajo para tablas y gráficos. Haz clic nuevamente para expandirlo.
- **En celular o tablet:** El menú aparece como una barra superior compacta con la campana de alertas y un botón de menú desplegable (≡).

![Figura 5: Panel administrativo con el menú lateral retraído para ampliar el área de trabajo](./capturas/30_admin_sidebar_retraido.png)

![Figura 6: Vista móvil del Panel Administrativo con el menú desplegable abierto en pantalla de teléfono](./capturas/59_movil_panel_admin.png)

### 4.2 Tablero de Indicadores Clave de Gestión (KPIs)

![Figura 7: Tablero de Indicadores Clave de Gestión (KPIs) en vista Mensual (30d)](./capturas/25_admin_inicio_kpis.png)

#### Cómo filtrar y actualizar las métricas
1. Selecciona un periodo rápido en la barra superior del tablero: **Mensual (30d)**, **Trimestral (90d)**, **Anual (365d)** o **Histórico** (todos los registros desde el inicio).
2. Si necesitas fechas exactas (por ejemplo, un mes contable o una campaña de adopción), elige la **Fecha inicial** y **Fecha final** en las casillas contiguas; el tablero recalculará automáticamente.
3. Presiona el botón de **actualizar** (ícono circular) para recargar datos en vivo.

![Figura 8: Tablero de KPIs filtrado en modo Histórico con gráfica de barras semanales](./capturas/26_admin_kpis_historico.png)

#### Cómo calcula el sistema cada indicador
| Indicador | Qué mide y cómo se calcula |
| :--- | :--- |
| **Población felina actual** | Total de gatitos registrados en tiempo real (no cambia según el filtro de fechas) y cuántos están en estado *Disponible*. |
| **Adopciones exitosas** | Cantidad de adopciones formales con vínculo `VIGENTE` en el periodo seleccionado y su **tasa de conversión** = *(Adopciones exitosas ÷ Postulaciones del periodo) × 100%*. |
| **Postulaciones en periodo** | Total de solicitudes recibidas en el rango y cuántas permanecen *En revisión*. |
| **Ocupación promedio sala** | Suma el aforo de todas las franjas horarias **activas** (= *Aforo semanal configurado*) y compara los visitantes de reservas *Confirmadas* y *Completadas* cada semana frente a ese aforo semanal. |
| **Distribución de población felina** | Gráfico circular con cantidad y porcentaje exacto por estado (*Adoptado*, *Cuarentena*, *Disponible*, *En proceso*). |
| **Ocupación de visitas por semana** | Barras horizontales por semana con total de personas, número de reservas y porcentaje de ocupación. |
| **Principales motivos de rechazo** | Ranking de las observaciones registradas en visitas domiciliarias con dictamen *Rechazada* en el periodo. |

> **Excepción en filtros de KPIs:** Si seleccionas una **fecha inicial posterior a la fecha final**, el sistema detiene la consulta y muestra el aviso en rojo: *"La fecha inicial no puede ser posterior a la fecha final."* Si no hay reservas confirmadas o rechazos en el periodo elegido, el gráfico muestra un aviso informativo limpio en lugar de barras vacías.

### 4.3 Campana de Alertas Médicas (Barra Superior)
Visible permanentemente en la esquina superior derecha desde cualquier módulo administrativo:
- Muestra un contador circular **rojo** si existe al menos una alerta vencida, o **amarillo** si solo hay controles próximos dentro de los 7 días.
- Al hacer clic se despliega el **Semáforo de Alertas Sanitarias** con el conteo de **Vencidas** y **Próx. 7 días**, una lista rápida de los 4 casos más urgentes y el botón **"Abrir bandeja completa de alertas"**. Puedes cerrarla haciendo clic fuera o presionando la tecla `Esc`.

![Figura 9: Desplegable de la Campana de Alertas Médicas con alertas vencidas y próximas](./capturas/27_admin_campana_alertas.png)

### 4.4 Accesos Rápidos, Tarjetas de Felinos y Ficha de Propietario
Al desplazarte hacia abajo en **Inicio**, verás tres accesos directos (*Ingresos de gatos*, *Alta de felinos* e *Historial Clínico*) y la cuadrícula **Felinos en seguimiento** conectada en vivo a la base de datos.

![Figura 10: Accesos rápidos y cuadrícula en vivo de felinos en seguimiento](./capturas/28_admin_accesos_y_felinos.png)

Cada tarjeta incluye dos botones rápidos:
- **Clínico:** Abre directamente el *Expediente Clínico* del gatito (ver Capítulo 7).
- **Propietario:** Abre la ventana **Ficha Administrativa** con su resumen sanitario y, si ya fue adoptado, la tarjeta completa de su **Propietario / Adoptante Legal Actual** (contacto, CI, dirección verificada, descarga de Contrato PDF y carga de copia firmada). Si aún no tiene adoptante, muestra un aviso recordando formalizarla desde *Postulaciones*.

![Figura 11: Ventana Ficha Administrativa y Propietario Legal Actual de un felino adoptado](./capturas/29_admin_modal_ficha_propietario.png)

---

## 5. Alta de Nuevos Felinos

**¿Para qué sirve y quién lo usa?**  
Permite al personal administrativo registrar la ficha técnica y pública de cada gatito que ingresa por primera vez al sistema.

> **Consejo operativo:** Cuando llegue un gatito nuevo al café, regístralo **primero aquí** (*Felinos*) y luego usa el enlace directo que aparece al guardar para registrar su procedencia en *Ingresos de gatos*.

### Paso a paso
1. En el menú lateral haz clic en **Felinos**.
2. Completa las tres tarjetas del formulario (**Identificación y Estado**, **Características Físicas** y **Ficha Pública y Multimedia**) mientras verificas en tiempo real la **Previsualización de Tarjeta** a la derecha.
3. Haz clic en **"Registrar Felino"**.
4. Tras el mensaje verde de confirmación, puedes hacer clic en **"Proceder ahora a registrar procedencia / ingreso de este felino"** para ir directo al módulo de Ingresos con el gato ya preseleccionado.

![Figura 12: Formulario de Alta de Felino con previsualización en vivo de la tarjeta](./capturas/31_admin_alta_felino_preview.png)

### Campos, Formatos y Límites

| Campo | Obligatorio | Formato / Regla exacta |
| :--- | :---: | :--- |
| **Código único** | Sí (`*`) | Alfanumérico: solo letras, números, guiones (`-`) y guiones bajos (`_`). Se guarda automáticamente en **MAYÚSCULAS**. El botón **"Generar"** crea un código automático `CAT-TEO-XXX`. |
| **Nombre** | Sí (`*`) | Texto no vacío. |
| **Estado inicial** | Sí (`*`) | Por defecto **Cuarentena**. Opciones: `Cuarentena`, `Disponible`, `En Adopción`, `Adoptado`. |
| **Sexo** | Sí (`*`) | `Macho` o `Hembra`. |
| **Peso (kg)** | Sí (`*`) | Número positivo mayor a `0` (admite decimales, ej. `3.5`). |
| **Edad (meses)** | Sí (`*`) | Número **entero** positivo mayor a `0` (ej. `12`). En las tarjetas se muestra formateado automáticamente en años y meses. |
| **Talla** | No | `Pequeño`, `Mediano` o `Grande`. |
| **Temperamento** | No | Texto libre (ej. *"Cariñoso, juguetón"*). |
| **Color de pelaje** | No | Texto libre (ej. *"Naranja atigrado"*). |
| **URL Fotografía** | No | Dirección web que comience con `http://` o `https://`. Si se deja vacía o el enlace falla, se muestra la imagen institucional por defecto. |
| **Historia / Notas** | No | Breve relato del rescate o personalidad visible en el catálogo. |

### Excepciones y Validaciones
| Situación / Error | Causa | Cómo resolverlo |
| :--- | :--- | :--- |
| *"El código felino '...' ya se encuentra registrado en el sistema."* | El código único ya pertenece a otro gato. | Pulsa **Generar** o escribe un código distinto. |
| *"El código solo puede contener letras, números y guiones."* | Contiene espacios, tildes o símbolos especiales. | Quita espacios y caracteres especiales (usa `-` o `_`). |
| *"El peso debe ser un número mayor a 0 kg."* / *"La edad debe ser mayor a 0 meses."* | Valor negativo, cero o decimal en edad. | Ingresa valores positivos y enteros para la edad. |
| *"Ingresa una URL de imagen válida (http/https)."* | Enlace mal escrito sin protocolo. | Copia el enlace completo comenzando por `https://`. |

![Figura 13: Mensaje de error cuando se intenta registrar un código felino duplicado](./capturas/32_admin_alta_felino_error.png)

---

## 6. Registro de Ingresos y Procedencia

**¿Para qué sirve y quién lo usa?**  
Registra formalmente el origen y las condiciones de llegada de un felino al café, quedando auditado qué miembro del personal realizó el registro.

### Paso a paso
1. En el menú lateral haz clic en **Ingresos de gatos**.
2. En **1. Felino que ingresa**, despliega el selector **Gato (\*)** y elige al felino. Verifica su ficha técnica en la columna derecha (*Felino Seleccionado*). *(Si aún no fue dado de alta, haz clic en el enlace "Primero da de alta al felino").*
3. En **2. Procedencia**, elige una de las tres tarjetas:
   - **Rescatado:** Rescatado de la calle por el equipo o tras un aviso.
   - **Fundación:** Derivado por una fundación aliada. **Al marcar esta opción se despliegan dos campos obligatorios adicionales:** *Institución (\*)* y *Fecha de derivación (\*)*.
   - **Particular:** Entregado por una persona que ya no puede cuidarlo.
4. Escribe **Observaciones** opcionales (detalles del hallazgo, rescatista o condición inicial) y presiona **"Registrar ingreso"**.

![Figura 14: Registro de ingreso por vía Rescatado con ficha técnica del felino](./capturas/33_admin_registrar_ingreso_rescatado.png)

![Figura 15: Registro de ingreso por vía Fundación mostrando los campos condicionales obligatorios](./capturas/34_admin_registrar_ingreso_fundacion.png)

### Campos, Límites y Excepciones
- **Gato (\*)** y **Vía de procedencia (\*):** Obligatorios.
- **Nombre de la institución** *(obligatorio solo si es Fundación)*: Máximo **150 caracteres**.
- **Fecha de derivación** *(obligatoria solo si es Fundación)*: Fecha válida que **no puede ser posterior a hoy** (*"La fecha de derivación no puede ser posterior a hoy."*).
- **Observaciones** *(opcional)*: Máximo **500 caracteres**.

---

## 7. Historial Clínico, Vacunación, Bioseguridad y Reporte Excel

**¿Para qué sirve y quién lo usa?**  
Centraliza la ficha veterinaria completa de cada gatito: castraciones, pruebas virales VIF/ViLeF, tratamientos, cirugías, calendario de vacunación/desparasitación y exportación del inventario felino a Excel.

### 7.1 Búsqueda, Filtros Clínicos y Exportación a Excel
1. Entra en **Historial clínico** desde el menú lateral.
2. Usa el **buscador** (por nombre o código único) y el selector de **7 filtros**:
   - *Todos los felinos*
   - *Estado Médico: Sanos* / *En Tratamiento* / *Aislamiento*
   - *Pendientes de Esterilización*
   - *Operativo: En Cuarentena* / *Operativo: Disponibles*
3. Haz clic en **"Ver Expediente Clínico"** en la tarjeta del gatito que deseas revisar o actualizar.

![Figura 16: Pantalla de Gestión Clínica e Inmunizaciones con panel de exportación Excel y filtros](./capturas/35_admin_gestion_clinica.png)

#### Exportar reporte de felinos a Excel (`.xlsx`)
En la barra superior del módulo puedes filtrar opcionalmente por **Fecha registro (Desde / Hasta)** y **Estado en reporte** (*Todos*, *Cuarentena*, *Disponible*, *En proceso de adopción*, *Adoptado*) y pulsar **"Exportar a Excel (.xlsx)"**.
- El archivo descargado (`Reporte_felinos_YYYY-MM-DD.xlsx`) contiene **9 columnas**: `Código Felino`, `Nombre`, `Sexo`, `Edad (meses)`, `Peso (kg)`, `Talla`, `Estado`, `Esterilizado` (*Sí/No*) y `Fecha Registro`.
- Si activaste filtros, aparece el botón **"Limpiar"** para restablecerlos.

> **Excepción en exportación Excel:** Si eliges una fecha *Desde* mayor que *Hasta*, el sistema bloquea la descarga con el aviso: *"La fecha inicial no puede ser mayor que la fecha final."*

### 7.2 Expediente Clínico — Pestaña 1: Tratamientos y Cirugías
Al abrir el expediente verás en la parte superior 4 tarjetas resumen (**Castración / Esterilizado**, **Resultado VIF**, **Resultado ViLeF** y **Estado Médico y Cuarentena**), y debajo la línea de tiempo cronológica de procedimientos realizados con veterinario, usuario que registró y fecha/hora.

![Figura 17: Expediente Clínico mostrando resumen sanitario y línea de tiempo de procedimientos](./capturas/36_admin_expediente_resumen_timeline.png)

#### Cómo registrar un nuevo procedimiento
1. Presiona **"Registrar Procedimiento"**.
2. Completa los campos obligatorios (`*`):
   - **Tipo de Procedimiento:** `Castración / Esterilización`, `Prueba Viral (VIF / ViLeF)`, `Tratamiento Farmacológico` o `Cirugía General`.
   - **Veterinario Responsable:** Nombre del médico veterinario.
   - **Diagnóstico Clínico** y **Descripción del Tratamiento / Intervención**.
3. Campos opcionales y estado resultante:
   - **Resultado VIF** y **Resultado ViLeF:** Deja `-- Mantener actual --` si no se realizó prueba nueva, o actualiza a `Negativo`, `Positivo`, `Pendiente` o `No realizado`.
   - **Estado Médico Resultante:** `Sano (Apto sala común)`, `En Tratamiento (Pasa a cuarentena)` o `Aislamiento Crítico`.
   - Casillas de **esterilización definitiva** y **aislamiento médico / cuarentena estricta**.
4. Presiona **"Guardar Procedimiento"**.

![Figura 18: Formulario de Nuevo Procedimiento Clínico con aviso de bloqueo automático a Cuarentena](./capturas/37_admin_form_procedimiento_cuarentena.png)

> **Regla automática — Bioseguridad y Catálogo Público:**
> 1. **Paso automático a Cuarentena:** Al seleccionar *En Tratamiento*, *Aislamiento Crítico* o marcar la casilla *Requiere aislamiento médico / cuarentena estricta*, el sistema muestra una advertencia amarilla y, al guardar, cambia automáticamente al felino a **`CUARENTENA`** ocultándolo del catálogo público.
> 2. **Alta automática a Disponible:** Cuando un felino que estaba en `CUARENTENA` recibe un nuevo procedimiento con estado médico resultante **`SANO`** (sin aislamiento), el sistema lo pasa automáticamente a **`DISPONIBLE`** y vuelve a aparecer en el catálogo público.
> 3. **Esterilización definitiva:** Al elegir *Castración / Esterilización* o activar la casilla de esterilización, el felino queda marcado permanentemente como esterilizado y no se revierte en consultas posteriores.

### 7.3 Expediente Clínico — Pestaña 2: Carnet de Vacunación y Desparasitación
Muestra la tabla histórica de vacunas y desparasitaciones aplicadas (que alimenta automáticamente el Carnet Sanitario PDF y el Semáforo de Alertas).

![Figura 19: Pestaña Carnet de Vacunación y Desparasitación con registros aplicados](./capturas/38_admin_expediente_inmunizaciones.png)

#### Cómo registrar una vacuna o desparasitación
1. Presiona **"Registrar Inmunización"**.
2. Selecciona **Tipo de Control (\*)**: `Vacuna` o `Desparasitación`.
3. Escribe o elige de las sugerencias el **Nombre del Biológico / Fármaco (\*)** (*Triple Felina*, *Rabia*, *Leucemia Felina (ViLeF)*, *Drontal Gatos*, *Revolution Plus*).
4. Selecciona **Fecha de Aplicación (\*)** y **Fecha de Próximo Refuerzo (\*)**.
5. Opcionalmente añade **Lote del Fármaco**, **Veterinario Responsable** y **Observaciones Clínicas**, y pulsa **"Guardar Inmunización"**.

![Figura 20: Formulario para registrar una nueva vacuna o desparasitación](./capturas/39_admin_form_inmunizacion.png)

> **Excepción en fechas de inmunización:** La fecha de próximo refuerzo debe ser **estrictamente posterior** a la fecha de aplicación. Si ingresas la misma fecha o una fecha anterior, el sistema bloquea el guardado con el mensaje: *"La fecha de refuerzo debe ser estrictamente posterior a la de aplicación."*

---

## 8. Alertas Sanitarias Preventivas

**¿Para qué sirve y quién lo usa?**  
Monitorea de forma automática todos los vencimientos sanitarios tanto de los gatitos que viven en el café como de los que ya fueron adoptados, evitando olvidos en refuerzos de vacunas, desparasitaciones o cirugías de esterilización.

### Cómo calcula el sistema las alertas automáticamente
1. **Vacunas y Desparasitaciones:** El sistema revisa el **último registro de cada biológico** para cada felino.
   - Si faltan **0 a 7 días** para su próximo refuerzo → se clasifica en **Amarillo (`Próximas 7 días`)**.
   - Si la fecha objetivo ya pasó (`días < 0`) → se clasifica en **Rojo (`Vencida`)** indicando hace cuántos días venció.
2. **Castración / Esterilización pendiente:** Detecta cualquier felino que aún no esté esterilizado y cumpla alguna de estas dos condiciones:
   - Tiene fecha programada de castración en los próximos 7 días (**Amarillo**) o vencida (**Rojo**).
   - No tiene fecha programada, pero su **edad estimada actual** (edad registrada al ingreso más los meses transcurridos desde entonces) alcanza o supera los **6 meses** → se activa en **Rojo** (*"Edad recomendada alcanzada · Requiere programación"*).

![Figura 21: Bandeja completa de Alertas Sanitarias Preventivas con tarjetas del semáforo](./capturas/40_admin_alertas_bandeja.png)

### Paso a paso para gestionar la bandeja
1. Haz clic en **Alertas sanitarias** en el menú lateral (o entra desde la campana superior).
2. Haz clic en cualquiera de las 3 tarjetas superiores (**Total pendientes**, **Vencidas (Rojo)** o **Próximas 7 días (Amarillo)**) para filtrar por nivel de urgencia.
3. Combina el **buscador** (por nombre del felino, código, detalle o nombre del adoptante) con los filtros de categoría (**Todas las categorías**, **Vacunas**, **Desparasitaciones**, **Castración**).
4. Revisa si el gato está bajo resguardo del refugio o si ya fue adoptado: en felinos adoptados la tarjeta muestra directamente el **nombre, correo y teléfono del adoptante** para contactarlo y coordinar su refuerzo.
5. Presiona **"Atender en Clínica"** para abrir el módulo clínico y registrar la vacuna, desparasitación o esterilización.

![Figura 22: Bandeja de Alertas filtrada por Próximas 7 días (Amarillo) con datos de contacto del adoptante](./capturas/41_admin_alertas_filtro_amarillas.png)

> **Regla automática — Resolución de alertas:** No existe un botón manual para "borrar" alertas; en cuanto registras el refuerzo inmunológico (con nueva fecha futura superior a 7 días) o la esterilización en el **Historial Clínico**, la alerta desaparece automáticamente de la bandeja y descuenta del contador de la campana.


---

## 9. Horarios de Visita y Control de Aforo

**¿Para qué sirve y quién lo usa?**  
Permite al administrador definir qué días y horarios atiende la sala de gatos, cuántas personas pueden ingresar por turno (aforo máximo) y bloquear temporalmente turnos por mantenimiento o jornadas veterinarias.

### Paso a paso
1. En el menú lateral entra a **Horarios de visita y aforo**.
2. En la parte superior verás los 3 contadores resumen: **Total franjas**, **Habilitadas** y **Bloqueadas**, y debajo todas las franjas agrupadas de **Lunes a Domingo** ordenadas por hora de inicio.
3. Para crear un turno nuevo, haz clic en **"Nueva franja"** (o en **"Añadir turno"** dentro del bloque de un día específico). Para modificar uno existente, pulsa **"Editar"** en su tarjeta.

![Figura 23: Módulo de Horarios de visita y aforo con tarjetas resumen y turnos por día](./capturas/42_admin_horarios_semanal.png)

4. En la ventana modal completa:
   - **Día de la semana (\*):** Lunes a Domingo.
   - **Hora de inicio (\*)** y **Hora de fin (\*):** Selectores cada 30 minutos desde `08:00` hasta `21:00`.
   - **Aforo máximo (\*):** Número entero entre `1` y `100` personas.
   - **Interruptor Habilitada / Bloqueada:** Define si el turno acepta reservas.
   - **Motivo del bloqueo** *(opcional, visible cuando el interruptor está en Bloqueada)*: Hasta **150 caracteres** (ej. *"Jornada veterinaria de vacunación"*). Este texto lo verán los clientes en el calendario público.
5. Presiona **"Crear franja"** o **"Guardar cambios"**.

![Figura 24: Ventana modal para crear o editar una franja horaria](./capturas/43_admin_modal_nueva_franja.png)

### Bloqueo y habilitación rápida en un clic
En la tarjeta de cualquier turno puedes hacer clic en **"Bloquear"** (si está habilitada) o **"Habilitar"** (si está bloqueada) para cambiar su disponibilidad al instante sin abrir el formulario. Si deseas explicar a los clientes la razón del cierre (por ejemplo, una jornada veterinaria o limpieza profunda), pulsa **"Editar"**, desactiva el turno como **Franja bloqueada** y redacta el **Motivo del bloqueo**.

![Figura 25: Modal de edición mostrando el interruptor de bloqueo y el campo de motivo visible para clientes](./capturas/60_admin_modal_bloquear_franja.png)

### Excepciones y Validaciones
| Situación / Error | Causa | Cómo resolverlo |
| :--- | :--- | :--- |
| *"El horario HH:MM - HH:MM se solapa con otra franja activa del día ..."* | Intentas crear, editar o re-habilitar un turno que se cruza con otro horario activo ese mismo día. | Ajusta las horas para que no se superpongan, o bloquea primero la franja que choca. |
| *"La hora de inicio debe ser anterior a la hora de finalización."* | Hora de fin igual o menor a hora de inicio. | Selecciona una hora de fin posterior. |
| *"El aforo máximo debe ser un número entero mayor a 0."* | Valor cero, negativo o decimal. | Ingresa un número entero positivo (1 a 100). |

![Figura 26: Mensaje de error por solapamiento al intentar crear un horario que se cruza con otro turno activo](./capturas/44_admin_modal_franja_solapamiento.png)

---

## 10. Postulaciones de Adopción y Visitas Domiciliarias

**¿Para qué sirve y quién lo usa?**  
Es el núcleo del proceso de adopción responsable. Permite al personal revisar cada solicitud recibida, verificar los documentos confidenciales del postulante, agendar la inspección domiciliaria, emitir el dictamen correspondiente y dar paso a la formalización del contrato.

```mermaid
flowchart LR
    P["1. Solicitud recibida<br/>(Pendiente de revisión)"] --> R["2. Revisar cuestionario<br/>y 3 documentos cifrados"]
    R --> V["3. Programar visita<br/>domiciliaria"]
    V --> D{"4. Emitir dictamen<br/>en domicilio"}
    D -- "APROBADA" --> C["5. Confirmar adopción<br/>y emitir Contrato PDF"]
    D -- "PENDIENTE ADECUACIONES" --> S["Postulante sube fotos<br/>antes de fecha límite"] --> D
    D -- "RECHAZADA" --> L["Felino vuelve a<br/>DISPONIBLE"]
```

### 10.1 Bandeja de Solicitudes y Agenda de Visitas
1. Haz clic en **Postulaciones de adopción** en el menú lateral.
2. En la pestaña **Solicitudes de adopción**, filtra por **felino (nombre o código)** o por **fecha de envío** (puedes borrar los filtros con **"Limpiar filtros"**). Haz clic en **"Ver expediente"** en la fila deseada.

![Figura 27: Bandeja administrativa de postulaciones de adopción con filtros](./capturas/45_admin_bandeja_postulaciones.png)

3. Cambia a la pestaña **Agenda de visitas domiciliarias** para consultar todas las visitas programadas, filtrarlas por fecha y acceder directamente a **"Emitir dictamen"** o **"Editar dictamen"**.

![Figura 28: Pestaña Agenda de visitas domiciliarias](./capturas/46_admin_agenda_visitas.png)

### 10.2 Revisión del Expediente (Modo Lectura) y Visor Seguro
Al abrir un expediente aparece la etiqueta **Modo lectura**, lo que garantiza que las respuestas originales del postulante son inmutables y nadie puede alterarlas.

![Figura 29: Expediente de postulación — Secciones 1 a 3 (datos, cuestionario y documentación)](./capturas/47_admin_expediente_secciones1_3.png)

1. **Sección 1 (Información del postulante):** Correo, teléfono, presupuesto mensual (Bs.) y dirección.
2. **Sección 2 (Cuestionario de vivienda y tenencia responsable):** Respuestas de mallas de protección, permiso del propietario, compromiso de tenencia responsable, otros animales y horas solo al día.
3. **Sección 3 (Documentación adjunta — Visor Seguro):** Muestra los 3 archivos obligatorios (*Cédula de identidad*, *Comprobante de servicios básicos* y *Croquis del domicilio*). Haz clic en **"Visualizar documento"** para descifrar y ver el archivo (imagen o PDF) dentro del visor protegido en pantalla, **sin exponer ningún enlace público**. Para cerrar el visor pulsa `X` o la tecla `Esc`.

![Figura 30: Visor Seguro de Documentos Cifrados (AES-256) abierto en el expediente](./capturas/48_admin_visor_seguro_documento.png)

### 10.3 Programar Visita Domiciliaria
1. Verifica que la solicitud tenga **Documentación completa (3/3)** y no esté en estado *Cancelada*, *Rechazada* ni *Finalizada*.
2. Haz clic en **"Programar visita"** en la barra superior del expediente.
3. Completa **Fecha de visita (\*)** *(desde hoy en adelante)*, **Hora inicio (\*)**, **Hora fin (\*)**, verifica o ajusta la **Dirección confirmada del domicilio (\*)** (precargada desde la solicitud) y añade **Observaciones adicionales** opcionales (ej. *"Llamar 15 minutos antes"*).
4. Pulsa **"Confirmar visita"**.

![Figura 31: Ventana modal para programar una visita domiciliaria](./capturas/49_admin_modal_programar_visita.png)

> **Regla automática:** Al confirmar la visita, el estado de la postulación cambia automáticamente a **`Visita domiciliaria programada`** y aparece de inmediato en la pestaña *Agenda de visitas domiciliarias*.

### 10.4 Emitir o Actualizar Dictamen Domiciliario
Tras visitar la vivienda del postulante:
1. En la **Sección 4 del expediente** (o desde la *Agenda de visitas*), pulsa **"Emitir dictamen"** (o **"Actualizar dictamen"** si ya hubo uno previo en adecuaciones).
2. Marca la **Lista de chequeo de inspección** (**Mallas instaladas**, **Balcones seguros**, **Espacio adecuado**); el sistema antepone este resumen automáticamente a tus observaciones.
3. Selecciona uno de los 3 resultados obligatorios:
   - **Aprobada:** Habilita de inmediato la Sección 5 para formalizar la adopción y generar el Contrato PDF.
   - **Pendiente de adecuaciones:** Habilita el campo **Plazo de subsanación (en días)** (de `1` a `30` días; si se deja vacío el sistema asigna **7 días calendario** por defecto). El postulante verá tus observaciones y podrá subir enlaces fotográficos de sus mejoras desde *Mi Perfil*; dichas fotos aparecerán en la Sección 4 del expediente para que luego puedas reevaluar con **"Actualizar dictamen"**.
   - **Rechazada:** Rechaza la solicitud, muestra tus observaciones al postulante en *Mi Perfil* y **devuelve automáticamente al felino al estado `DISPONIBLE`** en el catálogo público.
4. Escribe las **Observaciones de la evaluación (\*)** y presiona **"Guardar dictamen"**.

![Figura 32: Modal de emisión de dictamen domiciliario con lista de chequeo y plazo de subsanación](./capturas/50_admin_modal_dictamen_adecuaciones.png)

### 10.5 Baja Administrativa (Cancelar Solicitud)
Si antes de la formalización definitiva el postulante desiste o incumple condiciones, haz clic en **"Cancelar solicitud"** en la barra superior del expediente, escribe el **Motivo de cancelación (\*)** (hasta 300 caracteres) y confirma. El expediente mostrará un banner rojo de auditoría (*Motivo de baja, Cancelado por y Fecha de baja*) y el felino volverá automáticamente a **`DISPONIBLE`**.

![Figura 33: Modal de baja administrativa mostrando la advertencia irreversible y el motivo obligatorio de cancelación](./capturas/61_admin_modal_cancelar_postulacion.png)

### Excepciones y Validaciones del Módulo
| Situación / Error | Causa | Cómo resolverlo |
| :--- | :--- | :--- |
| *"Precondición documental incompleta: se requieren los 3 documentos obligatorios..."* | La solicitud aún no tiene cargados los 3 archivos (`3/3`). | Esperar o verificar que los 3 documentos obligatorios estén completos antes de agendar. |
| *"Conflicto de agenda: ya existe una visita domiciliaria programada el ... entre ... y ..."* | Ya existe otra visita programada que se cruza en el mismo día y horario. | Seleccionar otro horario o fecha libre en la agenda. |
| *"Conflicto de agenda: el horario seleccionado se cruza con un turno/reserva activa en la cafetería."* | Choque con un turno activo en el café. | Ajustar el horario de la visita fuera del rango en conflicto. |
| *"La hora de finalización debe ser posterior a la hora de inicio."* | Hora fin igual o menor a hora inicio. | Corregir el rango horario. |
| *"Bloqueo de contrato: el dictamen domiciliario actual es '...' y debe estar explícitamente en 'APROBADA'."* | Se intenta formalizar o generar contrato sin dictamen aprobado. | Programar la visita y emitir dictamen `APROBADA`. |
| *"Conflicto: No se puede cancelar una postulación que ya cuenta con contrato firmado o ha sido formalmente aprobada."* | Se intenta cancelar una solicitud ya `APROBADA` o `APROBADA_FINALIZADA`. | Las adopciones aprobadas/formalizadas no admiten cancelación directa por este botón. |

---

## 11. Formalización de Adopción, Contratos PDF, Carnet Sanitario y Seguimiento

**¿Para qué sirve y quién lo usa?**  
Consolida legalmente la entrega de un felino a su nueva familia, emite el contrato legal y el carnet sanitario oficiales en PDF, archiva la copia firmada del contrato, audita la bitácora fotográfica post-adopción y exporta reportes de adopciones a Excel.

### 11.1 Confirmar Adopción Definitiva (Sección 5 del Expediente)
Una vez que una postulación tiene dictamen **`APROBADA`**:
1. Abre su expediente y baja a la **Sección 5: Formalización de adopción y contrato legal PDF**.
2. Opcionalmente anota **Observaciones de entrega** (ej. *"Entregado con carnet de vacunación y transportadora"*).
3. Pulsa el botón verde **"Confirmar Adopción Definitiva"**.

![Figura 34: Secciones 4 y 5 del expediente mostrando la adopción formalizada y las opciones de contrato PDF](./capturas/51_admin_expediente_formalizacion.png)

> **Regla automática:** Al confirmar la adopción definitiva ocurren tres cambios atómicos simultáneos: (1) se crea el vínculo legal en estado **`VIGENTE`**, (2) el felino pasa a estado **`ADOPTADO`** (saliendo definitivamente del catálogo público) y (3) la postulación pasa a **`APROBADA_FINALIZADA`**.

### 11.2 Directorio de Adoptantes y Contratos
En el menú lateral entra a **Adopciones y contratos** para administrar todas las adopciones formalizadas:
- **Buscar y filtrar:** Busca por nombre del adoptante, correo, nombre de felino o código; filtra por estado del contrato (**Todos**, **Firma pendiente**, **Firmados**).
- **Exportar adopciones a Excel (`.xlsx`):** Filtra por **Fecha adopción (Desde / Hasta)** y **Estado en reporte** (*Vínculo vigente* / *Vínculo revocado*) y pulsa **"Exportar a Excel (.xlsx)"**. El archivo `Reporte_adopciones_YYYY-MM-DD.xlsx` incluye **8 columnas**: `ID Adopción`, `Código Felino`, `Felino`, `Adoptante`, `Email Adoptante`, `Teléfono`, `Estado Vínculo` y `Fecha Adopción`.

![Figura 35: Directorio de Adoptantes y Contratos con exportación Excel, filtros y tarjetas legales](./capturas/52_admin_directorio_adoptantes.png)

### 11.3 Contrato Legal de Adopción (PDF) y Resguardo de Copia Firmada
1. Haz clic en **"Generar / Descargar Contrato PDF"** (en el expediente, en el Directorio o en la ficha *Propietario* desde Inicio).
2. El sistema genera y descarga automáticamente el documento A4 `Contrato_Adopcion_<CODIGO>_<ID>.pdf` autocompletado con:
   - **Sección I:** Datos del Adoptante Responsable (Nombre, CI, Dirección verificada, Teléfono y Correo).
   - **Sección II:** Identificación del Felino (Nombre, Código único, Estado de esterilización o compromiso, Perfil VIF/ViLeF).
   - **Sección III:** Las 4 cláusulas legales obligatorias (tenencia interior *indoor*, mantenimiento de mallas de seguridad, seguimiento post-adopción y prohibición de abandono o transferencia a terceros) y bloque de firmas.

![Figura 36: Ejemplo real del Contrato Legal de Adopción PDF generado por la plataforma](./capturas/54_pdf_contrato_legal_oficial.png)

3. **Subir la copia firmada:** Imprime dos copias, hazlas firmar en el local y escanea o fotografía la copia firmada. Luego, en la tarjeta del adoptante, adjunta el archivo (**PDF, PNG, JPG o WEBP, máximo 10 MB**, guardado cifrado) **o** pega su enlace y presiona **"Subir firmado"**. La etiqueta cambiará de *Firma pendiente* a **Contrato firmado**.

### 11.4 Vista Previa y Descarga del Carnet Sanitario PDF
En el Directorio de Adoptantes, pulsa **"Ver Carnet Sanitario PDF"** sobre cualquier adopción para revisar su resumen médico oficial y descargar el archivo A4 `Carnet_Medico_<CODIGO>_<ID>.pdf` para entregar al adoptante.

![Figura 37: Ejemplo real del Carnet Sanitario y Ficha Médica Resumida PDF generado por la plataforma](./capturas/55_pdf_carnet_medico_oficial.png)

### 11.5 Auditoría y Calificación de la Bitácora Post-Adopción
1. Pulsa **"Seguimiento Post-Adopción"** sobre la adopción que deseas auditar.
2. Verás el historial cronológico de todos los controles enviados por el adoptante, cada uno con su **fotografía actual**, fecha, peso (kg), estado de adaptación, observaciones y quien lo registró.
3. En la parte inferior de cada control tienes los dos botones de calificación administrativa:
   - **`Satisfactorio`** (verde): El felino evoluciona bien en su nuevo hogar.
   - **`Con observación`** (ámbar): Se detecta algún punto que requiere seguimiento o contacto con la familia.
4. Al calificar, el sistema registra automáticamente tu nombre y la fecha de revisión en la auditoría del control.

![Figura 38: Bitácora de Seguimiento Post-Adopción en vista administrativa con botones de calificación](./capturas/53_admin_bitacora_calificacion.png)

### Excepciones y Validaciones
| Situación / Error | Causa | Cómo resolverlo |
| :--- | :--- | :--- |
| *"Conflicto de integridad: el felino '...' ya se encuentra en estado ADOPTADO."* | El gato ya fue formalizado en otra adopción. | Verificar la ficha del felino en el Directorio de Adoptantes. |
| *"Conflicto de unicidad: el felino '...' ya posee un vínculo de adopción vigente."* | Ya existe un vínculo activo para ese gato. | No se permite duplicar propietarios legales para el mismo felino. |
| *"La postulación aún no ha sido consolidada en adopciones_formales."* | Se intentó descargar el Contrato PDF antes de presionar *Confirmar Adopción Definitiva*. | Confirma primero la adopción definitiva en la Sección 5 del expediente. |
| *"Adjunta el archivo PDF/imagen del contrato firmado o ingresa su enlace."* | Se pulsó *Subir firmado* sin elegir archivo ni escribir URL. | Selecciona el archivo escaneado o pega el enlace antes de enviar. |

---

## 12. Importación Masiva de Felinos desde Excel (.xlsx)

**¿Para qué sirve y quién lo usa?**  
Permite al administrador cargar múltiples felinos a la vez a partir de una hoja de cálculo de Microsoft Excel (`.xlsx`), protegiendo la base de datos mediante validación fila por fila con **seguridad todo-o-nada (rollback)**.

### Paso 1: Descargar y llenar la Plantilla Oficial
1. En el menú lateral haz clic en **Importación masiva**.
2. Presiona **"Descargar plantilla oficial (.xlsx)"** para obtener el archivo `Plantilla_Importacion_Felinos.xlsx` (hoja `Plantilla_Felinos`).

![Figura 39: Pantalla inicial de Importación Masiva de Felinos mostrando la estructura oficial de columnas](./capturas/56_admin_importacion_inicial.png)

3. Llena tus registros respetando exactamente los nombres de las **10 columnas**:

| Columna | Obligatoria | Valores permitidos / Formato |
| :--- | :---: | :--- |
| `codigo_felino` | **Sí** | Código único (no puede repetirse dentro del Excel ni existir ya en la base de datos). |
| `nombre` | **Sí** | Nombre del felino (no puede quedar vacío). |
| `peso` | **Sí** | Número positivo mayor a `0` (ej. `3.8`). |
| `edad_meses` | **Sí** | Número **entero** positivo mayor a `0` (ej. `12`). |
| `sexo` | No | `MACHO` o `HEMBRA` (o vacío). |
| `estado` | No | `CUARENTENA`, `DISPONIBLE`, `ADOPCION` o `ADOPTADO`. *Si se deja vacío, el sistema asigna `DISPONIBLE`.* |
| `talla` | No | Ej. `Pequeño`, `Mediano`, `Grande`. |
| `color_pelaje` | No | Texto libre. |
| `temperamento` | No | Texto libre. |
| `esterilizado` | No | `SI`, `SÍ`, `TRUE` o `1` para marcar como esterilizado; cualquier otro valor o vacío queda en *No*. |

*(Las filas completamente vacías se ignoran automáticamente).*

#### Ejemplo de filas válidas listas para tu hoja Excel
| `codigo_felino` | `nombre` | `peso` | `edad_meses` | `sexo` | `estado` | `talla` | `color_pelaje` | `temperamento` | `esterilizado` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- | :---: |
| `CAT-TEO-101` | Canela | `3.4` | `14` | `HEMBRA` | `DISPONIBLE` | `Mediano` | Naranja atigrado | Cariñosa y tranquila | `SI` |
| `CAT-TEO-102` | Michi | `2.1` | `5` | `MACHO` | `CUARENTENA` | `Pequeño` | Blanco con gris | Juguetón y curioso | `NO` |

### Paso 2: Subir y Procesar el Lote
1. Arrastra tu archivo `.xlsx` (máximo **10 MB**) al recuadro punteado o haz clic para seleccionarlo desde tu equipo.
2. Verifica el nombre y tamaño mostrado y presiona **"Validar e importar lote"** (si elegiste el archivo equivocado, usa **"Quitar archivo"**).

### Paso 3A: Lote Rechazado con Rollback (Si existe algún error)
> **Regla automática — Integridad Todo o Nada:** Si **aunque sea una sola fila** contiene un error (un código repetido, un peso negativo, una edad en cero, un estado no válido o un código que ya existe en el sistema), **no se guarda ningún registro del archivo**. En su lugar, aparecerá un recuadro rojo con la tabla exacta indicando **Fila Excel**, **Columna** y **Detalle del error** para que corrijas tu planilla y la vuelvas a subir.

![Figura 40: Ejemplo real de lote rechazado mostrando el rollback aplicado y la tabla detallada de errores por fila](./capturas/57_admin_importacion_errores_rollback.png)

### Paso 3B: Importación Exitosa
Cuando todas las filas cumplen las reglas, aparece el recuadro verde confirmando cuántos felinos se insertaron, los **códigos asignados** y accesos rápidos para **"Importar otro lote"** o **"Ver felinos registrados"**.

![Figura 41: Resultado exitoso de importación masiva mostrando los códigos asignados en el lote](./capturas/58_admin_importacion_exitosa.png)

### Excepciones Adicionales del Módulo
- **Archivo con otra extensión (`.xls`, `.csv`, `.pdf`):** *"Solo se admiten archivos de Microsoft Excel con extensión .xlsx."*
- **Archivo superior a 10 MB:** *"El archivo supera el límite máximo permitido de 10 MB."*
- **Archivo dañado o sin filas de datos:** *"El archivo .xlsx está corrupto o no es legible."* / *"La planilla .xlsx está vacía o no contiene filas de datos."*
- **Encabezados modificados o eliminados:** *"La planilla no respeta las columnas de la plantilla oficial. Faltan: ..."*

---

# PARTE II — GUÍA PARA VISITANTES Y ADOPTANTES (PORTAL PÚBLICO)

## 13. Navegación Pública y Catálogo de Felinos

**¿Para qué sirve y quién lo usa?**  
Cualquier persona interesada en visitar **Teo Cat Café** o adoptar un gatito puede explorar el portal público sin necesidad de crear una cuenta.

### Recorrido por la Página de Inicio y el Catálogo
1. Al entrar a la web verás la barra superior con **Inicio**, **Adopta**, **Visita** e **Iniciar sesión** (o tu nombre si ya ingresaste).
2. Haz clic en **Adopta** (o en **"Ver gatitos disponibles"**) para abrir el **Catálogo en Adopción**.

![Figura 42: Página de inicio pública de Proyecto Teo & Teo Cat Café](./capturas/01_inicio_publico.png)

3. En el catálogo verás únicamente a los felinos en estado **Disponible** (los felinos en *Cuarentena* o ya *Adoptados* no aparecen aquí). Cada tarjeta muestra su foto, código único, sexo, edad, peso/talla, temperamento, color de pelaje e historia.

![Figura 43: Catálogo público de felinos disponibles para adopción](./capturas/02_catalogo_completo.png)

4. Usa la barra de búsqueda superior para filtrar en tiempo real por **nombre, código felino, temperamento o color de pelaje** (el contador a la derecha indica cuántos coinciden).

![Figura 44: Catálogo filtrado en tiempo real mediante el buscador](./capturas/03_catalogo_busqueda.png)

5. Al presionar **"Quiero Adoptar"** en la tarjeta del gatito que elegiste, irás al asistente de postulación. *(Si aún no iniciaste sesión, el sistema te redirigirá primero a la pantalla de acceso).*

---

## 14. Cómo Reservar una Visita a la Sala de Gatos

**¿Para qué sirve y quién lo usa?**  
Permite a los clientes consultar los turnos disponibles en tiempo real y reservar su ingreso a la sala de gatos sin riesgo de sobrecupo.

### Paso a paso
1. Haz clic en **Visita** en la barra superior.
2. En el **calendario interactivo de la izquierda**, navega entre meses (las fechas pasadas están deshabilitadas y el día actual tiene un borde celeste) y haz clic en la fecha deseada.
3. A la derecha se mostrarán todos los turnos programados para ese día con su estado:
   - **Disponible (verde):** Muestra cuántos cupos quedan de su aforo máximo (ej. *8 de 8 cupos disponibles*).
   - **Agotado (rojo):** No quedan cupos libres para ese horario.
   - **Bloqueado (ámbar):** Turno cerrado temporalmente, mostrando el motivo definido por el local (ej. *"Jornada veterinaria de vacunación"*).

![Figura 45: Calendario de visitas mostrando turnos disponibles y cupos restantes](./capturas/08_visita_calendario_disponible.png)

![Figura 46: Ejemplo de turno bloqueado mostrando al cliente el motivo configurado por el local](./capturas/09_visita_turno_bloqueado.png)

4. Haz clic en un turno **Disponible**, despliega **Cantidad de personas** (solo permite elegir hasta el número de cupos libres) y presiona **"Continuar con la reserva"**. *(Si no has iniciado sesión, aparecerá un recuadro con botón directo a Iniciar sesión).*

![Figura 47: Selección de turno y cantidad de visitantes](./capturas/10_visita_seleccion_personas.png)

5. Revisa el **Resumen de tu reserva** (Fecha, Horario y Visitantes). Puedes pulsar **"Modificar"** para cambiar la cantidad o **"Confirmar reserva"** para finalizar. Al confirmarse, verás el aviso verde de éxito con los cupos restantes actualizados y un botón directo a **"Ver mis reservas"**.

![Figura 48: Resumen previo a la confirmación definitiva de la reserva](./capturas/11_visita_resumen_confirmar.png)

![Figura 49: Vista móvil adaptable de la pantalla de reservas de visita desde un teléfono celular](./capturas/62_movil_visita_reservas.png)

### Excepciones y Reglas de Control de Aforo
- **Fechas pasadas:** Bloqueadas tanto en el calendario como en el servidor (*"No se pueden realizar reservas para fechas pasadas."*).
- **Una reserva por turno y fecha:** No puedes duplicar una reserva activa en el mismo horario y día (*"Ya posees una reserva activa para este mismo turno y fecha."*).
- **Protección contra sobrecupo simultáneo:** Si dos personas reservan los últimos cupos al mismo segundo, el sistema garantiza el límite del aforo, informa al segundo usuario (*"Capacidad máxima alcanzada. Cupos restantes: X. Solicitados: Y."*) y actualiza automáticamente la lista de turnos.

---

## 15. Cómo Postular para Adoptar (Asistente de 4 Pasos)

**¿Para qué sirve y quién lo usa?**  
Guía al usuario registrado para completar su solicitud formal de adopción y adjuntar sus documentos de respaldo de forma segura.

### Documentos a preparar antes de comenzar
Ten listos en formato **PDF, JPG o PNG** (tamaño máximo **5 MB por archivo**):
1. **Cédula de identidad** (anverso y reverso legibles).
2. **Comprobante de servicios básicos** reciente (factura de luz, agua o gas donde figure tu dirección).
3. **Croquis del domicilio** (mapa o esquema de ubicación para la visita domiciliaria).

### Paso 1 — Datos del postulante
Completa los 3 campos obligatorios y pulsa **"Siguiente"**:
- **Presupuesto mensual destinado (Bs.) (\*):** Número mayor a `0` (considera alimento, arena y veterinario).
- **Teléfono de contacto (\*):** Mínimo 7 caracteres.
- **Dirección del domicilio (\*):** Dirección completa (mínimo 5 caracteres).

![Figura 50: Asistente de adopción — Paso 1 (Datos del postulante)](./capturas/12_postulacion_paso1_datos.png)

### Paso 2 — Vivienda y tenencia responsable
Responde **Sí** o **No** a las 3 preguntas obligatorias (`*`): mallas de protección en ventanas/balcones, permiso del propietario o reglamento del edificio, y compromiso de tenencia responsable (esterilización, vacunas y no abandono). Opcionalmente indica si tienes otros animales en casa y cuántas horas al día estaría solo el gatito (de `0` a `24`). Pulsa **"Siguiente"**.

![Figura 51: Asistente de adopción — Paso 2 (Vivienda y tenencia responsable)](./capturas/13_postulacion_paso2_vivienda.png)

### Paso 3 — Carga de documentos de respaldo
Arrastra cada archivo sobre su zona punteada o haz clic para buscarlo.
- Mientras falte un archivo verás la etiqueta **Pendiente**; al subirse correctamente cambiará a **Cargado** mostrando nombre, formato, tamaño y el botón **"Reemplazar"**.
- Si intentas subir un formato no permitido (como `.txt`, `.docx` o `.heic`) o un archivo mayor a **5 MB**, aparecerá de inmediato un aviso rojo debajo de ese recuadro sin perder lo que ya cargaste.

![Figura 52: Paso 3 mostrando un documento cargado, uno pendiente y un ejemplo de error por formato no válido](./capturas/14_postulacion_paso3_docs_parcial.png)

![Figura 53: Paso 3 con los tres documentos obligatorios cargados correctamente (3/3)](./capturas/15_postulacion_paso3_docs_completos.png)

### Paso 4 — Revisión y confirmación
Verifica todos tus datos, respuestas y los 3 archivos adjuntos (puedes usar **"Anterior"** para corregir cualquier paso). Al pulsar **"Confirmar y enviar postulación"**, el sistema registra tu solicitud, cifra tus documentos (AES-256) y muestra la pantalla final de confirmación.

![Figura 54: Paso 4 — Resumen completo previo al envío definitivo de la postulación](./capturas/16_postulacion_paso4_revision.png)

> **Regla automática — Inmutabilidad y exclusión:** Una vez enviada, la solicitud queda **cerrada y no admite modificaciones posteriores**. Además, solo es posible postular a felinos que sigan en estado `DISPONIBLE` al momento del envío; si el felino cambió de estado antes de confirmar, el sistema avisará: *"El felino ... no se encuentra disponible."*

---

## 16. Uso de "Mi Perfil" (Reservas, Postulaciones, Carnet y Seguimiento)

**¿Para qué sirve y quién lo usa?**  
Es el espacio personal de cada usuario registrado/adoptante. Se accede haciendo clic en tu nombre en la barra superior derecha y está organizado en **3 pestañas**.

### 16.1 Pestaña "Mis reservas"
Muestra el historial de todas tus visitas agendadas con fecha, horario, cantidad de personas, estado (*Confirmada*, *Completada*, *Cancelada*, *No asistió*) y el botón **"Agendar visita"**.

![Figura 55: Mi Perfil — Pestaña Mis reservas](./capturas/17_perfil_mis_reservas.png)

### 16.2 Pestaña "Mis postulaciones"
Permite seguir en tiempo real el estado de todas tus solicitudes de adopción y la verificación de tus documentos (`Documentación completa (3/3)`).

![Figura 56: Mi Perfil — Pestaña Mis postulaciones con seguimiento de estados](./capturas/18_perfil_mis_postulaciones.png)

#### Subsanación de adecuaciones domiciliarias
Si tu solicitud pasa a estado **`Pendiente de adecuaciones`**, dentro de su tarjeta se abrirá el recuadro **Adecuaciones requeridas en domicilio**, indicando la **fecha límite** y las observaciones exactas de la visita.
1. Pega el enlace (`https://...`) de la fotografía que demuestra la mejora realizada y haz clic en **"+ Agregar"** (puedes agregar varias fotos a la lista previa o quitarlas con el ícono de papelera).
2. Presiona **"Guardar evidencias"**. Las fotos quedarán visibles en tu galería y en el expediente del administrador para su nueva evaluación.

![Figura 57: Recuadro de Subsanación de Adecuaciones con fecha límite y registro de evidencias fotográficas](./capturas/19_perfil_subsanacion_adecuaciones.png)

> **Excepción por plazo vencido:** Si llega una fecha posterior a la **fecha límite de subsanación**, el formulario se bloquea automáticamente y muestra el aviso rojo: *"El plazo de subsanación venció el YYYY-MM-DD. Ya no es posible registrar nuevas evidencias."* Tampoco se permiten enlaces duplicados ni formatos de URL inválidos.

#### Cancelar una solicitud de adopción
Si cambian tus planes mientras tu solicitud aún no ha sido formalizada, pulsa **"Cancelar solicitud"** en la tarjeta, escribe el **Motivo de cancelación (\*)** (máximo 300 caracteres) y pulsa **"Confirmar cancelación"**. La acción es irreversible y devuelve inmediatamente al felino al catálogo público.

![Figura 58: Ventana de confirmación para cancelar una solicitud de adopción](./capturas/20_perfil_modal_cancelar.png)

### 16.3 Pestaña "Mis adopciones" (Carnet Médico PDF y Bitácora)
Cuando tu adopción sea formalizada, aparecerá aquí cada felino adoptado con dos botones exclusivos:

![Figura 59: Mi Perfil — Pestaña Mis adopciones con botones de Seguimiento y Carnet Sanitario](./capturas/21_perfil_mis_adopciones.png)

#### Ver y descargar el Carnet Sanitario PDF
Haz clic en **"Ver carnet sanitario"** para abrir el documento oficial con el estado de castración, resultados VIF/ViLeF, tabla de vacunas aplicadas con próximos refuerzos, desparasitaciones y recomendaciones de cuidado. Presiona **"Descargar Carnet PDF"** para guardar el archivo en tu dispositivo.

![Figura 60: Vista previa completa del Carnet Médico Oficial con botón de descarga PDF](./capturas/22_perfil_carnet_medico_lleno.png)

#### Registrar controles en la Bitácora de Seguimiento Post-Adopción
Haz clic en **"Seguimiento"** para abrir la bitácora de tu gatito:
1. **Fotografía actual del felino en su hogar (\*):** Obligatoria. Haz clic en el recuadro punteado y elige una imagen (`JPG`, `PNG` o `WEBP`, máximo **10 MB**; puedes cambiarla antes de enviar con **"Cambiar"**).
2. **Observaciones de bienestar, alimentación y conducta (\*):** Obligatorio.
3. **Peso actual (kg)** *(opcional, de `0.1` a `30` kg)* y **Estado de adaptación** *(opcional, máx. 100 caracteres)*.
4. Presiona **"Enviar reporte de seguimiento"**. Tu reporte se añadirá al **Historial cronológico de controles** en estado *Pendiente de revisión*, y cuando el equipo de Teo Cat Café lo revise verás su calificación (**`Satisfactorio`** o **`Con observación`**).

![Figura 61: Bitácora de Seguimiento Post-Adopción — Formulario de registro con fotografía cargada](./capturas/23_perfil_bitacora_formulario.png)

![Figura 62: Bitácora de Seguimiento Post-Adopción — Historial cronológico con calificaciones](./capturas/24_perfil_bitacora_historial.png)

> **Excepciones en Bitácora:** Si intentas enviar sin foto o sin observación, el sistema lo bloqueará. Si la foto supera **10 MB** o no es una imagen válida, mostrará un aviso de error. El formulario de registro solo está habilitado mientras el vínculo legal de adopción se encuentre en estado `VIGENTE`.


---

# PARTE III — GUÍAS RÁPIDAS DEL MOSTRADOR, EXCEPCIONES, FAQ Y SOPORTE

## 17. Hojas de Referencia Rápida para el Mostrador

Las siguientes tres guías resumen los flujos cotidianos del café en pasos cortos, listas para imprimir y tener a la mano en recepción.

### 17.1 Rutina Diaria de Apertura del Local
1. **Iniciar sesión** en el Panel Administrativo (`/admin`).
2. **Revisar la Campana de Alertas Médicas (arriba a la derecha):**
   - Atender primero las alertas en **Rojo (Vencidas)** y planificar las **Amarillas (Próx. 7 días)**.
   - Si el felino ya fue adoptado, contactar al adoptante con los datos de la tarjeta para recordarle su vacuna o castración.
3. **Revisar *Horarios de visita y aforo*:**
   - Confirmar que los turnos del día estén habilitados con el aforo correcto.
   - Si hoy hay jornada veterinaria o limpieza profunda, pulsar **"Bloquear"** e indicar el motivo visible para clientes.
4. **Revisar *Postulaciones de adopción*:**
   - Verificar solicitudes nuevas con documentación `3/3` y abrir la **Agenda de visitas domiciliarias** del día.
5. **Revisar *Adopciones y contratos*:**
   - Filtrar por **Firma pendiente** para archivar contratos firmados y revisar controles nuevos en la **Bitácora de Seguimiento**.

### 17.2 Checklist: "Llegó un Gatito Nuevo"
- [ ] **Paso 1 — Alta en *Felinos*:** Pulsar *Generar* código (`CAT-TEO-XXX`), ingresar nombre, sexo, peso, edad, foto e historia, manteniendo el estado inicial en **`Cuarentena`**.
- [ ] **Paso 2 — Registrar procedencia en *Ingresos de gatos*:** Usar el enlace directo tras guardar y seleccionar *Rescatado*, *Fundación* (con institución y fecha) o *Particular*.
- [ ] **Paso 3 — Chequeo veterinario en *Historial clínico*:** Abrir su expediente y registrar pruebas VIF/ViLeF, tratamientos necesarios y vacunas/desparasitaciones iniciales con su fecha de próximo refuerzo.
- [ ] **Paso 4 — Alta a sala y catálogo:** Cuando el veterinario dé el alta, registrar un procedimiento en *Historial clínico* con **Estado Médico Resultante: `Sano`** (sin aislamiento); el gato pasará automáticamente de `CUARENTENA` a **`DISPONIBLE`** y se publicará en el catálogo web.

### 17.3 Checklist: "Entrega de un Gatito en Adopción"
- [ ] **Paso 1 — Verificar documentación (`3/3`)** en el Visor Seguro del expediente (Cédula, Factura de servicio y Croquis).
- [ ] **Paso 2 — Programar visita domiciliaria** (verificando que no haya choque en la Agenda).
- [ ] **Paso 3 — Emitir dictamen `APROBADA`** con lista de chequeo y observaciones. *(Si requiere mejoras, emitir `Pendiente de adecuaciones`, esperar fotos dentro del plazo y luego actualizar a `APROBADA`).*
- [ ] **Paso 4 — Confirmar Adopción Definitiva** en la Sección 5 del expediente (anotando observaciones de entrega si aplica).
- [ ] **Paso 5 — Imprimir y firmar el Contrato PDF:** Pulsar *Generar / Descargar Contrato PDF*, imprimir dos copias, firmarlas con el adoptante, escanear/fotografiar la copia firmada y subirla con **"Subir firmado"**.
- [ ] **Paso 6 — Entregar el Carnet Médico PDF:** Desde *Adopciones y contratos*, pulsar *Ver Carnet Sanitario PDF* → *Descargar Carnet PDF* (y recordar al adoptante que también puede descargarlo y enviar sus fotos mensuales desde *Mi perfil → Mis adopciones*).

---

## 18. Seguridad y Buenas Prácticas de Operación

- **Protección de equipos compartidos:** Si varias personas utilizan la computadora del mostrador, cierra siempre la sesión (**"Cerrar sesión"** al final del menú lateral) al finalizar tu turno o al ausentarte del equipo.
- **Confidencialidad de documentos personales:** Las cédulas de identidad, facturas de servicio, croquis domiciliarios, contratos firmados y fotografías de seguimiento se almacenan cifrados (AES-256) y solo son accesibles mediante sesión autorizada. Evita descargar o compartir documentos personales de postulantes fuera de los canales oficiales del café.
- **Respaldo de contratos firmados:** Archiva la copia física firmada en carpeta y sube de inmediato su versión escaneada o fotografiada en la tarjeta del adoptante para mantener el filtro *Firma pendiente* en cero.
- **Validación de respaldos Excel:** Antes de importar lotes masivos `.xlsx`, utiliza siempre la plantilla oficial descargada del sistema sin renombrar ni eliminar encabezados.

---

## 19. Catálogo Maestro de Excepciones y Solución de Problemas

Esta tabla consolida las validaciones y mensajes de error más importantes de todos los módulos:

| Módulo | Mensaje o situación en pantalla | Causa exacta | Cómo resolverlo |
| :--- | :--- | :--- | :--- |
| **Acceso / Sesión** | *"Credenciales inválidas"* | Correo mal escrito, contraseña incorrecta o cuenta desactivada. | Revisa el correo y usa el ícono del ojo para comprobar mayúsculas/minúsculas. |
| **Acceso / Sesión** | *"Ya existe una cuenta registrada con este correo electrónico."* | Se intenta registrar un correo que ya tiene cuenta. | Inicia sesión en lugar de crear una cuenta nueva. |
| **Acceso / Sesión** | La pantalla regresa a `/login` tras horas de uso | La sesión caducó automáticamente tras **4 horas**. | Vuelve a iniciar sesión; ningún dato guardado se pierde. |
| **Acceso / Sesión** | Redirección automática al inicio desde `/admin` | La cuenta iniciada tiene rol de visitante/adoptante y no de administrador. | Cierra sesión e ingresa con una cuenta administrativa. |
| **KPIs / Excel** | *"La fecha inicial no puede ser posterior a la fecha final."* | Rango de fechas invertido (`Desde > Hasta`). | Corrige la fecha inicial o final antes de consultar/exportar. |
| **Alta de Felinos** | *"El código felino '...' ya se encuentra registrado..."* | Código duplicado en el inventario. | Pulsa **Generar** o asigna un código único diferente. |
| **Ingresos** | *"La fecha de derivación no puede ser posterior a hoy."* | Se eligió una fecha futura en vía *Fundación*. | Selecciona la fecha de hoy o una fecha anterior. |
| **Historial Clínico** | *"La fecha de refuerzo debe ser estrictamente posterior a la de aplicación."* | Fecha de próximo refuerzo igual o anterior a la aplicación. | Ingresa una fecha futura respecto al día de aplicación. |
| **Horarios y Aforo** | *"El horario ... se solapa con otra franja activa..."* | Cruce de horarios en el mismo día de la semana. | Cambia el rango horario o bloquea primero la franja que se cruza. |
| **Reservas** | *"Ya posees una reserva activa para este mismo turno y fecha."* | El cliente intenta reservar dos veces el mismo turno el mismo día. | Revisar la reserva ya confirmada en *Mi perfil → Mis reservas*. |
| **Reservas** | *"Capacidad máxima alcanzada. Cupos restantes: X..."* | Otro visitante reservó los últimos cupos segundos antes. | El calendario se actualiza solo; elegir menos personas u otro horario. |
| **Postulaciones** | *"El felino ... no se encuentra disponible"* | El gatito cambió de estado (cuarentena/adoptado) antes de confirmar el envío. | Regresar al catálogo para ver los felinos actualmente disponibles. |
| **Postulaciones** | *"Formato no válido"* o *"Excede 5 MB"* | Archivo distinto de PDF/JPG/PNG o demasiado pesado. | Convertir a PDF/JPG/PNG y reducir el tamaño a menos de 5 MB. |
| **Visitas Domiciliarias** | *"Precondición documental incompleta"* | Faltan archivos de los 3 documentos obligatorios (`< 3/3`). | Verificar que la postulación tenga los 3 documentos completos antes de agendar. |
| **Visitas Domiciliarias** | *"Conflicto de agenda: ya existe una visita..."* | Superposición con otra visita domiciliaria o turno de cafetería. | Elegir otra hora o fecha libre en la agenda. |
| **Subsanación** | *"El plazo de subsanación venció el ..."* | Ya pasó la fecha límite otorgada en el dictamen. | Contactar a administración para reevaluar o emitir un nuevo dictamen. |
| **Cancelación** | *"No se puede cancelar una postulación que ya cuenta con contrato firmado o ha sido formalmente aprobada."* | La solicitud ya está `APROBADA` o `APROBADA_FINALIZADA`. | Las adopciones aprobadas/formalizadas no se cancelan desde el botón de baja. |
| **Adopciones / Contratos** | *"Bloqueo de contrato: el dictamen domiciliario actual es '...'..."* | No existe dictamen `APROBADA` o no se confirmó aún la adopción definitiva. | Emitir dictamen `APROBADA` y pulsar *Confirmar Adopción Definitiva*. |
| **Carnet / Bitácora** | *"Acceso no autorizado (HTTP 403)"* | Usuario distinto al adoptante legítimo o sin rol admin intenta acceder. | Iniciar sesión con la cuenta del adoptante propietario o de administrador. |
| **Bitácora** | *"Adjunta una fotografía actual..."* / *"Supera 10 MB"* | Falta la foto obligatoria, formato no imagen o peso > 10 MB. | Seleccionar una foto JPG, PNG o WEBP de hasta 10 MB. |
| **Importación Excel** | *"Lote Rechazado · Rollback Transaccional Aplicado"* | Al menos una fila del `.xlsx` tiene error o código duplicado. | Revisar la tabla *Fila Excel / Columna / Detalle*, corregir el archivo y volver a subirlo. |

---

## 20. Preguntas Frecuentes (FAQ)

1. **¿Por qué un gatito recién registrado no aparece en el catálogo público?**  
   Porque el estado inicial por defecto es **Cuarentena** y el catálogo público muestra exclusivamente felinos en estado **Disponible**. Cuando reciba el alta médica en *Historial clínico* (estado médico *Sano*), pasará automáticamente a *Disponible*.

2. **¿Cómo retiro de emergencia a un gato del catálogo público si se enferma?**  
   Abre su **Expediente Clínico** → **Registrar Procedimiento**, selecciona **Estado Médico Resultante: `En Tratamiento`** o **`Aislamiento Crítico`** y guarda. El sistema lo pasará automáticamente a **`CUARENTENA`** y lo ocultará del catálogo público al instante.

3. **¿Se puede editar una postulación de adopción después de enviarla?**  
   No. Por transparencia y auditoría, toda solicitud enviada es **inmutable**. Si el postulante cometió un error grave antes de la visita, puede cancelarla indicando el motivo y volver a postular.

4. **¿Por qué no puedo agendar una visita domiciliaria desde un expediente?**  
   Porque el sistema exige obligatoriamente que los **3 documentos de respaldo (`3/3`)** estén cargados y que la postulación no esté *Cancelada*, *Rechazada* ni *Finalizada*.

5. **¿Qué pasa si un postulante cancela su solicitud o la visita resulta rechazada?**  
   La solicitud cierra con el motivo auditado y el felino **regresa automáticamente a estado `DISPONIBLE`** en el catálogo público para que otras familias puedan postular.

6. **¿Por qué me aparecen alertas rojas de "Castración pendiente" para gatos que nunca tuvieron fecha programada?**  
   Porque el sistema calcula automáticamente la edad actual estimada de cada felino no esterilizado (sumando los meses transcurridos desde su alta). Al alcanzar o superar los **6 meses**, genera la alerta roja preventiva hasta que se registre su esterilización en *Historial clínico*.

7. **¿Cómo hago para que desaparezca una alerta de la Campana o de la Bandeja de Alertas?**  
   Registrando el refuerzo de la vacuna/desparasitación (con nueva fecha futura mayor a 7 días) o el procedimiento de castración en el **Historial Clínico** de ese felino. La resolución es 100% automática.

8. **¿Por qué un cliente ve un día sin turnos disponibles en la página de Visita?**  
   Porque ese día de la semana no tiene franjas horarias creadas en *Horarios de visita y aforo*. Basta con crear al menos una franja habilitada para ese día.

9. **¿Qué sucede si bloqueo un turno en Horarios y Aforo?**  
   Los clientes seguirán viendo el horario en el calendario, pero marcado como **Bloqueado** junto con el motivo que escribiste (ej. *"Jornada veterinaria"*), sin poder seleccionarlo.

10. **¿Cuándo puede un adoptante descargar el Carnet Médico y subir fotos en la Bitácora?**  
    Inmediatamente después de que administración presione **"Confirmar Adopción Definitiva"**. Desde ese momento el felino aparecerá en *Mi perfil → Mis adopciones*.

11. **¿La fotografía en la Bitácora de Seguimiento es opcional?**  
    No. Tanto la fotografía actual del gato (`JPG`, `PNG` o `WEBP`, hasta **10 MB**) como las observaciones de bienestar son obligatorias en cada reporte.

12. **¿Qué calificaciones puede asignar el administrador a un reporte de seguimiento?**  
    Exactamente dos: **`Satisfactorio`** (verde) o **`Con observación`** (ámbar). Mientras no se revise, figura como **`Pendiente de revisión`**.

13. **¿Qué pasa si en la Importación Masiva Excel de 20 gatos solo la fila 18 tiene un error?**  
    No se importa ninguno de los 20 gatos (*rollback transaccional*), evitando cargas parciales o duplicadas. Corrige la fila 18 según la tabla de errores y vuelve a subir el archivo.

14. **¿Qué información incluyen los reportes Excel exportados?**  
    El reporte de **Felinos** (desde *Historial clínico*) exporta 9 columnas de inventario y estado sanitario; el reporte de **Adopciones** (desde *Adopciones y contratos*) exporta 8 columnas de tenencia y contacto, omitiendo siempre contraseñas y datos internos de cifrado.

15. **¿El sistema funciona desde el celular del personal o de los visitantes?**  
    Sí. Todas las vistas, el menú administrativo, el calendario de reservas, el asistente de adopción y las tablas de postulaciones se adaptan automáticamente a pantallas de teléfonos y tablets.

---

## 21. Glosario de Términos

- **Aforo máximo:** Número límite de visitantes permitidos simultáneamente dentro de la sala de gatos en un turno.
- **Bitácora de seguimiento:** Historial cronológico con fotografías, peso y observaciones que envía el adoptante tras la adopción, auditable y calificable por el personal del café.
- **Carnet Sanitario / Médico:** Documento oficial descargable en PDF que resume la esterilización, resultados VIF/ViLeF, vacunas, desparasitaciones y cuidados recomendados de un felino adoptado.
- **Cifrado AES-256:** Mecanismo de protección que resguarda los documentos personales, contratos firmados y fotos de seguimiento para que solo puedan visualizarse mediante sesiones autorizadas.
- **Cuarentena:** Estado operativo preventivo en el que un felino recién llegado o en tratamiento médico permanece separado y oculto del catálogo público.
- **Dictamen domiciliario:** Resolución emitida tras inspeccionar el hogar del postulante: *Aprobada*, *Pendiente de adecuaciones* o *Rechazada*.
- **Franja horaria:** Bloque horario configurado para un día de la semana (ej. Lunes de `09:00` a `11:00`) con un aforo máximo definido.
- **Inmutabilidad:** Garantía del sistema por la cual una postulación enviada o una adopción formalizada no puede ser alterada retroactivamente.
- **KPI (Indicador Clave de Gestión):** Métrica o gráfico resumen que permite evaluar la población felina, la conversión de adopciones, la ocupación de sala y los motivos de rechazo.
- **Rollback transaccional:** Protección todo-o-nada durante la importación de archivos Excel que cancela todo el lote si se detecta al menos un error, evitando registros incompletos.
- **Subsanación:** Proceso mediante el cual un postulante corrige observaciones de seguridad en su vivienda (como instalar mallas) y registra evidencias fotográficas dentro del plazo límite.
- **VIF / ViLeF:** Pruebas veterinarias para descartar Inmunodeficiencia Felina y Leucemia Felina.
- **Vínculo legal vigente:** Relación oficial activa entre un adoptante y su felino generada al confirmar la adopción definitiva.

---

## 22. Contacto y Soporte del Local

- **Establecimiento:** Teo Cat Café — Proyecto Teo
- **Dirección del local:** Calle Montevideo N° 226, esquina Av. Capitán Ravelo (Sopocachi / Centro), La Paz, Bolivia
- **Teléfono / WhatsApp de atención:** `+591 62379506`
- **Horario de atención:** Lunes a domingo, de 09:00 a 21:00
- **Redes sociales oficiales:** Facebook, Instagram y TikTok (*Teo Cat Café*)
