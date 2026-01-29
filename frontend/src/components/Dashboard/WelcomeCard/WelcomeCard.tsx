'use client';

import authService from '@/services/auth.service';
import styles from './WelcomeCard.module.css';

export default function WelcomeCard() {
  const usuario = authService.getUsuario();

  return (
    <div className={styles.welcomeCard}>
      <div className={styles.content}>
        <h2 className={styles.title}>
          ¡Hola {usuario?.nombre?.split(' ')[0] || 'Usuario'}!
        </h2>
        <p className={styles.subtitle}>
          Tienes <strong>3 nuevas tareas</strong> para hoy. ¡Sigue así!
        </p>
        <button className={styles.reviewBtn}>Revisar todas</button>
      </div>
      <div className={styles.illustration}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 300 250"
          className={styles.illustrationSvg}
        >
          {/* Desk */}
          <rect x="50" y="180" width="200" height="10" fill="var(--primary-color)" opacity="0.3"/>
          <rect x="40" y="190" width="220" height="15" fill="var(--primary-color)" opacity="0.2"/>
          
          {/* Computer */}
          <rect x="90" y="130" width="120" height="80" rx="5" fill="var(--primary-color)" opacity="0.4"/>
          <rect x="95" y="135" width="110" height="65" rx="3" fill="var(--bg-primary)"/>
          
          {/* Person */}
          <circle cx="150" cy="100" r="25" fill="var(--primary-color)"/>
          <path d="M150 125 L150 160 M150 140 L130 155 M150 140 L170 155" 
                stroke="var(--primary-color)" 
                strokeWidth="8" 
                strokeLinecap="round"/>
          
          {/* Medical symbols */}
          <circle cx="230" cy="80" r="15" fill="var(--success-color)" opacity="0.3"/>
          <path d="M230 70 L230 90 M220 80 L240 80" 
                stroke="var(--success-color)" 
                strokeWidth="3" 
                strokeLinecap="round"/>
        </svg>
      </div>
    </div>
  );
}
