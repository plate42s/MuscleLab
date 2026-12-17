# MuscleLab — Auditoría previa a la refactorización (Entrenar + Admin CORS)

**Rol de referencia:** Senior Frontend (React 18, TypeScript, Supabase).  
**Fecha de auditoría:** 2026-11-23  
**Estado:** solo lectura / documentación. **No modificar código sin autorización explícita.**

---

## Contexto

Refactorización controlada del módulo **Entrenar**.

El archivo principal es `src/pages/Train.tsx` (~841 líneas). Concentra:

- Pantalla inicial de rutinas
- Calendario semanal (vía componente)
- Sesión activa
- Estado de ejercicios y series
- Temporizadores (reloj de sesión + descanso)
- Persistencia de entrenamientos (`finishSession`)
- Componente local `SetRow`
- Función `finishSession`

Ya existen y se deben reutilizar:

- `src/lib/routines.ts`
- `src/lib/workoutDraft.ts`
- `src/components/WeekRoutineSchedule.tsx`
- `src/components/RestTimer.tsx`
- `src/components/ExercisePicker.tsx`

También se revisa la Function administrativa:

- `netlify/functions/admin-users.mjs`
- `src/lib/adminApi.ts`

### Objetivo de esta auditoría

Inspeccionar el código real **antes** de cambios: arquitectura, estados, flujos, datos, riesgos, propuesta de archivos y orden de implementación.

### Restricciones de la auditoría (y del refactor posterior)

- No cambiar lógica de negocio al extraer
- No modificar esquema Supabase en este trabajo
- No crear componentes hasta autorización
- No instalar dependencias innecesarias

---

## 1. Arquitectura actual

```
Train.tsx (orquestador + 2 vistas + SetRow)
├── Vista idle (!active)
│   ├── CTA rutina del día / sesión vacía
│   ├── WeekRoutineSchedule  ← routines + schedule
│   └── Lista Mis rutinas (fav / delete / start)
│
├── Vista sesión (active)
│   ├── Header (reloj, cancelar, title/notes, Guardar rutina)
│   ├── Bloques por ejercicio (inline) + SetRow
│   ├── Barra fija: RestTimer + Añadir + Terminar
│   └── ExercisePicker
│
└── Libs ya extraídas
    ├── lib/routines.ts      ← CRUD rutinas/favs/schedule + routineToDrafts
    ├── lib/workoutDraft.ts  ← createEmptySet / draft / duplicate / reindex
    └── supabase client      ← finishSession escribe directo aquí
```

**Patrón:** un solo componente con branch `if (!active) return …` / `return sesión`. No hay hooks custom ni capa de servicio para workouts.

---

## 2. Inventario de estados y handlers

### Estado (18 + derivados)

| Estado | Tipo | Rol |
|--------|------|-----|
| `active` | `boolean` | Idle vs sesión |
| `startedAt` | `number \| null` | Epoch inicio |
| `now` | `number` | Tick reloj |
| `title` / `notes` | `string` | Sesión y nombre de rutina |
| `items` | `WorkoutExerciseDraft[]` | Árbol ejercicios/series |
| `pickerOpen` | `boolean` | Modal catálogo |
| `saving` | `boolean` | Terminar sesión |
| `savingRoutine` | `boolean` | Guardar plantilla |
| `error` / `message` | `string \| null` | Feedback (compartido idle/sesión) |
| `showClock` | `boolean` | Pref `ml.train.showClock` |
| `restSec` | `number` | Pref `ml.train.restSec` |
| `restEndsAt` | `number \| null` | Fin descanso (`null` = oculto) |
| `restLabel` | `string \| undefined` | Nombre ejercicio en timer |
| `routines` / `schedule` | arrays | Home idle |
| `routinesLoading` | `boolean` | Lista |

**Derivados:** `elapsedMs`, `sessionName`, `totalSets`, `completedSets`, `todayRoutine`.

### Handlers

| Handler | Usa | Efecto |
|---------|-----|--------|
| `refreshRoutines` | `user` | `listRoutines` + `listRoutineSchedule` |
| `startSession` | — | Activa sesión, opcional prefill |
| `cancelSession` | — | Reset sesión + rest |
| `startRest` / `skipRest` | `restSec` | Timer descanso |
| `startFromRoutine` | load + drafts | → `startSession` |
| `onSaveRoutine` | `title/notes/items` | `saveRoutineFromSession` |
| `onToggleRoutineFavorite` / `onDeleteRoutine` | — | + refresh |
| `addExercise` | — | `createExerciseDraft` |
| `updateSet` / `addSet` / `duplicateSet` / `removeSet` / `removeExercise` | `items` | Mutaciones locales |
| `completeSet` | `items` + `startRest` | Marca `completed` + descanso |
| `finishSession` | `user/items/title/notes/elapsedMs` | Persistencia + navigate |

### Dependencias clave (grafo)

```
user ──► refreshRoutines ──► routines + schedule ──► todayRoutine
                              │
active + startedAt + showClock ──► interval now ──► elapsedMs ──► finishSession.duration_min

completeSet ──► startRest ──► restEndsAt/restLabel/restSec
finishSession ──► cancelSession ──► limpia rest + items
onSaveRoutine ──► items/title ──► saveRoutineFromSession (independiente de finishSession)
```

**Acoplamiento fuerte:**

- `error` / `message` compartidos entre idle y sesión.
- `completeSet` lee `items` del render (closure) para el nombre del ejercicio al arrancar descanso, además de actualizar con `setItems`.

---

## 3. Flujo de inicio y finalización de entrenamiento

### Inicio

1. **Vacía:** `startSession()` → `active=true`, `startedAt=now`, `items=[]`.
2. **Rutina:** `startFromRoutine(id)` → `loadRoutineWithItems` → `routineToDrafts` → `startSession({ title, notes, items })`.
   - Series vienen con `completed: false` y valores de plantilla en string.

### Durante

- Reloj: `setInterval` 1s solo si `active && startedAt && showClock`.
- Completar serie: **no** auto-añade la siguiente; el usuario usa «+ Serie».
- Descanso: `restEndsAt = Date.now() + restSec * 1000`; UI en `RestTimer` (tick 250ms propio).

### Fin (`finishSession`)

1. Guard: `user`, `items.length > 0`.
2. Filtra series a persistir: `completed === true` **o** algún campo con valor (`reps` | `weight_kg` | `duration_sec` | `rpe`).
3. Si ninguna → error, no escribe BD.
4. `INSERT workouts` (`user_id`, `title`, `notes`, `performed_at`, `duration_min = max(1, round(elapsedMs/60000))`).
5. Mapea filas `workout_sets` por ejercicio (reindex 1..n solo sobre series *kept*).
6. Defensa extra: si `rows.length === 0` → **DELETE workout** + error.
7. `INSERT workout_sets` batch.
8. Si falla sets → **DELETE workout** (rollback) + error; la sesión **sigue activa**.
9. Si OK → `cancelSession()` + `navigate(/progreso/:id)`.

**No hay** transacción Postgres ni RPC; el rollback es manual y parcial.

---

## 4. Estructura de datos (workouts y sets)

### Draft local (sesión)

```ts
WorkoutExerciseDraft {
  localId: string
  exercise: Exercise
  sets: WorkoutSetDraft[]
}

WorkoutSetDraft {
  localId: string
  set_index: number
  reps: string
  weight_kg: string
  duration_sec: string
  rpe: string
  completed: boolean  // solo local; NO columna en BD
}
```

`Exercise.load_type`: `'reps' | 'reps_weight' | 'time'` → qué inputs muestra `SetRow`.

Definiciones en `src/types/database.ts`.

### Persistido (`workouts` / `workout_sets`)

Esquema en `supabase/migrations/002_f1_workouts.sql`.

| Tabla | Campos insertados desde Train |
|-------|-------------------------------|
| `workouts` | `user_id`, `title`, `notes`, `performed_at`, `duration_min` |
| `workout_sets` | `workout_id`, `exercise_id`, `set_index`, `reps`, `weight_kg`, `duration_sec`, `rpe` (números o `null`) |

**No se guarda** `completed` ni `localId`. El campo `notes` de set **no** se escribe desde Train.

### Rutinas (ya en `routines.ts`)

- Plantilla: `workout_routines` + `workout_routine_items.sets` (JSON `RoutineSetTemplate`).
- Upsert por nombre (`ilike`); si falla el insert de items en rutina nueva → borra la rutina (rollback similar).

---

## 5. Dependencias de `SetRow`

Definido al final de `Train.tsx` (no exportado).

```ts
SetRow({
  set: WorkoutSetDraft
  loadType: LoadType
  isActive: boolean
  onChange: (field, value) => void
  onComplete: () => void
  onRemove: () => void
})
```

- Usa helper local `setStatusLabel` (mismo archivo).
- **No** conoce `exerciseLocalId`, ni padre, ni rest timer.
- Campos deshabilitados si `set.completed`.
- Extracción limpia: mover `SetRow` + `setStatusLabel` basta; los callbacks se siguen cerrando en el padre.

El bloque de ejercicio (header + grid + botones +Serie / Duplicar) **no** es componente: sigue acoplado a `Train`.

---

## 6. Funciones existentes a reutilizar

### `src/lib/workoutDraft.ts`

- `createEmptySet`
- `createExerciseDraft`
- `duplicateLastSet`
- `reindexSets`

### `src/lib/routines.ts`

- Favoritos de ejercicios
- List / load / save / delete / favorite de rutinas
- Schedule semanal
- `routineToDrafts`
- `todayWeekday`, `WEEKDAY_LABELS`, `WEEKDAY_ORDER`

### Hueco

No existe `saveWorkout` / `finishSession` en lib: vive en la página.

---

## 7. Temporizadores

| Timer | Dónde | Mecánica |
|-------|--------|----------|
| Reloj sesión | `Train` | `now` + interval 1s; pref localStorage `ml.train.showClock` |
| Descanso | estado en `Train` + UI `RestTimer` | `endsAt` absoluto; interval interno 250ms; presets 60/90/120; `writeRestPref` (`ml.train.restSec`) |

Al cambiar preset mid-rest, `Train` reinicia `restEndsAt = Date.now() + sec * 1000` (reinicia el countdown completo).

`cancelSession` limpia `restEndsAt` / `restLabel`, pero **no** resetea `showClock` ni `restSec` (intencional: son prefs).

---

## 8. Admin — CORS y clientes

### `netlify/functions/admin-users.mjs`

- **Fase 1 aplicada (2026-11-23):** se eliminaron los headers CORS abiertos (`Access-Control-Allow-Origin: *` y compañeros). Respuestas same-origin solo con `Content-Type: application/json`. Sin allowlist: no había callers cross-origin.
- Auth real: Bearer + `profiles.role === 'admin'` + service role.
- CRUD: GET list, POST create, PATCH update, DELETE user.
- Protecciones: no auto-eliminarte; no quitarte el rol admin a ti mismo.
- Email sintético: `username@musclelab.local`.

### `src/lib/adminApi.ts`

- Path: `/.netlify/functions/admin-users`
- URL: `new URL(FUNCTION_PATH, window.location.origin)` → **same-origin** en prod y en `netlify dev`.
- `listUsers` hace fallback a `profiles` vía Supabase client si la function falla.

### Dominios evidenciados en el repo (sin inventar)

| Ambiente | Evidencia | Valor |
|----------|-----------|--------|
| Producción web | `README.md` | `https://musclelab-lab.netlify.app` |
| Desarrollo Vite | `README.md` | `http://localhost:5173/` |
| GitHub | `README.md` / remote | `https://github.com/plate42s/MuscleLab` |
| Email auth sintético | `admin-users.mjs` | dominio `musclelab.local` (no es origen HTTP) |
| Supabase URL | `.env.example` | placeholder `YOUR_PROJECT.supabase.co` — la URL real **no** está en el repo (vive en `.env` / Netlify env) |

Para endurecer CORS: allowlist con lo documentado (`musclelab-lab.netlify.app` + `localhost:5173`). Confirmar si hay dominio custom o preview Netlify antes de cerrar la lista; no aparecen en el código revisado.

---

## 9. Riesgos de la extracción

| Riesgo | Severidad | Notas |
|--------|-----------|--------|
| Cambiar filtro de series al terminar | Alta | Lógica `completed \|\| hasData` debe copiarse idéntica |
| Rollback incompleto | Media | Ya existe: workout huérfano si delete falla; no empeorar |
| Doble `error` idle/sesión | Baja | Al separar vistas, decidir si el estado de error se parte |
| `completeSet` lee `items` stale | Baja | Hoy usa closure; al extraer hook, preferir update funcional + nombre desde draft |
| Reloj + `duration_min` | Media | Tests manuales: sesión &lt; 1 min → mínimo 1 |
| `cancelSession` no resetea prefs de reloj/rest | OK | Intencional |
| Extraer demasiado de golpe | Alta | Diff enorme, difícil review |
| CORS allowlist incompleta | Media | Previews `*.netlify.app` pueden romper admin si se usan |

**Fuera de scope pero relevante:** la sesión no sobrevive al refresh (persistencia de draft pendiente). El split no debe fingir esa persistencia.

---

## 10. Propuesta concreta de archivos

```
src/pages/Train.tsx                    # orquestador fino (~80–120 líneas)
src/components/train/TrainHome.tsx     # vista idle
src/components/train/TrainSession.tsx  # vista activa + barra fija
src/components/train/ExerciseBlock.tsx # un ejercicio + botones serie
src/components/train/SetRow.tsx        # + setStatusLabel
src/lib/saveWorkout.ts                 # finishSession puro (supabase)
src/lib/trainClock.ts                  # CLOCK_KEY, readShowClock, formatElapsed (opcional)
```

Admin (Fase 1 hecha):

```
netlify/functions/admin-users.mjs      # sin Access-Control-* (same-origin)
```

**No tocar en este refactor:**

- `routines.ts` (salvo imports)
- `workoutDraft.ts` (salvo imports)
- Schema Supabase
- UX / copy de sesión (salvo bugs introducidos por el move)

---

## 11. Orden de implementación

| Paso | Qué | Criterio de listo |
|------|-----|-------------------|
| **0** | Autorización explícita | — |
| **1** | Quitar CORS abierto en `admin-users.mjs` (same-origin) | **Hecho** — sin `Access-Control-*`; CRUD/auth intactos |
| **2** | Extraer `SetRow` (+ `setStatusLabel`) | **Hecho** — `src/components/train/SetRow.tsx` |
| **3** | Extraer `saveWorkout` / `finishSession` a `lib/saveWorkout.ts` | **Hecho** — persistencia en `src/lib/saveWorkout.ts`; UI/nav en `Train` |
| **4** | Extraer `ExerciseBlock` | **Hecho** — `src/components/train/ExerciseBlock.tsx` |
| **5** | Extraer `TrainHome` | **Hecho** — `src/components/train/TrainHome.tsx` |
| **6** | Extraer `TrainSession` + dejar `Train` como shell | **Hecho** — `TrainSession.tsx`; `Train` orquesta estado/persistencia |
| **7** | (Opcional) `trainClock.ts` | Solo si queda ruido en el shell |

Cada paso: un commit convencional (`refactor:` / `fix:` para CORS).  
**No mezclar** con el punto de adherencia en Progreso (calendario vs entrenos).

---

## 12. Veredicto

El módulo es **extraíble con bajo riesgo de negocio** si se respeta el contrato de `finishSession` y se mueve presentación antes que orquestación.

La deuda real no es “código malo”, sino **concentración de dos pantallas + persistencia + timer en un archivo**.

Las libs de rutinas ya están bien separadas. El vacío es:

1. Persistencia de workout (`saveWorkout`)
2. Presentación de sesión (`SetRow` / bloques / home / session)

---

## 13. Checklist de autorización (antes de tocar código)

- [x] Autorizado paso **1** (CORS) — implementado: eliminar CORS abierto, no allowlist
- [x] Autorizado paso **2** (`SetRow`) — `src/components/train/SetRow.tsx`
- [x] Autorizado paso **3** (`saveWorkout`) — `src/lib/saveWorkout.ts`
- [x] Autorizado paso **4** (`ExerciseBlock`) — `src/components/train/ExerciseBlock.tsx`
- [x] Autorizado paso **5** (`TrainHome`) — `src/components/train/TrainHome.tsx`
- [x] Autorizado paso **6** (`TrainSession`) — `src/components/train/TrainSession.tsx`
- [ ] Confirmados orígenes CORS adicionales (si hay preview/custom domain)

> La confirmación solo autoriza el paso descrito. No autoriza commit/push ni otros pasos sin pedirlo.

---

## Referencias de código

| Archivo | Rol |
|---------|-----|
| `src/pages/Train.tsx` | Monolito Entrenar |
| `src/lib/workoutDraft.ts` | Helpers de draft |
| `src/lib/routines.ts` | Rutinas / schedule / favoritos |
| `src/components/RestTimer.tsx` | UI + prefs descanso |
| `src/components/WeekRoutineSchedule.tsx` | Calendario semanal |
| `src/components/ExercisePicker.tsx` | Catálogo + favoritos |
| `src/types/database.ts` | Tipos draft / workout |
| `supabase/migrations/002_f1_workouts.sql` | Tablas workouts / sets |
| `netlify/functions/admin-users.mjs` | Admin API + CORS `*` |
| `src/lib/adminApi.ts` | Cliente same-origin |
