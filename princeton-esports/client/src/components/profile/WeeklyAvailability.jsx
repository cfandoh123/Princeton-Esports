import React, { useState, useCallback, useRef } from 'react';
import { DAYS, slotToTime } from '../../lib/constants';
import './WeeklyAvailability.css';

const START_SLOT = 16; // 8:00 AM
const END_SLOT = 48;   // midnight

export default function WeeklyAvailability({ slots = [], readOnly = false, onChange }) {
  const activeSlots = new Set(slots.map(s => `${s.day_of_week}-${s.slot_index}`));
  const [localSlots, setLocalSlots] = useState(activeSlots);
  const [painting, setPainting] = useState(false);
  const [paintMode, setPaintMode] = useState(true); // true = adding, false = removing
  const containerRef = useRef(null);

  const displaySlots = readOnly ? activeSlots : localSlots;

  const toggleSlot = useCallback((day, slot) => {
    if (readOnly) return;
    const key = `${day}-${slot}`;
    setLocalSlots(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      if (onChange) {
        const arr = Array.from(next).map(k => {
          const [d, s] = k.split('-').map(Number);
          return { day_of_week: d, slot_index: s };
        });
        onChange(arr);
      }
      return next;
    });
  }, [readOnly, onChange]);

  const handleMouseDown = (day, slot) => {
    if (readOnly) return;
    const key = `${day}-${slot}`;
    const isActive = localSlots.has(key);
    setPaintMode(!isActive);
    setPainting(true);
    toggleSlot(day, slot);
  };

  const handleMouseEnter = (day, slot) => {
    if (!painting || readOnly) return;
    const key = `${day}-${slot}`;
    setLocalSlots(prev => {
      const next = new Set(prev);
      if (paintMode) next.add(key);
      else next.delete(key);
      if (onChange) {
        const arr = Array.from(next).map(k => {
          const [d, s] = k.split('-').map(Number);
          return { day_of_week: d, slot_index: s };
        });
        onChange(arr);
      }
      return next;
    });
  };

  const handleMouseUp = () => setPainting(false);

  // Show time labels every 2 hours
  const timeLabels = [];
  for (let i = START_SLOT; i < END_SLOT; i += 4) {
    timeLabels.push({ slot: i, label: slotToTime(i) });
  }

  return (
    <div
      className="availability-grid"
      ref={containerRef}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Header */}
      <div className="avail-header">
        <div className="avail-time-col" />
        {DAYS.map((day, i) => (
          <div key={i} className="avail-day-header">{day}</div>
        ))}
      </div>

      {/* Grid rows */}
      <div className="avail-body">
        {Array.from({ length: END_SLOT - START_SLOT }, (_, i) => i + START_SLOT).map(slot => (
          <div key={slot} className="avail-row">
            <div className="avail-time-label">
              {slot % 4 === 0 ? slotToTime(slot) : ''}
            </div>
            {DAYS.map((_, day) => {
              const key = `${day}-${slot}`;
              const isActive = displaySlots.has(key);
              return (
                <div
                  key={key}
                  className={`avail-cell ${isActive ? 'active' : ''} ${readOnly ? '' : 'editable'}`}
                  onMouseDown={() => handleMouseDown(day, slot)}
                  onMouseEnter={() => handleMouseEnter(day, slot)}
                />
              );
            })}
          </div>
        ))}
      </div>

      {!readOnly && (
        <p className="avail-hint">Click and drag to select your available times</p>
      )}
    </div>
  );
}
