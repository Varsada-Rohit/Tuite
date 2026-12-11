'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-provider';
import { useFeatureFlags } from '@/hooks/useFeatureFlags';
import type { FeatureName } from '@tuite/shared-types';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: '📊' },
  { label: 'Institute', href: '/dashboard/institute', icon: '🏫' },
  { label: 'Batches', href: '/dashboard/batches', icon: '📚' },
  { label: 'Staff', href: '/dashboard/staff', icon: '👩‍🏫' },
  { label: 'Students', href: '/dashboard/students', icon: '🎓' },
  { label: 'Leaves', href: '/dashboard/leaves', icon: '📋' },
  { label: 'Notes', href: '/dashboard/notes', icon: '📝', feature: 'NOTES' as FeatureName },
  { label: 'Videos', href: '/dashboard/videos', icon: '🎥', feature: 'VIDEO_LECTURES' as FeatureName },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const { tenant } = useTheme();
  const { hasFeature } = useFeatureFlags();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div
          style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--tuite-gray-200)',
            borderTopColor: 'var(--tuite-color-primary)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }}
        />
      </div>
    );
  }

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.feature || hasFeature(item.feature),
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile sidebar overlay */}
      <div
        className={`sidebar-overlay${isSidebarOpen ? ' sidebar-open' : ''}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside
        className={`dashboard-sidebar${isSidebarOpen ? ' sidebar-open' : ''}`}
        style={{
          width: '260px',
          backgroundColor: 'var(--tuite-white)',
          color: 'var(--tuite-text)',
          borderRight: '1px solid var(--tuite-border)',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
        }}
      >
        {/* Sidebar Header */}
        <div
          style={{
            padding: 'var(--tuite-space-lg)',
            borderBottom: '1px solid var(--tuite-border)',
          }}
        >
          {tenant?.logoUrl ? (
            <img
              src={tenant.logoUrl}
              alt={tenant.name}
              style={{ maxHeight: '36px', marginBottom: '8px' }}
            />
          ) : (
            <div
              style={{
                fontFamily: 'var(--tuite-font-display)',
                fontSize: '20px',
                fontWeight: 700,
                color: 'var(--tuite-text)',
              }}
            >
              {tenant?.name || 'Tuite'}
            </div>
          )}
          <div style={{ fontSize: '12px', color: 'var(--tuite-text-muted)', marginTop: '4px' }}>
            Admin Dashboard
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: 'var(--tuite-space-md)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {visibleNavItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setIsSidebarOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: 'var(--tuite-radius-md)',
                  fontSize: '14px',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'var(--tuite-color-primary-dark)' : 'var(--tuite-text-muted)',
                  backgroundColor: isActive ? 'var(--tuite-color-primary-light)' : 'transparent',
                  textDecoration: 'none',
                  transition: 'all var(--tuite-transition-fast)',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'var(--tuite-surface)';
                    e.currentTarget.style.color = 'var(--tuite-text)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = 'var(--tuite-text-muted)';
                  }
                }}
              >
                <span style={{ fontSize: '18px' }}>{item.icon}</span>
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* User Footer */}
        <div
          style={{
            padding: 'var(--tuite-space-md) var(--tuite-space-lg)',
            borderTop: '1px solid var(--tuite-border)',
          }}
        >
          <div style={{ fontSize: '13px', color: 'var(--tuite-text)', fontWeight: 500, marginBottom: '4px' }}>
            {user?.fullName || 'User'}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--tuite-text-muted)', marginBottom: '12px' }}>
            {user?.role}
          </div>
          <button
            onClick={() => { logout(); router.replace('/login'); }}
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--tuite-text-muted)',
              backgroundColor: 'transparent',
              border: '1px solid var(--tuite-border)',
              borderRadius: 'var(--tuite-radius-full)',
              cursor: 'pointer',
              transition: 'all var(--tuite-transition-fast)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--tuite-surface)';
              e.currentTarget.style.color = 'var(--tuite-text)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--tuite-text-muted)';
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, overflow: 'auto', minWidth: 0 }}>
        {/* Top Bar */}
        <header
          className="dashboard-topbar"
          style={{
            padding: 'var(--tuite-space-md) var(--tuite-space-xl)',
            backgroundColor: 'var(--tuite-white)',
            borderBottom: '1px solid var(--tuite-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <button
            className="mobile-menu-btn"
            onClick={() => setIsSidebarOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            ☰
          </button>
          <h1
            style={{
              fontSize: '20px',
              fontWeight: 700,
              fontFamily: 'var(--tuite-font-display)',
              color: 'var(--tuite-gray-900)',
              margin: 0,
            }}
          >
            {visibleNavItems.find((i) => i.href === pathname)?.label || 'Dashboard'}
          </h1>
        </header>

        {/* Page Content */}
        <div
          className="dashboard-content"
          style={{
            padding: 'var(--tuite-space-xl)',
            animation: 'fadeIn 0.3s ease',
          }}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
