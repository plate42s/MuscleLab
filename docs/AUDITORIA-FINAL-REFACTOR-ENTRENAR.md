# MuscleLab — Auditoría final de refactorización (Entrenar)

**Fecha:** 2026-11-23  
**Alcance:** refactor controlado del módulo Entrenar + CORS admin (fase previa independiente).  
**Modo:** solo lectura / informe. Sin commits ni push en esta fase.

---

## A. Estado general

**Veredicto: APROBADO con deuda residual no bloqueante.**

La refactorización cumplió el objetivo estructural: separar presentación (Home / Session / ExerciseBlock / SetRow) de persistencia (`saveWorkout`) y dejar `Train.tsx` como orquestador de estado y efectos.

| Criterio | Estado |
|----------|--------|
| Arquitectura objetivo presente | Cumple |
| Una sola fuente de verdad de estado de sesión | Cumple |
| Persistencia fuera de componentes visuales | Cumple |
| Reglas de negocio de guardado conservadas | Cumple (con mejora menor de mensajes en rollback) |
| Schema / RLS / rutas / auth intactos en el refactor | Cumple |
| `trainClock.ts` | No existe (justificado: helpers mínimos viven en `Train` / `TrainSession`) |
| Build TypeScript + Vite | Pasa |
| Lint del repo | Falla por 2 errores **fuera** de Entrenar |
| Suite de tests automatizados del módulo | No existe |
| Pruebas E2E / manuales de UI en esta auditoría | **No ejecutadas** |

Commits relevantes en `main`:

1. `09aafe0` — `fix(admin): remove permissive cors policy`
2. `b4bda85` — `refactor(train): extract set row component`
3. `5208183` — `refactor(train): extract workout persistence`
4. `fecf781` — `refactor(train): extract exercise block`
5. `91c93c4` — `refactor(train): extract home view`
6. `78ebb20` — `refactor(train): extract active session view`

---

## B. Arquitectura final

```
Train.tsx (orquestador ~402 líneas)
├── estado + efectos (reloj, prefs, rutinas)
├── handlers de sesión / series / rutinas / finish
├── TrainHome          ← vista idle
└── TrainSession       ← vista activa
    ├── ExerciseBlock
    │   └── SetRow
    ├── RestTimer
    └── ExercisePicker

Libs:
├── saveWorkout.ts     ← INSERT workouts/sets + rollback
├── workoutDraft.ts    ← drafts locales
└── routines.ts        ← rutinas / schedule / favoritos
```

### Distribución de responsabilidades

| Pieza | Responsabilidad | Persistencia / Supabase |
|-------|-----------------|-------------------------|
| `Train.tsx` | Estado, timers, coordinación, navigate | Indirecta vía libs |
| `TrainHome` | UI idle + callbacks | No (schedule via `WeekRoutineSchedule` + callback) |
| `TrainSession` | UI sesión + callbacks | No (solo `writeRestPref` localStorage al cambiar preset) |
| `ExerciseBlock` | UI ejercicio | No |
| `SetRow` | UI serie | No |
| `saveWorkout.ts` | Persistencia workout | Sí |
| `routines.ts` | Rutinas / schedule / favs | Sí |
| `workoutDraft.ts` | Helpers puros | No |

### Checklist arquitectura

- [x] Sin segundo estado de `items` / `active` / timers en hijos
- [x] Props tipadas (`TrainHomeProps`, `TrainSessionProps`, `ExerciseBlockProps`, `SetRowProps`)
- [x] Sin `supabase` en `src/components/train/*`
- [x] Consultas de rutinas centralizadas en `refreshRoutines` → `routines.ts`
- [x] Imports coherentes
- [ ] `Train.tsx` aún denso (~402 líneas): orquestación completa, no “shell de 80–120”

### Nota menor

`TrainSession` llama `writeRestPref(sec)` al cambiar preset (side-effect de preferencia). El estado `restSec` / `restEndsAt` sigue en `Train`. Aceptable y equivalente al inline previo; no es consulta a BD.

---

## C. Pruebas ejecutadas

### Ejecutadas en esta auditoría

| Prueba | Resultado |
|--------|-----------|
| `npm run build` (`tsc -b` + `vite build`) | **OK** |
| `npm run lint` | **FAIL** — 2 errors + 3 warnings (ver E) |
| Tests automatizados `*.test.*` / `*.spec.*` | **No hay** en el repo |
| Inspección estática de persistencia / timers / imports | OK |
| Diff de alcance: migraciones / App routes en commits de refactor train | Sin cambios de schema/rutas en esos commits |
| CORS `admin-users.mjs` | Sin `Access-Control-*` (confirmado) |

### No ejecutadas (no afirmar cobertura)

- Flujos E2E en navegador (inicio vacío/rutina, reloj, rest, picker, finish, Progreso)
- Insert/rollback reales contra Supabase en esta auditoría
- CRUD admin post-CORS en esta auditoría (sí se validó en la fase CORS previa)

---

## D. Regresiones detectadas

**Ninguna regresión funcional demostrada por build/inspección.**

Cambios conscientes respecto al monolito original (no son bugs de extracción, pero sí diferencias):

1. **Rollback más verboso:** si falla el `DELETE` compensatorio tras error de sets, el mensaje incluye el fallo de revertir. Antes el delete se ignoraba.
2. **`Train.tsx` > meta orientativa 80–120 líneas:** esperado al no introducir hooks; no es regresión de UX.

Riesgo preexistente **conservado** (no introducido por el refactor):

- `completeSet` lee el nombre del ejercicio desde `items` en closure para el label de descanso. En teoría el label podría desfasarse si `items` mutara en el mismo tick; comportamiento idéntico al original.

---

## E. Problemas pendientes

### Bloqueantes para “lint limpio” del repo (fuera de Entrenar)

1. `src/lib/progressStats.ts` — `prefer-const` en `cursor`
2. `src/pages/Progress.tsx` — `_sets` no usado

### Deuda técnica Entrenar

1. `Train.tsx` sigue concentrando muchos handlers (~402 líneas)
2. `error` / `message` compartidos idle ↔ sesión (semántica conservada a propósito)
3. Sesión **no** sobrevive a refresh (pendiente de producto / fase futura)
4. Props de `TrainSession` numerosas (API ancha pero tipada)
5. Docs locales sin commit: `docs/`, cambios en `README.md`

### Seguridad / alcance

| Área | ¿Tocada por refactor Entrenar? |
|------|--------------------------------|
| Migraciones SQL | No |
| RLS | No |
| Auth | No |
| Rutas App | No |
| Contratos tablas workouts/sets | No (mismas columnas) |
| CORS admin | Sí, commit aparte `09aafe0` — same-origin, sin `*` |

---

## F. Comparación antes / después

### Antes

- Un solo `Train.tsx` (~841 líneas) con idle + sesión + `SetRow` + `finishSession` inline
- Persistencia mezclada con UI y navegación
- Difícil de revisar / testear por capas

### Después

| Archivo | Líneas (aprox.) |
|---------|-----------------|
| `Train.tsx` | 402 |
| `TrainSession.tsx` | 235 |
| `TrainHome.tsx` | 145 |
| `SetRow.tsx` | 128 |
| `saveWorkout.ts` | 110 |
| `ExerciseBlock.tsx` | 98 |
| `workoutDraft.ts` | 43 (preexistente) |
| `routines.ts` | 286 (preexistente) |

### Eliminado / reubicado

- JSX idle → `TrainHome`
- JSX sesión → `TrainSession`
- UI serie → `SetRow`
- UI ejercicio → `ExerciseBlock`
- Persistencia workout → `saveWorkout`
- Duplicación de markup del monolito → componentes con una sola implementación

### Complejidad restante en `Train.tsx`

Sigue siendo el cerebro: estado, efectos de reloj, rutinas, mutaciones de series, `finishSession`, `onSaveRoutine`. Correcto como orquestador; candidato a un futuro `useTrainSession` **solo** si se autoriza un hook dedicado.

---

## G. Recomendaciones para siguientes fases de MuscleLab

1. **Corregir lint fuera de Entrenar** (`progressStats` / `Progress`) en un commit `chore`/`fix` pequeño.
2. **Commit de documentación** (`docs/README-AUDITORIA-ENTRENAR.md`, este informe, enlace en README) si se quiere trazabilidad en el repo.
3. **Producto pendiente (punto 1 histórico):** persistir draft de sesión en `localStorage`/BD ante refresh.
4. **Producto pendiente (punto 2):** adherencia en Progreso (calendario vs workouts).
5. **Opcional:** extraer `useTrainSessionState` o agrupar props de `TrainSession` en objetos tipados (`session`, `rest`, `actions`) para reducir ruido de props — sin cambiar negocio.
6. **Opcional:** tests unitarios reales de `isPersistableSet` / `validateWorkoutForSave` / `buildSetRows` (hoy no hay harness).
7. **No mezclar** Coach IA ni cambios de schema en el mismo PR que pulido de Entrenar.

---

## Persistencia — checklist de paridad

| Regla | `saveWorkout` + `finishSession` |
|-------|----------------------------------|
| Usuario requerido | `finishSession` early-return si no hay `user`; `userId` en input |
| ≥1 ejercicio | `validateWorkoutForSave` |
| ≥1 serie `completed \|\| hasData` | `isPersistableSet` |
| `duration_min = max(1, round(elapsedMs/60000))` | Sí |
| Campos workout | `user_id`, `title`, `notes`, `performed_at`, `duration_min` |
| Campos sets | `workout_id`, `exercise_id`, `set_index`, números/`null` |
| Reindex 1..n por ejercicio sobre kept | Sí |
| Rollback delete workout | Sí + mensaje si delete falla |
| Navigate / cancelSession | Solo en `Train.tsx` tras `ok: true` |

## Temporizadores — checklist

| Regla | Estado |
|-------|--------|
| Intervalo 1s si `active && startedAt && showClock` | En `Train` |
| Pref `ml.train.showClock` | En `Train` |
| Rest `endsAt` + presets 60/90/120 | `RestTimer` + estado en `Train` |
| Cambio preset reinicia countdown | `setRestEndsAt(Date.now()+sec*1000)` |
| Pref `restSec` | `readRestPref` / `writeRestPref` |
| Cancel limpia rest, no prefs | Sí |

---

## Conclusión

La refactorización de Entrenar está **completa y coherente** con el plan auditado. El módulo es más mantenible, con límites claros entre UI y persistencia. Queda deuda de tamaño en el orquestador, lint ajeno al módulo, y funcionalidades de producto aún no abordadas (persistencia de sesión, adherencia).

**No se implementaron correcciones en esta fase.** Cualquier fix (lint Progreso, etc.) debe autorizarse por separado.
