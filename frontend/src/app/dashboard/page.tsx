'use client';

import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import WelcomeCard from '@/components/Dashboard/WelcomeCard/WelcomeCard';
import StatsCard from '@/components/Dashboard/StatsCard/StatsCard';
import ProgressCards from '@/components/Dashboard/ProgressCards/ProgressCards';
import CalendarWidget from '@/components/Dashboard/CalendarWidget/CalendarWidget';
import UpcomingEvents from '@/components/Dashboard/UpcomingEvents/UpcomingEvents';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  return (
    <div className={styles.dashboardLayout}>
      <Sidebar />
      
      <div className={styles.mainContent}>
        <DashboardHeader />
        
        <div className={styles.contentArea}>
          {/* Welcome Card */}
          <div className={styles.welcomeSection}>
            <WelcomeCard />
          </div>

          {/* Main Grid */}
          <div className={styles.gridLayout}>
            {/* Left Column */}
            <div className={styles.leftColumn}>
              {/* Performance Stats */}
              <div className={styles.statsSection}>
                <StatsCard />
              </div>

              {/* Progress Cards */}
              <div className={styles.progressSection}>
                <ProgressCards />
              </div>
            </div>

            {/* Right Column */}
            <div className={styles.rightColumn}>
              {/* Calendar */}
              <div className={styles.calendarSection}>
                <CalendarWidget />
              </div>

              {/* Upcoming Events */}
              <div className={styles.eventsSection}>
                <UpcomingEvents />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
