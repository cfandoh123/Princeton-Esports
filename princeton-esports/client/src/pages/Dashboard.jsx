import React, { useEffect, useState } from 'react';
import useAuthStore from '../stores/authStore';
import StatsBar from '../components/dashboard/StatsBar';
import OnlineNowPanel from '../components/dashboard/OnlineNowPanel';
import LeaderboardPreview from '../components/dashboard/LeaderboardPreview';
import UpcomingTournaments from '../components/dashboard/UpcomingTournaments';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuthStore();

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, <span className="accent">{user?.display_name || user?.netid}</span></h1>
        <p className="dashboard-subtitle">Here's what's happening in the Princeton gaming community.</p>
      </div>

      <StatsBar />

      <div className="dashboard-grid">
        <div className="dashboard-col">
          <OnlineNowPanel />
        </div>
        <div className="dashboard-col dashboard-col-wide">
          <LeaderboardPreview />
        </div>
        <div className="dashboard-col">
          <UpcomingTournaments />
        </div>
      </div>
    </div>
  );
}
