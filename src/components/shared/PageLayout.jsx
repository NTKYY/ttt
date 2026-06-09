import React from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function PageLayout({ children, title, subtitle }) {
  const location = useLocation();
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-main">
        <Header title={title} subtitle={subtitle} />
        <div key={location.pathname} className="app-content page-transition">
          {children}
        </div>
      </div>
    </div>
  );
}
