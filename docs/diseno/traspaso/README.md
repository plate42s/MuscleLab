# Traspaso del diseño «I · Estación» a MuscleLab

Guía para implementar el rediseño con Cursor. El código de la app **todavía no se ha tocado**.

## 0. Respuestas rápidas

| Pregunta | Respuesta |
|---|---|
| Maqueta | PNG en [`pantallas/`](pantallas) y HTML con medidas exactas en [`referencia-html/`](referencia-html). No hay Figma ni PDF. |
| Pantallas diseñadas | Shell (barra inferior y barra superior de escritorio), Hoy, Sesión activa, Progreso, Hoy en escritorio e identidad. |
| Sin diseñar | Entrenar (inicio), selector de ejercicios, Detalle de sesión, Comida, Coach, Perfil, Usuarios, Login, Setup. Se derivan con las reglas de la sección 6. |
| Tokens | Sección 2. |
| Primer paso | Solo el look global: colores, tipografías, iconos y shell. Después, pantalla por pantalla. |

`pantallas/identidad.png` muestra logo, color, tipografía e iconos. Los datos de las maquetas son de ejemplo.

## 1. Stack actual

React 18 + TypeScript + Vite + Tailwind 3.4, React Router 6, Supabase, Netlify, iconos `lucide-react`.

| Qué | Dónde |
|---|---|
| Variables CSS y clases (`.card`, `.btn-primary`, `.input-field`…) | `src/index.css` |
| Colores y fuentes de Tailwind (duplican las variables) | `tailwind.config.js` |
| Fuentes de Google, `theme-color`, `color-scheme`, favicon | `index.html` |
| Shell | `src/components/Layout.tsx` |
| Rutas | `src/App.tsx` |
| Estado de la sesión | `src/pages/Train.tsx` |
| Vistas de entrenar | `src/components/train/` |
| Cálculos | `src/lib/progressStats.ts`, `foodStats.ts`, `routines.ts` |

## 2. Tokens

### Color (el tema pasa de oscuro a claro)

| Variable | Hoy | Nuevo | Uso |
|---|---|---|---|
| `--ml-bg` | `#111315` | `#F4F4EF` | Fondo |
| `--ml-surface` | `#191c20` | `#FFFFFF` | Tarjetas |
| `--ml-elevated` | `#22272d` | `#F4F4EF` | Campos y filas dentro de tarjetas |
| `--ml-border` | `#30363d` | `#DCDCD3` | Líneas |
| `--ml-text` | `#f3f4f0` | `#121211` | Texto y botón principal |
| `--ml-text-muted` | `#a3abb4` | `#54544E` | Texto secundario |
| `--ml-primary` | `#f07835` | `#F6D34B` | Acento: **solo como fondo** |
| `--ml-primary-hover` | `#e56828` | `#EBC52F` | Hover del acento |
| `--ml-deep-accent` (nueva) | — | `#B98D00` | Dial, punto destacado, trazo de palitos |
| `--ml-highlight` (nueva) | — | `#FFF1B8` | Fila activa |
| `--ml-success` | `#35b879` | `#1E7A4C` | Ajustado para fondo claro |
| `--ml-danger` | `#e05b5b` | `#B3261E` | Ajustado para fondo claro |

Reglas:
- El amarillo nunca es color de texto sobre blanco: no se lee. Donde hoy hay `color: var(--ml-primary)` (enlaces, marcas, nav activo), usar `--ml-text`.
- `#B98D00` es para gráficos, no para texto pequeño.
- Botón principal: fondo `#121211`, texto blanco (hoy es naranja con texto `#111315`).
- Cuidado: `--ml-deep` ya existe como alias del texto; no reutilizar ese nombre.

Colores escritos a mano que no cambian solos al cambiar variables: `src/index.css`, `ExercisePicker.tsx`, `RestTimer.tsx`, `WeekRoutineSchedule.tsx`, `train/SetRow.tsx`, `pages/Progress.tsx`, `tailwind.config.js`, `index.html`. Buscar `#111315`, `rgba(240` y `rgba(53`.

En `index.html`: `theme-color` → `#F4F4EF` y `color-scheme` → `light`.

### Tipografía

- Títulos y cifras grandes: **Clash Grotesk 500**, `letter-spacing: -0.01em`.
- Texto y datos: **General Sans 400 y 600**.
- Números con `font-variant-numeric: tabular-nums`.
- Los `.woff2` están en [`fonts/`](fonts). Copiarlos a `public/fonts/`, declarar `@font-face` en `index.css` y quitar el `<link>` de Google Fonts. Origen: [Fontshare](https://www.fontshare.com/); revisa su licencia.
- Solo existen esos tres pesos: cambiar los `font-bold`/`font-medium` por 600 o 400.

```css
@font-face { font-family: 'Clash Grotesk'; font-weight: 500; font-display: swap; src: url('/fonts/clash-grotesk-500.woff2') format('woff2'); }
@font-face { font-family: 'General Sans'; font-weight: 400; font-display: swap; src: url('/fonts/general-sans-400.woff2') format('woff2'); }
@font-face { font-family: 'General Sans'; font-weight: 600; font-display: swap; src: url('/fonts/general-sans-600.woff2') format('woff2'); }
```

Tamaños: título de página 34 · ejercicio activo 32 · título de bloque 24 · título de tarjeta 15–18 · cuerpo 14 · secundario 12–13 · etiqueta de nav 11. Los campos de texto a 16 px para que iOS no haga zoom.

### Forma y espacio

| Elemento | Radio | Medida |
|---|---|---|
| Bloque amarillo | 30 px | padding 16/18 |
| Tarjeta | 24 px | padding 16 |
| Ítem de barra inferior, día en escritorio | 20 px | — |
| Fila dentro de tarjeta | 12–14 px | alto 42 |
| Botones | 99 px | 44 / 48 / 56 (principal) / 60 (anotar serie) |

Margen de página 16 px, separación entre bloques 12 px. **Sin sombras**: las tarjetas blancas se separan por el color de fondo. Quitar mayúsculas con `tracking` amplio y la clase `card-accent`.

## 3. Recursos

| Archivo | Uso |
|---|---|
| [`logo-estacion.svg`](logo-estacion.svg) | Logo y favicon (sustituye `public/vite.svg`) |
| [`grafica-estacion.svg`](grafica-estacion.svg) | Ilustración del bloque amarillo en Hoy |
| [`iconos/`](iconos) | 8 iconos propios, rejilla 24 px. Usar `stroke-width` 1.8 y `currentColor` |

Crear `src/components/icons.tsx` con esos SVG como componentes y usarlos en lugar de `lucide-react` en `Layout.tsx`.

## 4. Shell (`Layout.tsx`)

**Móvil (< 768 px)**
- Cabecera sin caja: logo + «MuscleLab» a la izquierda, fecha corta a la derecha.
- Barra inferior flotante blanca, borde 1 px, radio 26. Mismos 4 ítems que hoy: Hoy, Entrenar, Progreso, Perfil. Activo: fondo amarillo.
- Comida, Coach y Usuarios siguen dentro de Perfil.
- En Sesión activa la maqueta no muestra la barra: ocultarla mientras `active` sea `true` (hace falta comunicarlo desde `Train` al `Layout`, por contexto).

**Escritorio (≥ 768 px)**
- Desaparece la barra lateral. Barra superior: logo, navegación en una píldora blanca (Hoy, Entrenar, Progreso, Comida, Coach, Perfil y Usuarios si es admin) y fecha.
- Entre 768 y 1024 px con 7 ítems puede no caber: mostrar solo iconos, con `aria-label`.
- Ancho máximo 1280 px, padding 20/26.

## 5. Pantallas diseñadas

La columna «Datos» dice qué existe ya y qué hay que programar.

### 5.1 Hoy (`pages/Today.tsx`) — `pantallas/hoy.png`

| Bloque | Datos |
|---|---|
| Racha | Existe: `computeStreak` |
| «30 series de calistenia / 9 de gym» | Nuevo: traer `workout_sets` de los últimos 7 días con `exercises.modality`. Las series `core` y `cardio` no entran en ninguna de las dos: mostrar una tercera cifra si no son cero |
| Plan de la semana | Nuevo en esta pantalla: `listRoutineSchedule` + `listRoutines` + `workouts` de la semana (lunes a domingo) |
| Palitos de cada día | Series planificadas = suma de `sets.length` de `workout_routine_items` |
| «1 de 3 sesiones» | Días con rutina asignada y con al menos un entreno |
| Botón «Empezar Tirón A» | `Train` no admite arrancar desde fuera: navegar con `navigate('/entrenar', { state: { routineId } })` y leerlo allí |

`workouts` no guarda `routine_id`: un día cuenta como hecho si hubo **cualquier** entreno en esa fecha.

Sin rutinas asignadas: sustituir el plan por un texto con enlace a Entrenar y el botón «Empezar sesión vacía».

El saludo, la grasa corporal y el acceso a Comida de la pantalla actual no aparecen en la maqueta. La grasa ya se ve en Progreso y Perfil.

### 5.2 Sesión activa (`components/train/`) — `pantallas/sesion.png`

Es el cambio más grande: de una lista con todos los ejercicios a **un ejercicio a la vez**. La lógica de `Train.tsx` (`updateSet`, `completeSet`, `addSet`…) se mantiene; se añade un índice de ejercicio actual.

| Elemento | Comportamiento |
|---|---|
| Salir / Terminar | `onCancel` (**añadir confirmación**, hoy no la tiene) y `onFinish` |
| «Ejercicio 1 de 4» | Deslizar o flechas para cambiar de ejercicio |
| «La vez pasada: 9, 8, 8» | Nuevo: consulta de las series del último entreno con ese ejercicio. Si no hay, ocultar |
| − número + | Edita `reps` de la serie activa. Tocar el número abre el teclado |
| Dial | Progreso del descanso (`restEndsAt`, `restSec`). Sin descanso, apagado |
| Filas | Completadas en tinta, pendientes en gris, activa con `--ml-highlight` |
| Anotar serie N | `completeSet`, que ya arranca el descanso |
| +30 s | Nuevo: sumar 30 s a `restEndsAt` y a `restSec` sin guardar la preferencia |
| Saltar | `onSkipRest` |
| + Ejercicio | Abre `ExercisePicker` |

La maqueta solo dibuja un ejercicio de repeticiones. Falta resolver:
- `reps_weight`: un segundo control − kg + encima del botón de anotar (pasos de 2,5).
- `time`: el número central son segundos; las filas muestran «45 s» en vez de palitos.
- Más de 20 repeticiones: mostrar solo el número, sin palitos.
- RPE: al anotar, una fila opcional de fichas 6–10 para la serie recién hecha.

**No perder funciones.** Estas existen hoy y no salen en la maqueta; van en un menú «⋯»: nombre y notas de la sesión, guardar rutina, mostrar u ocultar reloj, presets de descanso 60/90/120, añadir serie, duplicar última, eliminar serie, quitar ejercicio. También hay que conservar los mensajes de error y de «Rutina guardada».

Con la sesión vacía: nombre del ejercicio sustituido por un botón grande «+ Añadir ejercicio».

### 5.3 Progreso (`pages/Progress.tsx`) — `pantallas/progreso.png`

| Bloque | Datos |
|---|---|
| Línea «Series por semana» | Existe: `computeWeeklyVolume(…, 8)`. Cambiar `SimpleBars` por un SVG de línea. Promedio: nuevo |
| «Plan 8 de 12» con puntos | Nuevo: 4 semanas contra `routine_schedule`. Solo se guarda el calendario actual, así que las semanas pasadas se comparan con él: indicarlo en pantalla |
| Récord | `computePersonalRecords` existe, pero ordena mezclando kg, reps y segundos. Elegir el récord **más reciente** y calcular el anterior («antes 8») |
| Series por grupo, 7 días | Nuevo: agrupar por `exercises.muscle_group`. Grupos del seed: `pecho`, `espalda`, `hombros`, `brazos`, `piernas`, `core`, `full_body`, `cardio` |

Debajo, con el mismo estilo de tarjeta, **conservar**: historial, lista de récords, medidas corporales y las gráficas de peso y grasa.

Esto cubre la prioridad 1 de `docs/README-PRODUCTO.md` (cumplir el plan semanal).

### 5.4 Escritorio de Hoy — `pantallas/escritorio.png`

Desde 1024 px: fila de 7 días y debajo tres columnas (`420px 1fr 300px`): bloque amarillo, gráfica semanal y series por grupo con botón de empezar. La gráfica debe escalar al ancho de su columna.

## 6. Pantallas sin maqueta

Mismas piezas: fondo papel, tarjetas blancas de radio 24, título en Clash, botón principal negro en píldora.

| Pantalla | Regla |
|---|---|
| Entrenar (inicio) | Tarjeta amarilla con la rutina de hoy y botón negro. Calendario semanal como las filas del plan (hoy en negro). Rutinas en tarjetas blancas |
| Selector de ejercicios | Hoja inferior blanca. Filtros en píldoras, activo amarillo |
| Detalle de sesión | Una tarjeta por ejercicio con filas como las de Sesión activa |
| Comida | Calorías restantes en bloque amarillo, barras de macros en tinta, formulario y lista en tarjetas. Los macros no tienen objetivo: no inventar metas |
| Coach | Mismo contenido «Próximamente», sin simular respuestas |
| Perfil y Usuarios | Formularios en tarjetas. Campos con fondo papel, radio 14, alto 48 |
| Login y Setup | Logo grande, una tarjeta, botón negro. Sin shell |

## 7. Orden de trabajo

1. **Look global:** fuentes, variables, `tailwind.config.js`, clases de `index.css`, colores escritos a mano, `index.html`. Revisar todas las pantallas.
2. **Shell:** iconos, logo, barra inferior y barra superior.
3. **Hoy.**
4. **Progreso.**
5. **Sesión activa.** La más delicada; probar entrenar → guardar → ver en Progreso.
6. **Resto de pantallas** (sección 6).

Una rama o commit por paso y `npm run build` al final de cada uno.

Aparte del diseño queda la prioridad 2 del producto: la sesión en curso vive solo en memoria y **se pierde al recargar**. Conviene resolverlo antes o junto al paso 5.

## 8. Lista de comprobación

- [ ] 375 px sin scroll horizontal
- [ ] Botones de 44 px como mínimo
- [ ] Ningún texto amarillo sobre blanco
- [ ] Foco visible con teclado
- [ ] Gráficas, palitos y puntos con `aria-label`
- [ ] Palitos acompañados siempre por el número
- [ ] La barra inferior respeta `env(safe-area-inset-bottom)`
- [ ] Estados de carga, vacío y error en cada pantalla
- [ ] Ninguna función actual desaparece

## 9. Prompt para Cursor

Empieza con este y repite cambiando el número de paso:

```text
Lee docs/diseno/traspaso/README.md, abre las imágenes de docs/diseno/traspaso/pantallas/
y usa referencia-html/ para las medidas exactas (es referencia visual: no copies su HTML
con estilos en línea; usa React y Tailwind como el resto del proyecto).
Implementa SOLO el paso 1 de la sección 7. No cambies la lógica ni las consultas a Supabase.
Antes de editar, dime qué archivos vas a tocar. Al terminar ejecuta npm run build.
```

En los pasos 3 a 5 cambia «No cambies la lógica ni las consultas» por «Añade solo los datos que pide la sección 5».
