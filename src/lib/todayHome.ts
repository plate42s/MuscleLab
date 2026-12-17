import {
  computeStreak,
  computeWeeklyVolume,
  type SetRow,
  type WeekBucket,
} from './progressStats'
import {
  WEEKDAY_LABELS,
  WEEKDAY_ORDER,
  listRoutineSchedule,
  listRoutines,
} from './routines'
import { supabase } from './supabase'
import type {
  Exercise,
  ExerciseModality,
  RoutineSetTemplate,
  Workout,
  WorkoutRoutine,
} from '../types/database'

export type WeekDayPlan = {
  weekday: number
  date: Date
  label: string
  routineId: string | null
  routineName: string | null
  exerciseNames: string[]
  plannedSets: number
  done: boolean
  isToday: boolean
}

export type GroupSetCount = {
  group: string
  label: string
  count: number
}

export type TodayHomeData = {
  streak: number
  calisteniaSets: number
  gymSets: number
  otherSets: number
  weekDays: WeekDayPlan[]
  sessionsDone: number
  sessionsPlanned: number
  todayRoutine: { id: string; name: string; exerciseCount: number } | null
  weeklyVolume: WeekBucket[]
  groupSets: GroupSetCount[]
  hasAnySchedule: boolean
}

const GROUP_ORDER = [
  'espalda',
  'brazos',
  'pecho',
  'hombros',
  'piernas',
  'core',
  'full_body',
  'cardio',
] as const

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function dayKey(d: Date) {
  return startOfDay(d).toISOString().slice(0, 10)
}

function mondayOfWeek(date = new Date()) {
  const d = startOfDay(date)
  const mondayOffset = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - mondayOffset)
  return d
}

function daysAgoIso(days: number) {
  const d = startOfDay(new Date())
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

function groupLabel(group: string) {
  if (group === 'piernas') return 'Pierna'
  if (group === 'full_body') return 'Full body'
  return group.charAt(0).toUpperCase() + group.slice(1)
}

function countPlannedSets(sets: RoutineSetTemplate[] | null | undefined) {
  return Array.isArray(sets) ? sets.length : 0
}

export async function loadTodayHome(userId: string): Promise<TodayHomeData> {
  const since = daysAgoIso(56) // ~8 semanas para volumen

  const [workoutsRes, exercisesRes, schedule, routines] = await Promise.all([
    supabase
      .from('workouts')
      .select('*, workout_sets(id, exercise_id, reps, weight_kg, duration_sec)')
      .eq('user_id', userId)
      .gte('performed_at', since)
      .order('performed_at', { ascending: false }),
    supabase.from('exercises').select('*').eq('is_active', true),
    listRoutineSchedule(userId),
    listRoutines(userId),
  ])

  if (workoutsRes.error) throw workoutsRes.error
  if (exercisesRes.error) throw exercisesRes.error

  const exercises = (exercisesRes.data as Exercise[]) ?? []
  const exerciseById = new Map(exercises.map((e) => [e.id, e]))

  type WorkoutRow = Workout & {
    workout_sets: Array<{
      id: string
      exercise_id: string
      reps: number | null
      weight_kg: number | null
      duration_sec: number | null
    }> | null
  }

  const workoutRows = (workoutsRes.data as WorkoutRow[]) ?? []
  const workouts: Workout[] = workoutRows.map(
    ({ workout_sets: _sets, ...w }) => w,
  )

  const setRows: SetRow[] = workoutRows.flatMap((row) =>
    (row.workout_sets ?? []).map((s) => ({
      exercise_id: s.exercise_id,
      reps: s.reps,
      weight_kg: s.weight_kg,
      duration_sec: s.duration_sec,
      workout_id: row.id,
      performed_at: row.performed_at,
    })),
  )

  const sevenDaysAgo = startOfDay(new Date())
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)

  let calisteniaSets = 0
  let gymSets = 0
  let otherSets = 0
  const groupCounts = new Map<string, number>()

  for (const row of setRows) {
    const performed = new Date(row.performed_at)
    if (performed < sevenDaysAgo) continue
    const exercise = exerciseById.get(row.exercise_id)
    if (!exercise) continue
    const modality = exercise.modality as ExerciseModality
    if (modality === 'calistenia') calisteniaSets += 1
    else if (modality === 'gym') gymSets += 1
    else otherSets += 1

    groupCounts.set(
      exercise.muscle_group,
      (groupCounts.get(exercise.muscle_group) ?? 0) + 1,
    )
  }

  const routineIds = [
    ...new Set(
      schedule
        .map((s) => s.routine_id)
        .filter((id): id is string => typeof id === 'string' && id.length > 0),
    ),
  ]

  const routinesById = new Map(routines.map((r) => [r.id, r]))
  const itemsByRoutine = new Map<
    string,
    Array<{ exercise: Exercise | null; sets: RoutineSetTemplate[] }>
  >()

  if (routineIds.length > 0) {
    const { data: items, error: itemsError } = await supabase
      .from('workout_routine_items')
      .select('routine_id, sort_index, sets, exercise:exercises(*)')
      .in('routine_id', routineIds)
      .order('sort_index', { ascending: true })
    if (itemsError) throw itemsError

    for (const row of items ?? []) {
      const r = row as {
        routine_id: string
        sets: RoutineSetTemplate[] | null
        exercise: Exercise | Exercise[] | null
      }
      const exercise = Array.isArray(r.exercise) ? r.exercise[0] ?? null : r.exercise
      const list = itemsByRoutine.get(r.routine_id) ?? []
      list.push({
        exercise,
        sets: Array.isArray(r.sets) ? r.sets : [],
      })
      itemsByRoutine.set(r.routine_id, list)
    }
  }

  const monday = mondayOfWeek()
  const today = startOfDay(new Date())
  const workoutDays = new Set(workouts.map((w) => dayKey(new Date(w.performed_at))))
  const scheduleByDay = new Map(schedule.map((s) => [s.weekday, s.routine_id]))

  const weekDays: WeekDayPlan[] = WEEKDAY_ORDER.map((weekday, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    const routineId = scheduleByDay.get(weekday) ?? null
    const routine: WorkoutRoutine | undefined = routineId
      ? routinesById.get(routineId)
      : undefined
    const items = routineId ? itemsByRoutine.get(routineId) ?? [] : []
    const plannedSets = items.reduce((acc, item) => acc + countPlannedSets(item.sets), 0)
    const exerciseNames = items
      .map((item) => item.exercise?.name)
      .filter((name): name is string => Boolean(name))
    const done = Boolean(routineId) && workoutDays.has(dayKey(date))
    const dayNum = date.getDate()
    return {
      weekday,
      date,
      label: `${WEEKDAY_LABELS[weekday]} ${dayNum}`,
      routineId,
      routineName: routine?.name ?? null,
      exerciseNames,
      plannedSets,
      done,
      isToday: dayKey(date) === dayKey(today),
    }
  })

  const plannedDays = weekDays.filter((d) => d.routineId)
  const sessionsPlanned = plannedDays.length
  const sessionsDone = plannedDays.filter((d) => d.done).length
  const hasAnySchedule = sessionsPlanned > 0

  const todayPlan = weekDays.find((d) => d.isToday && d.routineId)
  const todayRoutine = todayPlan?.routineId
    ? {
        id: todayPlan.routineId,
        name: todayPlan.routineName ?? 'Rutina',
        exerciseCount: todayPlan.exerciseNames.length,
      }
    : null

  const groupSets: GroupSetCount[] = GROUP_ORDER.map((group) => ({
    group,
    label: groupLabel(group),
    count: groupCounts.get(group) ?? 0,
  })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'))

  const knownGroups = new Set<string>(GROUP_ORDER)
  for (const [group, count] of groupCounts) {
    if (!knownGroups.has(group)) {
      groupSets.push({ group, label: groupLabel(group), count })
    }
  }

  return {
    streak: computeStreak(workouts),
    calisteniaSets,
    gymSets,
    otherSets,
    weekDays,
    sessionsDone,
    sessionsPlanned,
    todayRoutine,
    weeklyVolume: computeWeeklyVolume(workouts, setRows, 8),
    groupSets,
    hasAnySchedule,
  }
}
