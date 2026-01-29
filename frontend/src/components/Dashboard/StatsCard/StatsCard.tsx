'use client';

import styles from './StatsCard.module.css';

interface StatData {
  label: string;
  value: number;
  color: string;
}

const statsData: StatData[] = [
  { label: 'Consultas', value: 95.4, color: 'var(--primary-color)' },
  { label: 'Cirugías', value: 84.2, color: 'var(--primary-color)' },
  { label: 'Emergencias', value: 92.7, color: 'var(--primary-color)' },
  { label: 'Revisiones', value: 88.5, color: 'var(--primary-color)' },
  { label: 'Controles', value: 91.3, color: 'var(--primary-color)' },
  { label: 'Terapias', value: 94.8, color: 'var(--primary-color)' },
];

export default function StatsCard() {
  const maxValue = Math.max(...statsData.map(s => s.value));

  return (
    <div className={styles.statsCard}>
      <div className={styles.header}>
        <h3 className={styles.title}>Rendimiento</h3>
        <select className={styles.periodSelector}>
          <option>Diciembre</option>
          <option>Noviembre</option>
          <option>Octubre</option>
        </select>
      </div>

      <div className={styles.bestScore}>
        <div className={styles.scoreLabel}>Mejor desempeño:</div>
        <div className={styles.scoreValue}>
          95.4 <span className={styles.scoreSubtext}>Consultas generales</span>
        </div>
        <button className={styles.allLessonsBtn}>Ver todas</button>
      </div>

      <div className={styles.chartContainer}>
        {statsData.map((stat, index) => (
          <div key={index} className={styles.barWrapper}>
            <div className={styles.barContainer}>
              <div
                className={styles.bar}
                style={{
                  height: `${(stat.value / maxValue) * 100}%`,
                  background: stat.color,
                }}
              >
                <div className={styles.barValue}>{stat.value}</div>
              </div>
            </div>
            <div className={styles.barLabel}>{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
