'use client';

import styles from './ProgressCards.module.css';

interface ProgressData {
  label: string;
  percentage: number;
  color: string;
}

const progressData: ProgressData[] = [
  { label: 'Consultas completadas', percentage: 92, color: 'var(--primary-color)' },
  { label: 'Tratamientos activos', percentage: 83, color: 'var(--success-color)' },
  { label: 'Seguimientos', percentage: 78, color: 'var(--warning-color)' },
  { label: 'Cirugías programadas', percentage: 87, color: 'var(--error-color)' },
  { label: 'Estudios solicitados', percentage: 96, color: '#9b59b6' },
  { label: 'Recetas emitidas', percentage: 89, color: '#3498db' },
];

export default function ProgressCards() {
  return (
    <div className={styles.progressSection}>
      <div className={styles.header}>
        <h3 className={styles.title}>Mi Gestión</h3>
        <select className={styles.periodSelector}>
          <option>Diciembre</option>
          <option>Noviembre</option>
          <option>Octubre</option>
        </select>
      </div>
      
      <div className={styles.cardsGrid}>
        {progressData.map((item, index) => (
          <div key={index} className={styles.progressCard}>
            <div className={styles.circleContainer}>
              <svg className={styles.circleSvg} viewBox="0 0 120 120">
                <circle
                  className={styles.circleBackground}
                  cx="60"
                  cy="60"
                  r="52"
                />
                <circle
                  className={styles.circleProgress}
                  cx="60"
                  cy="60"
                  r="52"
                  style={{
                    stroke: item.color,
                    strokeDashoffset: `${326 - (326 * item.percentage) / 100}`,
                  }}
                />
                <text
                  x="60"
                  y="60"
                  className={styles.percentageText}
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {item.percentage}%
                </text>
              </svg>
            </div>
            <div className={styles.label}>{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
