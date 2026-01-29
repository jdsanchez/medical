'use client';

import { useState } from 'react';
import styles from './CalendarWidget.module.css';

interface Event {
  time: string;
  title: string;
  duration: string;
  type: 'consulta' | 'cirugia' | 'revision';
}

const events: Event[] = [
  { time: '10:00', title: 'Consulta General', duration: '14, 45 minutos', type: 'consulta' },
  { time: '11:00', title: 'Revisión Post-Operatoria', duration: '14, 23 minutos', type: 'revision' },
  { time: '13:00', title: 'Consulta Especializada', duration: '14, 19 minutos', type: 'consulta' },
  { time: '15:00', title: 'Cirugía Programada', duration: '14, 28 minutos', type: 'cirugia' },
];

export default function CalendarWidget() {
  const [selectedDate, setSelectedDate] = useState('Today');

  const eventColors = {
    consulta: 'var(--primary-color)',
    cirugia: 'var(--error-color)',
    revision: 'var(--success-color)',
  };

  return (
    <div className={styles.calendar}>
      <div className={styles.header}>
        <h3 className={styles.title}>Calendario</h3>
        <select
          className={styles.dateSelector}
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        >
          <option>Today</option>
          <option>Mañana</option>
          <option>Esta semana</option>
        </select>
      </div>

      <div className={styles.dateInfo}>
        <span className={styles.date}>14 de Diciembre 2025</span>
      </div>

      <div className={styles.eventsList}>
        {events.map((event, index) => (
          <div key={index} className={styles.eventItem}>
            <div
              className={styles.eventIndicator}
              style={{ background: eventColors[event.type] }}
            />
            <div className={styles.eventTime}>{event.time}</div>
            <div className={styles.eventDetails}>
              <div className={styles.eventTitle}>{event.title}</div>
              <div className={styles.eventDuration}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                {event.duration}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
