import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { loadTodayHome, type TodayHomeData, type WeekDayPlan } from '../lib/todayHome'
import type { WeekBucket } from '../lib/progressStats'

function TallyMarks({
  count,
  muted = false,
  inverted = false,
  ariaLabel,
}: {
  count: number
  muted?: boolean
  inverted?: boolean
  ariaLabel?: string
}) {
  if (count <= 0) {
    return (
      <span
        className={`text-[12px] ${inverted ? 'text-white/70' : 'ml-muted'}`}
        aria-label={ariaLabel ?? 'sin series'}
      >
        sin series
      </span>
    )
  }

  const groups: number[] = []
  let remaining = count
  while (remaining > 0) {
    groups.push(Math.min(5, remaining))
    remaining -= 5
  }

  const stroke = inverted
    ? '#ffffff'
    : muted
      ? 'var(--ml-border)'
      : 'var(--ml-text)'
  const slash = inverted
    ? 'rgba(255,255,255,0.85)'
    : muted
      ? 'var(--ml-border)'
      : 'var(--ml-deep-accent)'

  return (
    <span
      className="inline-flex items-end gap-1.5"
      aria-label={ariaLabel ?? `${count} series`}
      role="img"
    >
      {groups.map((n, gi) => (
        <span key={gi} className="relative inline-flex h-4 items-end gap-[2px]">
          {Array.from({ length: n }, (_, i) => (
            <span
              key={i}
              className="inline-block w-[2px] rounded-full"
              style={{ height: 14, background: stroke }}
            />
          ))}
          {n === 5 && (
            <span
              className="absolute left-0 top-[6px] h-[2px] w-full rotate-[-55deg] rounded-full"
              style={{ background: slash }}
            />
          )}
        </span>
      ))}
      <span className="sr-only">{count}</span>
    </span>
  )
}

function WeeklyLineChart({ buckets }: { buckets: WeekBucket[] }) {
  const width = 360
  const height = 140
  const padX = 14
  const padTop = 18
  const padBottom = 28
  const values = buckets.map((b) => b.sets)
  const max = Math.max(...values, 1)
  const avg =
    values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0

  const points = buckets.map((b, i) => {
    const x =
      padX + (buckets.length <= 1 ? 0 : (i / (buckets.length - 1)) * (width - padX * 2))
    const y = padTop + (1 - b.sets / max) * (height - padTop - padBottom)
    return { x, y, ...b }
  })

  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')

  const last = points[points.length - 1]

  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold ml-title">Series por semana</h2>
        <p className="text-[13px] ml-muted">promedio {avg.toFixed(1)}</p>
      </div>
      <svg
        role="img"
        aria-label={`Series por semana: ${values.join(', ')}`}
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full flex-1"
        preserveAspectRatio="none"
      >
        <path d={path} fill="none" stroke="var(--ml-text)" strokeWidth="2.2" />
        {points.map((p, i) => {
          const isLast = i === points.length - 1
          return (
            <g key={p.label + i}>
              <circle
                cx={p.x}
                cy={p.y}
                r={isLast ? 7 : 3.5}
                fill={isLast ? 'var(--ml-primary)' : 'var(--ml-text)'}
                stroke={isLast ? 'var(--ml-text)' : 'none'}
                strokeWidth={isLast ? 1.5 : 0}
              />
              {isLast && p.sets > 0 && (
                <text
                  x={p.x}
                  y={p.y - 12}
                  textAnchor="middle"
                  className="fill-[var(--ml-text)] text-[11px] font-semibold"
                >
                  {p.sets}
                </text>
              )}
              <text
                x={p.x}
                y={height - 8}
                textAnchor="middle"
                className="fill-[var(--ml-text-muted)] text-[10px]"
              >
                {p.label.replace(/\s.*/, '')}
              </text>
            </g>
          )
        })}
        {last && <title>{`Última semana: ${last.sets} series`}</title>}
      </svg>
    </div>
  )
}

function YellowBlock({ data }: { data: TodayHomeData }) {
  return (
    <section
      className="relative overflow-hidden rounded-[30px] px-4 py-[18px]"
      style={{ background: 'var(--ml-primary)' }}
    >
      <div className="relative z-[1] flex items-start justify-between gap-3">
        <h2 className="font-display text-[24px] leading-tight ml-title">Últimos 7 días</h2>
        <p className="shrink-0 pt-1 text-[13px] font-semibold ml-title">
          racha de {data.streak} {data.streak === 1 ? 'día' : 'días'}
        </p>
      </div>

      <div className="relative z-[1] my-3 flex justify-center">
        <img
          src="/grafica-estacion.svg"
          alt=""
          className="h-[120px] w-auto max-w-full object-contain"
        />
      </div>

      <div className="relative z-[1] grid grid-cols-2 gap-3">
        <div>
          <p className="font-display text-[34px] leading-none tabular-nums ml-title">
            {data.calisteniaSets}
          </p>
          <p className="mt-1 text-[13px] leading-tight ml-title">
            series de
            <br />
            calistenia
          </p>
        </div>
        <div>
          <p className="font-display text-[34px] leading-none tabular-nums ml-title">
            {data.gymSets}
          </p>
          <p className="mt-1 text-[13px] leading-tight ml-title">
            series de
            <br />
            gym
          </p>
        </div>
      </div>

      {data.otherSets > 0 && (
        <p className="relative z-[1] mt-3 text-[13px] font-semibold ml-title">
          + {data.otherSets} series de core/cardio
        </p>
      )}
    </section>
  )
}

function StartButton({
  data,
  onStartRoutine,
  onStartEmpty,
}: {
  data: TodayHomeData
  onStartRoutine: (routineId: string) => void
  onStartEmpty: () => void
}) {
  if (data.todayRoutine) {
    return (
      <button
        type="button"
        className="btn-primary w-full !min-h-14 text-base"
        onClick={() => onStartRoutine(data.todayRoutine!.id)}
      >
        Empezar {data.todayRoutine.name}
        {data.todayRoutine.exerciseCount > 0
          ? ` · ${data.todayRoutine.exerciseCount} ejercicios`
          : ''}
      </button>
    )
  }

  return (
    <button type="button" className="btn-primary w-full !min-h-14 text-base" onClick={onStartEmpty}>
      Empezar sesión vacía
    </button>
  )
}

function MobilePlan({ data }: { data: TodayHomeData }) {
  const scheduled = data.weekDays.filter((d) => d.routineId)

  if (!data.hasAnySchedule) {
    return (
      <section className="card space-y-3">
        <h2 className="text-[15px] font-semibold ml-title">Plan de la semana</h2>
        <p className="text-sm ml-muted">
          Aún no tienes rutinas asignadas a la semana.{' '}
          <Link to="/entrenar" className="font-semibold underline ml-title">
            Ve a Entrenar
          </Link>{' '}
          para armar tu plan.
        </p>
      </section>
    )
  }

  return (
    <section className="card space-y-2">
      <div className="mb-1 flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold ml-title">Plan de la semana</h2>
        <p className="text-[13px] ml-muted">
          {data.sessionsDone} de {data.sessionsPlanned}{' '}
          {data.sessionsPlanned === 1 ? 'sesión' : 'sesiones'}
        </p>
      </div>

      <ul className="space-y-1.5">
        {scheduled.map((day) => (
          <MobilePlanRow key={day.weekday} day={day} />
        ))}
      </ul>
    </section>
  )
}

function MobilePlanRow({ day }: { day: WeekDayPlan }) {
  if (day.isToday) {
    return (
      <li
        className="flex min-h-[42px] items-center gap-3 rounded-[20px] px-3 py-2"
        style={{ background: 'var(--ml-text)', color: '#fff' }}
      >
        <span className="w-[4.5rem] shrink-0 text-[13px] font-semibold">{day.label}</span>
        <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">
          {day.routineName}
        </span>
        <span className="shrink-0">
          <TallyMarks
            count={day.plannedSets}
            inverted
            ariaLabel={`${day.plannedSets} series planificadas`}
          />
        </span>
      </li>
    )
  }

  return (
    <li className="flex min-h-[42px] items-center gap-3 rounded-[14px] px-3 py-2">
      <span className="w-[4.5rem] shrink-0 text-[13px] font-semibold ml-title">{day.label}</span>
      <span className="min-w-0 flex-1 truncate text-[14px] font-semibold ml-title">
        {day.routineName}
      </span>
      <TallyMarks
        count={day.plannedSets}
        muted={!day.done}
        ariaLabel={`${day.plannedSets} series planificadas`}
      />
    </li>
  )
}

function DesktopWeekRow({ days }: { days: WeekDayPlan[] }) {
  return (
    <div className="grid grid-cols-7 gap-2 xl:gap-3">
      {days.map((day) => {
        const isToday = day.isToday
        return (
          <article
            key={day.weekday}
            className={[
              'flex min-h-[168px] flex-col rounded-[20px] border p-3',
              isToday
                ? 'border-transparent'
                : 'border-[var(--ml-border)] bg-[var(--ml-surface)]',
            ].join(' ')}
            style={isToday ? { background: 'var(--ml-text)', color: '#fff' } : undefined}
          >
            <p
              className={[
                'text-[13px] font-semibold',
                isToday ? 'text-white/80' : 'ml-muted',
              ].join(' ')}
            >
              {day.label}
            </p>
            <p className={`mt-1 text-[15px] font-semibold ${isToday ? 'text-white' : 'ml-title'}`}>
              {day.routineName ?? 'Descanso'}
            </p>
            {day.exerciseNames.length > 0 && (
              <ul
                className={`mt-2 space-y-0.5 text-[12px] leading-snug ${
                  isToday ? 'text-white/75' : 'ml-muted'
                }`}
              >
                {day.exerciseNames.slice(0, 3).map((name) => (
                  <li key={name} className="truncate">
                    {name}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-auto pt-3">
              {day.routineId ? (
                <TallyMarks
                  count={day.plannedSets}
                  inverted={isToday}
                  muted={!isToday && !day.done}
                  ariaLabel={`${day.plannedSets} series planificadas`}
                />
              ) : null}
            </div>
          </article>
        )
      })}
    </div>
  )
}

function GroupSetsCard({
  data,
  onStartRoutine,
  onStartEmpty,
}: {
  data: TodayHomeData
  onStartRoutine: (routineId: string) => void
  onStartEmpty: () => void
}) {
  const rows = data.groupSets.slice(0, 5)
  return (
    <section className="card flex h-full flex-col gap-3">
      <h2 className="text-[15px] font-semibold ml-title">Series por grupo</h2>
      <ul className="flex-1 space-y-2.5">
        {rows.map((row) => (
          <li key={row.group} className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-semibold ml-title">{row.label}</span>
            <TallyMarks
              count={row.count}
              muted={row.count === 0}
              ariaLabel={`${row.label}: ${row.count} series`}
            />
            {row.count > 0 && (
              <span className="w-6 text-right text-[13px] font-semibold tabular-nums ml-title">
                {row.count}
              </span>
            )}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="btn-primary mt-1 w-full !min-h-12"
        onClick={() =>
          data.todayRoutine ? onStartRoutine(data.todayRoutine.id) : onStartEmpty()
        }
      >
        {data.todayRoutine ? `Empezar ${data.todayRoutine.name}` : 'Empezar sesión vacía'}
      </button>
    </section>
  )
}

export function Today() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState<TodayHomeData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    setLoading(true)
    setError(null)

    loadTodayHome(user.id)
      .then((home) => {
        if (cancelled) return
        setData(home)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'No se pudo cargar Hoy')
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [user])

  function startRoutine(routineId: string) {
    navigate('/entrenar', { state: { routineId } })
  }

  function startEmpty() {
    navigate('/entrenar', { state: { startEmpty: true } })
  }

  if (loading) {
    return <p className="text-sm ml-muted">Cargando resumen…</p>
  }

  if (error || !data) {
    return <p className="text-sm text-danger">{error ?? 'Sin datos'}</p>
  }

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Móvil / tablet */}
      <div className="space-y-3 lg:hidden">
        <YellowBlock data={data} />
        <MobilePlan data={data} />
        <StartButton data={data} onStartRoutine={startRoutine} onStartEmpty={startEmpty} />
      </div>

      {/* Escritorio ≥1024 */}
      <div className="hidden space-y-4 lg:block">
        <DesktopWeekRow days={data.weekDays} />
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: 'minmax(280px,420px) minmax(0,1fr) minmax(240px,300px)' }}
        >
          <YellowBlock data={data} />
          <section className="card min-h-[280px]">
            <WeeklyLineChart buckets={data.weeklyVolume} />
          </section>
          <GroupSetsCard
            data={data}
            onStartRoutine={startRoutine}
            onStartEmpty={startEmpty}
          />
        </div>
      </div>
    </div>
  )
}
