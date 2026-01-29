'use client';

import styles from './UpcomingEvents.module.css';

interface EventData {
  title: string;
  date: string;
  time: string;
  icon: string;
}

const upcomingEvents: EventData[] = [
  {
    title: 'Conferencia Médica: "Avances en Cardiología"',
    date: '14 Diciembre 2025',
    time: '12:00 pm',
    icon: '🎓',
  },
  {
    title: 'Reunión de Equipo Quirúrgico',
    date: '25 Diciembre 2025',
    time: '10:00 am',
    icon: '👥',
  },
];

export default function UpcomingEvents() {
  return (
    <div className={styles.eventsSection}>
      <div className={styles.header}>
        <h3 className={styles.title}>Eventos Próximos</h3>
        <button className={styles.seeAllBtn}>Ver todos</button>
      </div>

      <div className={styles.eventsList}>
        {upcomingEvents.map((event, index) => (
          <div key={index} className={styles.eventCard}>
            <div className={styles.eventIcon}>{event.icon}</div>
            <div className={styles.eventInfo}>
              <h4 className={styles.eventTitle}>{event.title}</h4>
              <div className={styles.eventMeta}>
                <span className={styles.eventDate}>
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
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  {event.date}
                </span>
                <span className={styles.eventTime}>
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
                  {event.time}
                </span>
              </div>
            </div>
            <button className={styles.menuBtn}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="1"></circle>
                <circle cx="12" cy="5" r="1"></circle>
                <circle cx="12" cy="19" r="1"></circle>
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
