import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, subDays, startOfWeek, eachDayOfInterval, isSameDay } from 'date-fns';
import './ActivityHeatmap.css';

export default function ActivityHeatmap({ heatmapData }) {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Generate date list for the last 365 days, ending on today
  const endDate = new Date();
  const startDate = subDays(endDate, 364); // 365 days ago
  
  // Align start date to the beginning of its week (Sunday)
  const gridStart = startOfWeek(startDate);
  
  // Generate all days in the grid (approx 53 weeks * 7 days)
  const days = eachDayOfInterval({ start: gridStart, end: endDate });

  const getIntensityClass = (count) => {
    if (!count || count === 0) return 'intensity-0';
    if (count <= 1) return 'intensity-1';
    if (count <= 3) return 'intensity-2';
    if (count <= 5) return 'intensity-3';
    return 'intensity-4';
  };

  // Group days into weeks of 7 days
  const weeks = [];
  let currentWeek = [];
  
  days.forEach((day, index) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const count = heatmapData[dateStr] || 0;
    
    currentWeek.push({
      date: day,
      dateStr,
      count
    });

    if (currentWeek.length === 7 || index === days.length - 1) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  const yearsList = [selectedYear - 1, selectedYear, selectedYear + 1];

  return (
    <div className="activity-heatmap card">
      <div className="card-header heatmap-header">
        <div>
          <h3>Coding & Prep Activity</h3>
          <p className="card-subtitle">Contributions logged from coding tasks, mock interviews, roadmaps, and study hours.</p>
        </div>
        <div className="heatmap-controls">
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="year-selector"
          >
            <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
            <option value={new Date().getFullYear() - 1}>{new Date().getFullYear() - 1}</option>
          </select>
        </div>
      </div>

      <div className="heatmap-container">
        {/* Heatmap Grid */}
        <div className="heatmap-grid-scroll">
          <div className="heatmap-grid-wrapper">
            {/* Days of the week label column */}
            <div className="day-labels">
              <span>Mon</span>
              <span>Wed</span>
              <span>Fri</span>
            </div>

            {/* Weeks columns */}
            <div className="weeks-container">
              {weeks.map((week, weekIdx) => (
                <div className="heatmap-column-week" key={weekIdx}>
                  {week.map((dayObj, dayIdx) => (
                    <div
                      key={dayIdx}
                      className={`heat-cell ${getIntensityClass(dayObj.count)}`}
                      title={`${format(dayObj.date, 'MMM d, yyyy')}: ${dayObj.count} contributions`}
                    >
                      {/* Tooltip trigger */}
                      <span className="cell-tooltip">
                        <strong>{dayObj.count} contributions</strong>
                        <span className="tooltip-date">{format(dayObj.date, 'MMM d, yyyy')}</span>
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="heatmap-legend-row">
          <span className="legend-hint">Learn more about contributions</span>
          <div className="heatmap-legend">
            <span>Less</span>
            <div className="heat-cell intensity-0" />
            <div className="heat-cell intensity-1" />
            <div className="heat-cell intensity-2" />
            <div className="heat-cell intensity-3" />
            <div className="heat-cell intensity-4" />
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
