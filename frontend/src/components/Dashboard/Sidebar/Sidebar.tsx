'use client';

import { useRouter, usePathname } from 'next/navigation';
import authService from '@/services/auth.service';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const usuario = authService.getUsuario();

  const handleLogout = async () => {
    await authService.logout();
    router.push('/login');
  };

  const menuItems = [
    { icon: '📊', label: 'Dashboard', path: '/dashboard' },
    { icon: '🏥', label: 'Establecimientos', path: '/dashboard/establecimientos' },
    { icon: '🚪', label: 'Salas', path: '/dashboard/salas' },
    { icon: '👥', label: 'Pacientes', path: '/dashboard/pacientes' },
    { icon: '🩺', label: 'Citas', path: '/dashboard/citas' },
    { icon: '📋', label: 'Consultas', path: '/dashboard/consultas' },
    { icon: '🔑', label: 'Roles', path: '/dashboard/roles' },
    { icon: '👤', label: 'Usuarios', path: '/dashboard/usuarios' },
    { icon: '📄', label: 'Reportes', path: '/dashboard/reportes' },
    { icon: '⚙️', label: 'Configuración', path: '/dashboard/configuracion' },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarContent}>
        {/* Logo y Usuario */}
        <div className={styles.userSection}>
          <div className={styles.logo}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 50 50"
              width="40"
              height="40"
            >
              <circle cx="25" cy="25" r="22" fill="var(--primary-color)" />
              <path
                d="M25 12 L25 38 M12 25 L38 25"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className={styles.userName}>
            <div className={styles.userAvatar}>
              {usuario?.nombre?.charAt(0) || 'U'}
            </div>
            <div className={styles.userInfo}>
              <p className={styles.name}>{usuario?.nombre || 'Usuario'}</p>
              <p className={styles.role}>{usuario?.rol || 'Rol'}</p>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <nav className={styles.menu}>
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => router.push(item.path)}
              className={`${styles.menuItem} ${
                pathname === item.path ? styles.active : ''
              }`}
            >
              <span className={styles.icon}>{item.icon}</span>
              <span className={styles.label}>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Logout Button */}
      <button onClick={handleLogout} className={styles.logoutBtn}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16 17 21 12 16 7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
        <span>Cerrar Sesión</span>
      </button>
    </aside>
  );
}
