import { useSelector } from 'react-redux'
import { useMemo, useState } from 'react'
import { Flame, Calendar } from 'lucide-react'

const MONTHS  = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const DAYS    = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

function toDateStr(d) { return d.toISOString().slice(0, 10) }

function getColor(count) {
  if (!count || count === 0) return 'var(--bg3)'
  if (count === 1)  return 'var(--primary-dark)'
  if (count <= 3)   return 'color-mix(in srgb, var(--primary) 72%, var(--bg3))'
  if (count <= 5)   return 'var(--secondary)'
  return 'var(--accent)'
}

export default function CodingHeatmap() {
  const heatmap = useSelector(s => s.coding.heatmap)
  const streak  = useSelector(s => s.coding.streak)
  const [tooltip, setTooltip] = useState(null)

  // Build 52 weeks of cells
  const cells = useMemo(() => {
    const today = new Date()
    today.setHours(0,0,0,0)
    const start = new Date(today)
    start.setDate(start.getDate() - 364)
    // rewind to Sunday
    start.setDate(start.getDate() - start.getDay())

    const weeks = []
    let cur = new Date(start)
    while (cur <= today) {
      const week = []
      for (let d = 0; d < 7; d++) {
        const ds = toDateStr(cur)
        week.push({ date: ds, count: heatmap[ds] || 0, future: cur > today })
        cur.setDate(cur.getDate() + 1)
      }
      weeks.push(week)
    }
    return weeks
  }, [heatmap])

  // Month labels
  const monthLabels = useMemo(() => {
    const labels = []
    let lastMonth = -1
    cells.forEach((week, wi) => {
      const m = new Date(week[0].date).getMonth()
      if (m !== lastMonth) { labels.push({ week: wi, label: MONTHS[m] }); lastMonth = m }
    })
    return labels
  }, [cells])

  return (
    <div className="coding-heatmap card">
      <div className="heatmap-header">
        <div className="heatmap-title">
          <Calendar size={16} />
          <h3>Coding Activity</h3>
        </div>
        <div className="heatmap-streak-row">
          <Flame size={15} className="flame-icon" />
          <span><strong>{streak?.current || 0}</strong> day streak</span>
          <span className="hm-divider">·</span>
          <span><strong>{streak?.totalActiveDays || 0}</strong> active days</span>
          <span className="hm-divider">·</span>
          <span>Longest: <strong>{streak?.longest || 0}</strong></span>
        </div>
      </div>

      <div className="heatmap-scroll">
        {/* Month labels */}
        <div className="hm-month-row">
          <div className="hm-day-labels" />
          {monthLabels.map(({ week, label }) => (
            <div
              key={`${label}-${week}`}
              className="hm-month-label"
              style={{ gridColumn: `${week + 2}` }}
            >
              {label}
            </div>
          ))}
        </div>

        <div className="hm-grid-wrap">
          {/* Day labels */}
          <div className="hm-day-labels">
            {DAYS.map((d, i) => (
              i % 2 === 1 ? <span key={d}>{d}</span> : <span key={d} />
            ))}
          </div>

          {/* Week columns */}
          <div className="hm-weeks">
            {cells.map((week, wi) => (
              <div key={wi} className="hm-week">
                {week.map(cell => (
                  <div
                    key={cell.date}
                    className={`hm-cell ${cell.future ? 'hm-future' : ''}`}
                    style={{ background: cell.future ? 'transparent' : getColor(cell.count) }}
                    onMouseEnter={() => setTooltip(cell)}
                    onMouseLeave={() => setTooltip(null)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && !tooltip.future && (
        <div className="hm-tooltip">
          <strong>{tooltip.count} problem{tooltip.count !== 1 ? 's' : ''}</strong>
          <span> on {new Date(tooltip.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      )}

      {/* Legend */}
      <div className="hm-legend">
        <span>Less</span>
        {[0,1,2,4,6].map(c => (
          <div key={c} className="hm-legend-cell" style={{ background: getColor(c) }} />
        ))}
        <span>More</span>
      </div>
    </div>
  )
}
