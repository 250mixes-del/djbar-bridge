import Link from 'next/link'
import { getEventsByMonth } from '@/lib/queries'
import { urlFor } from '@/lib/sanity'
import { cleanText } from '@/lib/utils'

export const revalidate = 60

const DAY_JA = ['日', '月', '火', '水', '木', '金', '土']

type Props = {
  searchParams: Promise<{ y?: string; m?: string }>
}

function dowSuffix(dow: number) {
  return dow === 0 ? 'sun' : dow === 5 ? 'fri' : dow === 6 ? 'sat' : ''
}

export default async function SchedulePage({ searchParams }: Props) {
  const sp = await searchParams
  const now = new Date()
  const year  = sp.y ? parseInt(sp.y) : now.getFullYear()
  const month = sp.m ? parseInt(sp.m) : now.getMonth() + 1

  const events = await getEventsByMonth(year, month)

  const startDow    = new Date(year, month - 1, 1).getDay()
  const daysInMonth = new Date(year, month, 0).getDate()

  const prevMonth = month === 1 ? 12 : month - 1
  const prevYear  = month === 1 ? year - 1 : year
  const nextMonth = month === 12 ? 1 : month + 1
  const nextYear  = month === 12 ? year + 1 : year

  const byDay: Record<number, any[]> = {}
  events.forEach((ev: any) => {
    const d = new Date(ev.date).getUTCDate()
    ;(byDay[d] ??= []).push(ev)
  })

  const weekdays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
  const weekdaySuffixes = ['sun', '', '', '', '', 'fri', 'sat']

  return (
    <>
      <div className="calendar" style={{ marginTop: '64px' }}>
        <h1 className="page-title">Schedule</h1>

        <div className="calendar__header">
          <Link href={`/schedule?y=${prevYear}&m=${prevMonth}`} className="calendar__nav">
            « {prevMonth}月
          </Link>
          <span className="calendar__title">
            {month}月 {year}のイベント
          </span>
          <Link href={`/schedule?y=${nextYear}&m=${nextMonth}`} className="calendar__nav">
            {nextMonth}月 »
          </Link>
        </div>
      </div>

      {/* ── カレンダーグリッド（全幅・デスクトップのみ） ── */}
      <div className="calendar__grid-wrap">
        <div className="calendar__grid">
          {/* 曜日ヘッダー */}
          {weekdays.map((d, i) => {
            const sf = weekdaySuffixes[i]
            return (
              <div key={d} className={`calendar__weekday${sf ? ` calendar__weekday--${sf}` : ''}`}>
                {d}
              </div>
            )
          })}

          {/* 空セル（月初の余白） */}
          {Array.from({ length: startDow }).map((_, i) => {
            const sf = dowSuffix(i)
            return (
              <div key={`e${i}`} className={`calendar__cell${sf ? ` calendar__cell--${sf}` : ''}`} />
            )
          })}

          {/* 日付セル */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const dayEvents = byDay[day] ?? []
            const dow = new Date(year, month - 1, day).getDay()
            const sf = dowSuffix(dow)

            return (
              <div key={day} className={`calendar__cell${sf ? ` calendar__cell--${sf}` : ''}`}>
                <div className="calendar__cell-date">{day}</div>
                {dayEvents.map((ev: any) => (
                  <Link
                    key={ev._id}
                    href={`/schedule/${ev.slug.current}`}
                    className="calendar__cell-event"
                  >
                    {ev.eyecatchImage && !ev.isClosed && (
                      <img
                        className="calendar__cell-thumb"
                        src={urlFor(ev.eyecatchImage).width(400).height(400).url()}
                        alt=""
                        loading="lazy"
                      />
                    )}
                    <div className="calendar__cell-content">
                      <div className="calendar__cell-title">
                        {ev.isClosed ? 'CLOSE' : cleanText(ev.title)}
                      </div>
                      {ev.subtitle && !ev.isClosed && (
                        <div className="calendar__cell-subtitle">
                          {cleanText(ev.subtitle)}
                        </div>
                      )}
                      {!ev.isClosed && ev.lineup?.length > 0 && (
                        <div className="calendar__cell-lineup">
                          {ev.lineup.map((a: any) => a.name).filter(Boolean).join('　')}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )
          })}
        </div>
      </div>

      {/* ── リスト表示 ── */}
      <div className="event-list">
        <h2 className="section-title" style={{ marginBottom: 0 }}>Event List</h2>

        {events.map((ev: any) => {
          const d = new Date(ev.date)
          const dow = DAY_JA[d.getUTCDay()]
          const dd  = String(d.getUTCDate()).padStart(2, '0')
          const mm  = d.getUTCMonth() + 1
          const lineup = ev.lineup?.map((a: any) => a.name).filter(Boolean) ?? []

          return (
            <Link
              key={ev._id}
              href={`/schedule/${ev.slug.current}`}
              className={`event-card ${ev.isClosed ? 'event-card--closed' : ''}`}
            >
              {ev.eyecatchImage ? (
                <img
                  className="event-card__image"
                  src={urlFor(ev.eyecatchImage).width(160).height(160).url()}
                  alt={cleanText(ev.title)}
                />
              ) : (
                <div className="event-card__image event-card__image--empty" />
              )}

              <div className="event-card__body">
                <p className="event-card__date-line">
                  <span className="event-card__dow">{dow}</span>
                  <span className="event-card__dd">{dd}</span>
                  <span className="event-card__mm">{mm}月</span>
                </p>
                <p className="event-card__title">
                  {ev.isClosed ? 'CLOSE' : cleanText(ev.title)}
                </p>
                {!ev.isClosed && ev.subtitle && (
                  <p className="event-card__subtitle">– {cleanText(ev.subtitle)} –</p>
                )}
                {!ev.isClosed && lineup.length > 0 && (
                  <p className="event-card__artists">{lineup.join('　')}</p>
                )}
                {!ev.isClosed && ev.openTime && (
                  <p className="event-card__open">OPEN {ev.openTime}</p>
                )}
              </div>
            </Link>
          )
        })}
      </div>
    </>
  )
}
