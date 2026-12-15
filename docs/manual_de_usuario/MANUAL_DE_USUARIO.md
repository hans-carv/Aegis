# Manual de Usuario — Proyecto Teo & Teo Cat Café

**Versión:** 1.0  
**Fecha:** Diciembre 2026  
**Dirigido a:** Personal administrativo y operativo de Teo Cat Café, visitantes y postulantes a adopción.

---

## Ficha y Control de Versiones

| Versión | Fecha | Descripción |
| :---: | :--- | :--- |
| **1.0** | Diciembre 2026 | Versión inicial completa para entrega al local (cubre todos los módulos públicos, de adoptantes y administrativos). |

---

## Índice General

- [1. Introducción y Bienvenida](#1-introducción-y-bienvenida)
- [2. Primeros Pasos y Acceso al Sistema](#2-primeros-pasos-y-acceso-al-sistema)
- [3. Guía Visual de Estados y Etiquetas](#3-guía-visual-de-estados-y-etiquetas)
- **PARTE I — GUÍA PARA EL PERSONAL DEL LOCAL (PANEL ADMINISTRATIVO)**
  - [4. Panel de Inicio, Indicadores (KPIs) y Campana de Alertas](#4-panel-de-inicio-indicadores-kpis-y-campana-de-alertas)
  - [5. Alta de Nuevos Felinos](#5-alta-de-nuevos-felinos)
  - [6. Registro de Ingresos y Procedencia](#6-registro-de-ingresos-y-procedencia)
  - [7. Historial Clínico, Vacunas y Exportación a Excel](#7-historial-clínico-vacunas-y-exportación-a-excel)
  - [8. Alertas Sanitarias Preventivas](#8-alertas-sanitarias-preventivas)
  - [9. Horarios de Visita y Control de Aforo](#9-horarios-de-visita-y-control-de-aforo)
  - [10. Postulaciones de Adopción y Visitas Domiciliarias](#10-postulaciones-de-adopción-y-visitas-domiciliarias)
  - [11. Adopciones Formales, Contratos PDF, Carnet Médico y Seguimiento](#11-adopciones-formales-contratos-pdf-carnet-médico-y-seguimiento)
  - [12. Importación Masiva desde Excel (.xlsx)](#12-importación-masiva-desde-excel-xlsx)
- **PARTE II — GUÍA PARA VISITANTES Y ADOPTANTES (PORTAL PÚBLICO)**
  - [13. Explorar la Web y el Catálogo de Gatitos](#13-explorar-la-web-y-el-catálogo-de-gatitos)
  - [14. Crear Cuenta e Iniciar Sesión](#14-crear-cuenta-e-iniciar-sesión)
  - [15. Cómo Reservar una Visita a la Sala de Gatos](#15-cómo-reservar-una-visita-a-la-sala-de-gatos)
  - [16. Cómo Postular para Adoptar (Asistente de 4 Pasos)](#16-cómo-postular-para-adoptar-asistente-de-4-pasos)
  - [17. Uso de "Mi Perfil" (Reservas, Postulaciones, Carnet y Seguimiento)](#17-uso-de-mi-perfil-reservas-postulaciones-carnet-y-seguimiento)
- **PARTE III — REFERENCIA, SEGURIDAD Y SOPORTE**
  - [18. Seguridad y Buenas Prácticas en el Local](#18-seguridad-y-buenas-prácticas-en-el-local)
  - [19. Preguntas Frecuentes (FAQ)](#19-preguntas-frecuentes-faq)
  - [20. Solución de Problemas Comunes](#20-solución-de-problemas-comunes)
  - [21. Glosario en Lenguaje Simple](#21-glosario-en-lenguaje-simple)
  - [22. Contacto y Soporte del Local](#22-contacto-y-soporte-del-local)

---

## 1. Introducción y Bienvenida

Bienvenido al **Manual de Usuario de Proyecto Teo & Teo Cat Café**. Esta plataforma web fue diseñada para acompañar todo el trabajo diario del café y del refugio: desde que un gatito rescatado llega al local, pasa por sus controles veterinarios y conoce visitantes en la sala, hasta que encuentra una familia definitiva con contrato firmado y seguimiento posterior.

El sistema está pensado para dos tipos de personas:

```mermaid
flowchart LR
    U["👥 Visitantes y Adoptantes"] --> U1["Ver catálogo de gatitos"]
    U --> U2["Reservar turnos de visita"]
    U --> U3["Enviar solicitud de adopción"]
    U --> U4["Ver su perfil, carnet y bitácora"]

    A["🛡️ Personal del Local (Administrador)"] --> A1["Registrar gatos e ingresos"]
    A --> A2["Control médico, vacunas y alertas"]
    A --> A3["Configurar horarios y aforo"]
    A --> A4["Evaluar postulaciones y visitas"]
    A --> A5["Emitir contratos, carnets y reportes Excel"]
```

---

## 2. Primeros Pasos y Acceso al Sistema

### ¿Qué necesitas para usar el sistema?
- Una computadora, laptop, tablet o teléfono celular con acceso a internet.
- Un navegador web actualizado (Google Chrome, Microsoft Edge, Firefox o Safari).
- Para funciones de oficina (descargar reportes o cargar lotes): Microsoft Excel o un lector de archivos `.xlsx` y visor de documentos PDF.

### Cómo ingresar
1. Abre tu navegador e ingresa a la dirección web asignada al sistema de **Teo Cat Café**.
2. Verás la página principal pública de **Proyecto Teo**.
3. Si ya tienes cuenta (como visitante o como personal administrativo), haz clic en el botón **"Iniciar sesión"** ubicado en la esquina superior derecha.
4. Escribe tu **correo electrónico** y **contraseña** y presiona **"Iniciar sesión"**:
   - Si eres **Personal Administrativo (`ADMIN`)**, el sistema te llevará automáticamente al **Panel de administración**.
   - Si eres **Visitante / Adoptante (`USUARIO`)**, te llevará al portal principal donde podrás reservar visitas, postular o revisar **Mi perfil**.

> **Nota sobre la sesión:** Por seguridad, tu sesión permanece abierta durante **4 horas**. Si pasa ese tiempo sin actividad o ves que la pantalla te pide volver a entrar, solo inicia sesión nuevamente.

---

## 3. Guía Visual de Estados y Etiquetas

A lo largo del sistema verás etiquetas de colores que indican en qué etapa se encuentra cada gatito, reserva o solicitud:

### Estados de un Felino
| Etiqueta | Significado | ¿Aparece en el catálogo público? |
| :--- | :--- | :---: |
| **En cuarentena** | El gatito acaba de llegar o está en observación/tratamiento médico. | No (oculto por bioseguridad) |
| **Disponible** | Está sano, evaluado y listo para recibir solicitudes de adopción. | Sí |
| **En adopción** | Tiene una solicitud de adopción activa en evaluación. | Sí (como referencia) / bloqueado según etapa |
| **Adoptado** | Ya tiene un propietario legal definitivo y contrato formalizado. | No (pasa a archivo histórico) |

### Estados de una Reserva de Visita
| Etiqueta | Significado |
| :--- | :--- |
| **Confirmada** | El turno quedó reservado correctamente con los cupos descontados. |
| **Completada** | La visita ya se realizó. |
| **Cancelada** | La reserva fue anulada y los cupos volvieron a quedar libres. |
| **No asistió** | El visitante no se presentó en el horario reservado. |

### Estados de una Postulación de Adopción
| Etiqueta | Significado |
| :--- | :--- |
| **Pendiente de revisión** | El formulario y los documentos fueron enviados y esperan revisión del personal. |
| **Visita domiciliaria programada** | El personal ya agendó fecha y hora para inspeccionar el hogar. |
| **Pendiente de adecuaciones** | Tras la visita, el hogar necesita mejoras (ej. mallas en balcón) dentro de un plazo límite. |
| **Aprobada** | La visita domiciliaria fue favorable; el caso está listo para formalizar adopción y contrato. |
| **Adopción formalizada / Finalizada** | El adoptante ya fue vinculado legalmente y el felino pasó a estado *Adoptado*. |
| **Rechazada** | El hogar no cumplió los criterios de seguridad; el felino vuelve automáticamente al catálogo. |
| **Cancelada** | El postulante o la administración dio de baja la solicitud; el felino vuelve al catálogo. |

---

# PARTE I — GUÍA PARA EL PERSONAL DEL LOCAL (PANEL ADMINISTRATIVO)

Al iniciar sesión con una cuenta de administrador, accederás al **Panel de administración**. A la izquierda verás el **menú lateral** (que puedes retraer con el botón de la flecha junto al logo para ganar más espacio en pantalla, o abrir desde el botón de menú en celulares) con **9 módulos**:

1. **Inicio** (Indicadores KPIs, accesos rápidos y tarjetas de felinos)
2. **Ingresos de gatos**
3. **Felinos** (Alta de nuevos gatos)
4. **Historial clínico**
5. **Horarios de visita y aforo**
6. **Postulaciones de adopción**
7. **Adopciones y contratos**
8. **Alertas sanitarias**
9. **Importación masiva**

---

## 4. Panel de Inicio, Indicadores (KPIs) y Campana de Alertas

Al entrar al panel verás el resumen completo de cómo va el café y el refugio en tiempo real.

![Figura 1: Panel de administración — Indicadores Clave de Gestión (KPIs) y barra superior](./capturas/15_admin_inicio_kpis.png)

### Qué puedes hacer aquí
1. **Consultar los Indicadores Clave de Gestión (KPIs):**
   - Usa los botones de periodo en la parte superior derecha del tablero (**Mensual 30d**, **Trimestral 90d**, **Anual 365d** o **Histórico**) o elige un rango personalizado con las casillas de fecha (**Desde / Hasta**).
   - Presiona el botón de actualizar (flecha circular) para refrescar los números al instante.
   - Revisa las 4 tarjetas principales: **Población felina actual**, **Adopciones exitosas** (con porcentaje de conversión), **Postulaciones en periodo** y **Ocupación promedio de la sala**.
   - Debajo verás el gráfico circular de **Distribución de población felina** (Adoptado, Cuarentena, Disponible), la **Ocupación de visitas por semana** y los **Principales motivos de rechazo en visitas domiciliarias**.

2. **Usar la Campana de Alertas Médicas (siempre visible arriba a la derecha):**
   - El botón **"Alertas médicas"** muestra un número en rojo o amarillo cuando hay vacunas, desparasitaciones o castraciones vencidas o próximas a vencer.
   - Al hacer clic se despliega el **Semáforo de Alertas Sanitarias** con un resumen rápido de vencidas y próximas (7 días), y un enlace directo **"Ver bandeja completa de alertas"**.

![Figura 2: Campana desplegable del Semáforo de Alertas Sanitarias](./capturas/17_admin_campana_alertas.png)

3. **Accesos rápidos y Felinos en seguimiento:**
   - Si bajas por la página de Inicio, encontrarás tarjetas de acceso directo a **Ingresos de gatos**, **Alta de felinos** e **Historial Clínico**, seguidas de la cuadrícula en vivo de todos los gatitos registrados, donde cada tarjeta tiene dos botones rápidos: **Clínico** (abre su expediente médico) y **Propietario** (abre su ficha administrativa y propietario legal).

![Figura 3: Vista completa del Panel de Inicio con accesos rápidos y cuadrícula de felinos](./capturas/16_admin_inicio_completo.png)

---

## 5. Alta de Nuevos Felinos

Usa este módulo cada vez que llegue un gatito nuevo que aún no existe en el sistema.

![Figura 4: Formulario de Alta de Felino con previsualización en vivo de la tarjeta](./capturas/18_admin_alta_felino.png)

### Paso a paso
1. En el menú lateral haz clic en **Felinos**.
2. En **Identificación y Estado**:
   - **Código único (\*):** Escribe un código (ej. `CAT-001`) o haz clic en el botón **"Generar"** para que el sistema cree uno automático (`CAT-TEO-XXX`).
   - **Nombre (\*):** Nombre del gatito.
   - **Estado inicial (\*):** Por defecto viene en **Cuarentena** (recomendado para todo rescate recién llegado). También puedes elegir *Disponible*, *En Adopción* o *Adoptado*.
   - **Sexo (\*):** *Macho* o *Hembra*.
3. En **Características Físicas**:
   - Ingresa **Peso (kg) (\*)**, **Edad (meses) (\*)**, y opcionalmente **Talla** (*Pequeño*, *Mediano*, *Grande*), **Temperamento** y **Color de pelaje**.
4. En **Ficha Pública y Multimedia**:
   - Pega la **URL de la fotografía** (si aún no tienes foto, el sistema mostrará una imagen por defecto) y escribe una breve **Historia / Notas** sobre su personalidad o rescate.
5. A la derecha verás la **Previsualización de Tarjeta** actualizándose en tiempo real tal como la verán los clientes.
6. Haz clic en **"Registrar Felino"**. Al guardarse, aparecerá un botón directo **"Proceder ahora a registrar procedencia / ingreso de este felino"** para completar su acta de llegada.

---

## 6. Registro de Ingresos y Procedencia

Este módulo registra **cómo y de dónde** llegó cada gatito al café.

![Figura 5: Pantalla de Registro de Ingreso con ficha del felino seleccionado](./capturas/19_admin_registrar_ingreso.png)

### Paso a paso
1. En el menú lateral ve a **Ingresos de gatos**.
2. En **1. Felino que ingresa**, despliega la lista **Gato (\*)** y elige al felino (si acabas de crearlo en el paso anterior, ya aparecerá seleccionado). A la derecha verás su tarjeta técnica para confirmar que es el gatito correcto.
3. En **2. Procedencia**, elige una de las tres opciones:
   - **Rescatado:** Rescatado de la calle por el equipo o tras un aviso.
   - **Fundación:** Derivado por una fundación aliada. *Al elegir esta opción, el sistema pedirá obligatoriamente el **Nombre de la institución** y la **Fecha de derivación** (no puede ser futura).*
   - **Particular:** Entregado por una persona que ya no puede cuidarlo.
4. Opcionalmente añade **Observaciones** (estado en que llegó, datos de quien lo trajo, etc.) y presiona **"Registrar ingreso"**.

---

## 7. Historial Clínico, Vacunas y Exportación a Excel

Aquí se lleva el control veterinario completo de cada gatito: cirugías, pruebas virales, tratamientos y carnet de vacunación/desparasitación.

![Figura 6: Gestión Clínica e Inmunizaciones con filtros y exportación a Excel](./capturas/20_admin_gestion_clinica.png)

### Buscar, filtrar y exportar a Excel
1. En el menú lateral haz clic en **Historial clínico**.
2. En la parte superior encontrarás el panel de **Exportación a Excel (.xlsx)**: puedes elegir un rango de fechas (**Fecha de registro Desde / Hasta**) y filtrar por estado (*Todos*, *Disponible*, *En Adopción*, *Cuarentena*, *Adoptado*) y hacer clic en **"Exportar a Excel (.xlsx)"** para descargar el reporte clínico.
3. Más abajo tienes el **buscador por nombre o código** y el selector de filtros rápidos (*Todos los felinos*, *Sanos*, *En Tratamiento*, *Aislamiento*, *Pendientes de Esterilización*, *En Cuarentena*, *Disponibles*).
4. Haz clic en **"Ver Expediente Clínico"** en la tarjeta del felino que deseas atender.

### Dentro del Expediente Clínico
El expediente muestra arriba un resumen rápido (**Castración**, **Resultado VIF**, **Resultado ViLeF** y **Estado Médico**) y dos pestañas:

#### Pestaña 1: Tratamientos y Cirugías
![Figura 7: Expediente Clínico — Pestaña de Tratamientos y Cirugías](./capturas/21_admin_expediente_tratamientos.png)

1. Presiona **"Registrar Procedimiento"**.
2. Selecciona el **Tipo de Procedimiento** (*Castración / Esterilización*, *Prueba Viral VIF/ViLeF*, *Tratamiento Farmacológico* o *Cirugía General*), escribe el **Veterinario Responsable**, el **Diagnóstico Clínico** y la **Descripción del Tratamiento**.
3. Si corresponde, actualiza los resultados de **VIF / ViLeF** (*Negativo*, *Positivo*, *Pendiente*, *No realizado*), marca si quedó esterilizado y define el **Estado Médico Resultante** (*Sano*, *En Tratamiento*, *Aislamiento Crítico*).
4. Presiona **"Guardar Procedimiento"**.

> **Regla automática de bioseguridad:** Si marcas que el felino está **En Tratamiento**, en **Aislamiento Crítico** o activas la casilla de **cuarentena estricta**, el sistema cambiará automáticamente el estado del gato a **CUARENTENA** y lo ocultará del catálogo público de adopciones hasta que reciba el alta como *Sano*.

#### Pestaña 2: Carnet de Vacunación y Desparasitación
![Figura 8: Expediente Clínico — Pestaña de Carnet de Vacunación y Desparasitación](./capturas/22_admin_expediente_inmunizaciones.png)

1. Cambia a la pestaña **Carnet de Vacunación y Desparasitación** y presiona **"Registrar Inmunización"**.
2. Elige **Vacuna** o **Desparasitación**, escribe o selecciona el **Nombre del Biológico** (sugerencias rápidas: *Triple Felina*, *Rabia*, *Leucemia Felina*, *Drontal Gatos*, *Revolution Plus*), la **Fecha de Aplicación** y la **Fecha de Próximo Refuerzo** *(debe ser posterior a la de aplicación)*.
3. Opcionalmente anota el **Lote**, **Veterinario** y **Observaciones**, y haz clic en **"Guardar Inmunización"**.

---

## 8. Alertas Sanitarias Preventivas

Este módulo monitorea automáticamente qué gatitos (tanto en el local como ya adoptados) tienen vacunas, desparasitaciones o castraciones vencidas o próximas a vencer.

![Figura 9: Bandeja de Alertas Sanitarias Preventivas](./capturas/23_admin_alertas_sanitarias.png)

### Cómo usar la bandeja
1. En el menú lateral haz clic en **Alertas sanitarias** (o entra desde la campana superior).
2. En la parte superior verás el **semáforo** con 3 tarjetas interactivas (puedes hacer clic en cualquiera para filtrar):
   - **Total pendientes**
   - **Vencidas (Rojo):** Refuerzos o castraciones cuya fecha objetivo ya pasó.
   - **Próximas 7 días (Amarillo):** Controles que vencen esta semana.
3. Usa el buscador (por nombre del gato, código o adoptante) y los botones de categoría (**Todas**, **Vacunas**, **Desparasitaciones**, **Castración**).
4. Si el gatito ya fue adoptado, la tarjeta te mostrará el nombre, correo y teléfono del adoptante para poder contactarlo.
5. Haz clic en **"Atender en Clínica"** para ir directo al historial clínico; **apenas registres la vacuna, desparasitación o esterilización, la alerta desaparecerá automáticamente de esta bandeja.**

---

## 9. Horarios de Visita y Control de Aforo

Desde aquí defines los días, horarios y la cantidad máxima de personas (aforo) que pueden ingresar por turno a la sala de gatos.

![Figura 10: Módulo de Horarios de visita y aforo](./capturas/24_admin_horarios_aforo.png)

### Crear o editar un turno
1. En el menú lateral entra a **Horarios de visita y aforo**.
2. Arriba verás 3 contadores resumen: **Total franjas**, **Habilitadas** y **Bloqueadas**.
3. Para añadir un horario, haz clic en **"Nueva franja"** (o en **"Añadir turno"** dentro de un día específico).
4. En la ventana emergente, elige el **Día de la semana**, **Hora de inicio**, **Hora de fin** y el **Aforo máximo** (por ejemplo, `8` personas).

![Figura 11: Ventana para crear o editar una franja horaria](./capturas/25_admin_modal_franja.png)

5. **Validación automática:** El sistema no te permitirá guardar un horario que se cruce (solape) con otro turno activo del mismo día, ni una hora de fin igual o menor a la de inicio.

### Bloquear o habilitar rápidamente un turno
- Si un día el local cerrará por limpieza, evento o jornada veterinaria, haz clic en **"Bloquear"** en la tarjeta del turno.
- Puedes indicar un **Motivo del bloqueo** (ej. *"Jornada veterinaria"*), el cual verán los clientes en el calendario público para saber por qué no está disponible ese horario. Cuando vuelva a operar, haz clic en **"Habilitar"**.

---

## 10. Postulaciones de Adopción y Visitas Domiciliarias

Aquí gestionas todo el proceso desde que un cliente envía su solicitud hasta que se aprueba su hogar.

```mermaid
flowchart LR
    P["1. Solicitud recibida<br/>(Pendiente de revisión)"] --> R["2. Revisar cuestionario<br/>y 3 documentos cifrados"]
    R --> V["3. Programar visita<br/>domiciliaria"]
    V --> D{"4. Emitir dictamen<br/>en domicilio"}
    D -- "APROBADA" --> C["5. Confirmar adopción<br/>y generar Contrato PDF"]
    D -- "PENDIENTE ADECUACIONES" --> S["Postulante sube fotos<br/>de mejoras en plazo"] --> D
    D -- "RECHAZADA" --> L["Felino vuelve al<br/>catálogo disponible"]
```

### Bandeja de solicitudes y Agenda de visitas
![Figura 12: Bandeja de postulaciones de adopción](./capturas/26_admin_bandeja_postulaciones.png)

1. En el menú lateral haz clic en **Postulaciones de adopción**.
2. Verás dos pestañas: **Solicitudes de adopción** (con filtros por nombre/código del felino y fecha de envío) y **Agenda de visitas domiciliarias** (para ver todas las visitas programadas ordenadas por fecha).
3. Haz clic en **"Ver expediente"** en cualquier fila para abrir el detalle completo.

### Revisar el expediente y los documentos confidenciales
![Figura 13: Expediente completo de una postulación de adopción](./capturas/27_admin_expediente_postulacion.png)

Dentro del expediente (en **Modo lectura** para garantizar que nadie altere las respuestas originales del postulante) verás 5 secciones:
1. **Información del postulante:** Correo, teléfono, presupuesto mensual declarado y dirección.
2. **Cuestionario de vivienda y tenencia responsable:** Respuestas sobre mallas de protección, permiso del propietario, compromiso, otros animales y horas que el gato estaría solo.
3. **Documentación adjunta (Visor Seguro):** Los 3 documentos obligatorios (*Cédula de identidad*, *Factura de servicio básico* y *Croquis del domicilio*). Haz clic en **"Visualizar documento"** para abrirlos en el visor protegido dentro de la misma pantalla (los archivos están cifrados y no tienen enlaces públicos).
4. **Evaluación domiciliaria y habilitación de contrato:**
   - Si la documentación está completa (`3/3`), presiona **"Programar visita"** en la barra superior, elige fecha, hora de inicio/fin, confirma la dirección y guarda.
   - Una vez realizada la inspección en la casa del postulante, haz clic en **"Emitir dictamen"** (o **"Actualizar dictamen"**).

![Figura 14: Modal para emitir dictamen de visita domiciliaria con lista de chequeo](./capturas/28_admin_modal_dictamen.png)

5. **Opciones al emitir el dictamen:**
   - Marca la lista de chequeo (**Mallas instaladas**, **Balcones seguros**, **Espacio adecuado**).
   - Elige el resultado:
     - **Aprobada:** Habilita de inmediato la formalización de adopción y el contrato PDF.
     - **Pendiente de adecuaciones:** Define un plazo en días (por defecto 7 días) y explica qué mejoras debe hacer. El postulante podrá subir enlaces de fotos desde *Mi Perfil* y tú las verás en el expediente para volver a dictaminar.
     - **Rechazada:** Rechaza la solicitud y devuelve automáticamente al felino al catálogo público.
   - Escribe las **Observaciones de la evaluación** (obligatorio) y guarda.
6. **Cancelar solicitud (Dar de baja):** Si en cualquier momento previo a la formalización el postulante desiste o incumple requisitos, puedes usar **"Cancelar solicitud"**, indicar el motivo obligatorio y el sistema registrará quién y cuándo canceló, liberando al gatito al catálogo.

---

## 11. Adopciones Formales, Contratos PDF, Carnet Médico y Seguimiento

Una vez que una postulación tiene dictamen **APROBADA**, en la **Sección 5 del expediente** aparecerá el botón verde **"Confirmar Adopción Definitiva"**.
- Al presionarlo (puedes añadir *Observaciones de entrega*, ej. *"Entregado con transportadora"*), el sistema vincula al adoptante como **Propietario Legal Vigente**, cambia el estado del felino a **ADOPTADO** y habilita la emisión del contrato.

### Directorio de Adoptantes y Contratos
En el menú lateral entra a **Adopciones y contratos** para gestionar todas las adopciones formalizadas:

![Figura 15: Directorio de Adoptantes y Contratos con exportación Excel y acciones](./capturas/29_admin_directorio_adoptantes.png)

Desde aquí puedes:
1. **Filtrar y buscar:** Busca por nombre del adoptante, correo, nombre del felino o código; filtra por estado del contrato (**Todos**, **Firma pendiente**, **Firmados**).
2. **Exportar a Excel (.xlsx):** Descarga el reporte de adopciones por rango de fechas y estado.
3. **Generar / Descargar Contrato PDF:** Descarga el contrato legal autocompletado con todos los datos del adoptante, del gatito y las cláusulas de tenencia responsable para imprimirlo y firmarlo en el local.
4. **Subir contrato firmado:** Una vez firmado, adjunta el archivo escaneado (PDF o imagen PNG/JPG/WEBP) o pega su enlace y presiona **"Subir firmado"**. La tarjeta cambiará de *Firma pendiente* a **Contrato firmado**.
5. **Ver Carnet Sanitario PDF:** Abre la vista previa oficial del carnet médico del gatito (castración, VIF/ViLeF, vacunas y desparasitaciones) y permite descargarlo en PDF.
6. **Seguimiento Post-Adopción:** Abre la bitácora donde el adoptante sube reportes y fotos de cómo se adapta el gatito. Como administrador puedes revisar cada reporte y **calificarlo** (*Excelente*, *Bueno*, *Requiere atención* o *Crítico*).

---

## 12. Importación Masiva desde Excel (.xlsx)

Si necesitas cargar muchos gatitos de golpe (por ejemplo, un registro histórico que llevaban en hojas de cálculo), usa **Importación masiva** en el menú lateral.

![Figura 16: Pantalla de Importación Masiva de Felinos desde Excel](./capturas/30_admin_importacion_masiva.png)

### Paso a paso
1. Haz clic en **"Descargar Plantilla Oficial (.xlsx)"** para obtener el archivo con las columnas exactas.
2. Llena tu archivo en Excel respetando los encabezados. Las columnas **obligatorias** son:
   - `codigo_felino` (único, no repetido)
   - `nombre`
   - `peso` (número mayor a `0`)
   - `edad_meses` (entero mayor a `0`)
   *(Opcionales: `sexo`, `talla`, `temperamento`, `color_pelaje`, `estado`, `foto_url`, `historia`).*
3. Arrastra el archivo `.xlsx` (máximo 10 MB) al recuadro de carga o haz clic para seleccionarlo.
4. Presiona **"Validar y Procesar Lote"**.
   - **Carga segura (todo o nada):** Si una fila tiene un error (por ejemplo, un código repetido o un peso inválido), el sistema **no guarda datos a medias**; en cambio, te mostrará una tabla exacta indicando el número de fila, columna y motivo para que lo corrijas y vuelvas a subir el archivo.

---

# PARTE II — GUÍA PARA VISITANTES Y ADOPTANTES (PORTAL PÚBLICO)

Esta sección explica todo lo que ven y pueden hacer los clientes, visitantes y personas interesadas en adoptar.

---

## 13. Explorar la Web y el Catálogo de Gatitos

Al entrar a la web pública verás en la barra superior tres accesos principales: **Inicio**, **Adopta** y **Visita**, además del botón **Iniciar sesión** (o tu nombre si ya ingresaste).

![Figura 17: Página de Inicio pública de Proyecto Teo & Teo Cat Café](./capturas/01_inicio_publico.png)

1. Haz clic en **Adopta** (o en **"Ver gatitos disponibles"**) para abrir el **Catálogo de Felinos**.
2. Usa el buscador superior para filtrar por **nombre, código, temperamento o color de pelaje** (ej. *"Cariñoso"*, *"Naranja"*).
3. En cada tarjeta verás su foto, código, estado (*Disponible* o *En adopción*), edad, peso, talla, temperamento y su historia.
4. Cuando encuentres al gatito que quieres adoptar, presiona **"Quiero Adoptar"**. *(Si aún no has iniciado sesión, el sistema te pedirá entrar o crear una cuenta antes de llenar el formulario).*

![Figura 18: Catálogo público de felinos disponibles para adopción](./capturas/02_catalogo_felinos.png)

---

## 14. Crear Cuenta e Iniciar Sesión

### Crear una cuenta nueva
1. En la pantalla de acceso haz clic en **"Regístrate aquí"** (o entra a `/register`).
2. Completa tu **Nombre completo**, **Correo electrónico**, una **Contraseña** (mínimo 6 caracteres) y **Confirma tu contraseña**.
3. Haz clic en **"Crear cuenta"** e ingresarás automáticamente.

![Figura 19: Formulario de creación de cuenta](./capturas/03_registro_cuenta.png)

### Iniciar sesión
1. Haz clic en **"Iniciar sesión"** en la barra superior.
2. Ingresa tu correo y contraseña (puedes usar el ícono del ojo para verificar lo que escribiste) y presiona **"Iniciar sesión"**.

![Figura 20: Pantalla de inicio de sesión](./capturas/04_iniciar_sesion.png)

---

## 15. Cómo Reservar una Visita a la Sala de Gatos

Para compartir un café y conocer a los gatitos en persona:

1. Haz clic en **Visita** en el menú superior.
2. En el **calendario de la izquierda**, selecciona el día que deseas ir *(los días pasados aparecen deshabilitados)*.
3. A la derecha aparecerán los turnos de ese día con su estado:
   - **Disponible** (muestra cuántos cupos quedan de su aforo máximo).
   - **Agotado** (sin cupos disponibles).
   - **Bloqueado** (turno cerrado temporalmente, mostrando el motivo).

![Figura 21: Calendario y selección de turnos para reservar visita](./capturas/05_reservar_visita_calendario.png)

4. Haz clic en un turno **Disponible**, elige la **Cantidad de personas** que asistirán (hasta el máximo de cupos libres en ese turno) y presiona **"Continuar con la reserva"**. *(Si no has iniciado sesión, verás un botón rápido para hacerlo ahí mismo).*
5. Revisa el **Resumen de tu reserva** (fecha, horario y cantidad de visitantes) y presiona **"Confirmar reserva"**.

![Figura 22: Resumen previo a confirmar la reserva de visita](./capturas/06_reservar_visita_resumen.png)

---

## 16. Cómo Postular para Adoptar (Asistente de 4 Pasos)

Antes de empezar, ten a la mano en formato **PDF, JPG o PNG** (máximo **5 MB** cada archivo):
1. Foto o escaneo legible de tu **Cédula de identidad** (ambos lados).
2. **Factura reciente de servicio básico** (luz, agua o gas) donde figure tu dirección.
3. **Croquis o mapa** de ubicación de tu domicilio.

### Paso 1: Datos del postulante
Ingresa tu **Presupuesto mensual destinado (Bs.)** para alimentación, arena y controles veterinarios, tu **Teléfono de contacto** y la **Dirección completa de tu domicilio**. Presiona **"Siguiente"**.

![Figura 23: Postulación a adopción — Paso 1 (Datos del postulante)](./capturas/07_postulacion_paso1_datos.png)

### Paso 2: Vivienda y tenencia responsable
Responde **Sí** o **No** a las tres preguntas obligatorias de seguridad:
- ¿La vivienda cuenta con mallas de protección en ventanas y balcones?
- ¿Cuenta con permiso del propietario (o reglamento del edificio) para tener mascotas?
- ¿Se compromete a una tenencia responsable (esterilización, vacunas y no abandono)?

Opcionalmente indica si tienes otros animales en casa y cuántas horas al día estaría solo el gatito. Presiona **"Siguiente"**.

![Figura 24: Postulación a adopción — Paso 2 (Vivienda y tenencia responsable)](./capturas/08_postulacion_paso2_vivienda.png)

### Paso 3: Carga de documentos de respaldo
Arrastra o haz clic en cada recuadro para subir tu **Cédula de identidad**, **Comprobante de servicios básicos** y **Croquis del domicilio** (verás el badge verde **Cargado** cuando cada archivo sea aceptado). Presiona **"Siguiente"**.

![Figura 25: Postulación a adopción — Paso 3 (Carga de documentos de respaldo)](./capturas/09_postulacion_paso3_documentos.png)

### Paso 4: Revisión y confirmación
Verifica que todos tus datos, respuestas y los 3 archivos adjuntos sean correctos. Presiona **"Confirmar y enviar postulación"**.  
> **Importante:** Una vez enviada, la solicitud queda cerrada y no admite cambios posteriores para proteger la transparencia del proceso.

![Figura 26: Postulación a adopción — Paso 4 (Revisión y confirmación)](./capturas/10_postulacion_paso4_revision.png)

---

## 17. Uso de "Mi Perfil" (Reservas, Postulaciones, Carnet y Seguimiento)

Al iniciar sesión, haz clic en tu nombre en la esquina superior derecha para entrar a **Mi perfil**, organizado en **3 pestañas**:

### 1. Pestaña "Mis reservas"
Muestra todas tus visitas agendadas con fecha, horario, número de personas y estado (*Confirmada*, *Completada*, *Cancelada*, *No asistió*).

![Figura 27: Mi Perfil — Pestaña Mis reservas](./capturas/11_mi_perfil_reservas.png)

### 2. Pestaña "Mis postulaciones"
Muestra el estado actual de cada solicitud de adopción enviada:
- Si la administración marcó tu solicitud como **Pendiente de adecuaciones**, dentro de la tarjeta verás las observaciones, la **fecha límite** y un recuadro para **agregar enlaces (URLs) de fotografías** demostrando las mejoras realizadas antes de que venza el plazo.
- Si fue **Rechazada** o **Cancelada**, verás el motivo registrado.
- Mientras la solicitud esté en *Pendiente de revisión* o *Aprobada* (antes de formalizarse), puedes presionar **"Cancelar solicitud"** indicando el motivo; el gatito volverá a quedar disponible para otras familias.

![Figura 28: Mi Perfil — Pestaña Mis postulaciones](./capturas/12_mi_perfil_postulaciones.png)

### 3. Pestaña "Mis adopciones" (Carnet Médico y Bitácora)
Cuando tu adopción sea formalizada, aparecerán aquí los gatitos que adoptaste con dos herramientas exclusivas:

![Figura 29: Mi Perfil — Pestaña Mis adopciones con acceso a Carnet y Bitácora](./capturas/12b_mi_perfil_adopciones.png)

- **Carnet Médico:** Muestra el documento sanitario oficial de tu gato (estado de castración, descarte VIF/ViLeF, vacunas aplicadas, desparasitaciones y recomendaciones) y el botón **"Descargar Carnet PDF"** para guardarlo o llevarlo al veterinario.

![Figura 30: Vista previa y descarga del Carnet Médico Oficial en PDF](./capturas/13_mi_perfil_carnet_medico.png)

- **Bitácora de Seguimiento:** Permite enviar reportes periódicos de cómo se adapta tu gatito (observaciones, peso actual en kg, estado de adaptación y fotografía opcional) para que el equipo de Teo Cat Café realice el seguimiento y los califique.

![Figura 31: Bitácora de Seguimiento Post-Adopción](./capturas/14_mi_perfil_bitacora_seguimiento.png)

---

# PARTE III — REFERENCIA, SEGURIDAD Y SOPORTE

## 18. Seguridad y Buenas Prácticas en el Local

- **No compartas la cuenta de administrador:** Cada persona responsable debe cerrar sesión (**"Cerrar sesión"** al final del menú lateral) si deja libre la computadora de recepción.
- **Confidencialidad de documentos:** Las cédulas de identidad, facturas y croquis de los postulantes están cifrados y solo pueden verse dentro del **Visor Seguro** del expediente. Evita tomar capturas o reenviar documentos personales por medios no autorizados.
- **Respaldo de contratos:** Siempre imprime dos copias del Contrato Legal PDF al entregar al gatito, hazlas firmar por el adoptante y sube inmediatamente la foto o escaneo al sistema para que quede marcado como **Contrato firmado**.

---

## 19. Preguntas Frecuentes (FAQ)

1. **¿Por qué registré un gato y no aparece en el catálogo público?**  
   Porque por defecto todo gato nuevo se crea en estado **Cuarentena** (o pasó a Cuarentena por un tratamiento/aislamiento clínico). Solo los gatos en estado **Disponible** o **En Adopción** aparecen en el catálogo público.

2. **¿Cómo saco a un gato de Cuarentena cuando ya está sano?**  
   Entra a **Historial clínico** → **Ver Expediente Clínico** → **Registrar Procedimiento**, registra su control/alta médica seleccionando **Estado Médico Resultante: Sano** (sin marcar aislamiento) y asegúrate de que su estado pase a **Disponible**.

3. **¿Por qué no puedo descargar o confirmar el contrato definitivo de una postulación?**  
   El sistema bloquea la formalización hasta que la postulación tenga una **visita domiciliaria programada** cuyo dictamen haya sido marcado como **APROBADA**.

4. **¿Qué pasa si un postulante cancela su solicitud o se le rechaza la visita?**  
   La solicitud se cierra con el motivo registrado y el gatito vuelve automáticamente al catálogo como disponible para que otra familia pueda postular.

5. **Un cliente dice que no puede elegir un día u horario en "Visita", ¿por qué?**  
   Puede ser que: (a) sea una fecha pasada, (b) ese día no tenga franjas creadas en **Horarios de visita y aforo**, (c) la franja esté marcada como **Bloqueada**, o (d) ya se hayan agotado todos los cupos del aforo.

6. **¿Puede un cliente reservar dos veces el mismo turno en la misma fecha?**  
   No. El sistema permite una reserva por usuario en la misma franja y fecha.

7. **¿Qué tamaño y formato deben tener los documentos de postulación?**  
   PDF, JPG o PNG, de máximo **5 MB** cada archivo.

8. **¿Por qué la Importación Masiva en Excel rechazó todo mi archivo por un solo error?**  
   Por seguridad ("todo o nada"), si una fila tiene datos faltantes o un código duplicado, el sistema evita cargar información incompleta. Corrige únicamente las filas indicadas en la tabla de errores y vuelve a subir el archivo.

9. **¿Cómo desaparece una alerta médica de la bandeja de Alertas Sanitarias?**  
   Se resuelve automáticamente al registrar la vacuna de refuerzo, desparasitación o procedimiento de esterilización en el **Historial Clínico** de ese felino.

10. **¿Dónde descarga el adoptante el Carnet Médico de su gato?**  
    Iniciando sesión en su cuenta → **Mi perfil** → pestaña **Mis adopciones** → botón de **Carnet Médico** → **"Descargar Carnet PDF"**.

---

## 20. Solución de Problemas Comunes

| Situación o mensaje en pantalla | Causa probable | Qué hacer |
| :--- | :--- | :--- |
| **"Credenciales inválidas"** al iniciar sesión | Correo mal escrito o contraseña incorrecta (mayúsculas/minúsculas). | Verifica el correo y usa el ícono del ojo para revisar la contraseña. |
| **La página pide iniciar sesión de nuevo** | Pasaron más de 4 horas desde el último ingreso o se cerró la sesión. | Inicia sesión nuevamente; tus datos guardados siguen intactos. |
| **"El horario se solapa con otra franja activa"** | Intentas crear o habilitar un turno que se cruza con otro del mismo día. | Ajusta la hora de inicio/fin o bloquea el turno anterior primero. |
| **"Formato no válido" o "Excede 5 MB"** al subir docs | El archivo es Word, HEIC o pesa demasiado. | Conviértelo a PDF, JPG o PNG y comprímelo a menos de 5 MB. |
| **No aparece el botón "Confirmar Adopción Definitiva"** | Falta el dictamen domiciliario **APROBADA** o la documentación no está 3/3. | Revisa la Sección 4 del expediente y emite el dictamen *Aprobada*. |
| **Error de conexión con el servidor** | Pérdida momentánea de internet o servidor local apagado. | Verifica tu conexión a internet o consulta con el encargado técnico del local. |

---

## 21. Glosario en Lenguaje Simple

- **Aforo máximo:** Cantidad límite de visitantes permitidos al mismo tiempo dentro de la sala de gatos en un turno.
- **Bitácora de seguimiento:** Registro periódico con fotos y comentarios que envía el adoptante después de llevarse al gato a casa.
- **Carnet Médico / Sanitario:** Documento oficial en PDF con las vacunas, desparasitaciones, esterilización y pruebas virales de un gatito.
- **Cifrado (AES-256):** Protección digital que vuelve ilegibles los documentos personales si alguien intenta abrirlos fuera del sistema autorizado.
- **Cuarentena:** Periodo preventivo en que un gatito recién llegado o en tratamiento permanece separado y oculto del catálogo público.
- **Dictamen domiciliario:** Decisión final (*Aprobada*, *Pendiente de adecuaciones* o *Rechazada*) tras visitar la casa del postulante.
- **Franja horaria:** Bloque de tiempo definido para un día de la semana (ej. Lunes de 09:00 a 11:00).
- **KPI (Indicador Clave de Gestión):** Número o gráfico resumen que ayuda a medir cómo va el local (ej. porcentaje de adopciones o de ocupación).
- **Subsanación:** Corrección o mejora que realiza un postulante en su hogar (ej. instalar mallas) dentro del plazo dado.
- **VIF / ViLeF:** Pruebas veterinarias para detectar Inmunodeficiencia Felina y Leucemia Felina antes de integrar a un gatito con los demás.
- **Vínculo legal vigente:** Relación oficial registrada entre un adoptante y su gatito tras confirmar la adopción definitiva.

---

## 22. Contacto y Soporte del Local

- **Nombre del establecimiento:** Teo Cat Café — Proyecto Teo
- **Dirección del local:** *(Completar con la dirección física del café)*
- **Teléfono / WhatsApp de atención:** *(Completar con el número oficial del local)*
- **Horario de atención al público:** *(Completar con días y horas de apertura)*
- **Soporte técnico del sistema:** *(Completar con el correo o contacto del responsable técnico)*
