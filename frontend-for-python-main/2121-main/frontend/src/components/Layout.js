import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Layout({ children }) {
  const location = useLocation();

  const navigation = [
    { name: 'Дашборд', href: '/', icon: '📊' },
    { name: 'Задания', href: '/orders', icon: '📋' },
    { name: 'Модерация', href: '/moderation', icon: '🔍' },
    { name: 'Пользователи', href: '/users', icon: '👥' },
    { name: 'Настройки', href: '/settings', icon: '⚙️' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <div style={{ 
        width: '250px', 
        backgroundColor: '#1f2937', 
        padding: '20px',
        color: 'white'
      }}>
        <div style={{ marginBottom: '30px' }}>
          <h2 style={{ margin: 0, color: '#3b82f6' }}>Workers System</h2>
          <p style={{ margin: '5px 0 0 0', fontSize: '0.875rem', color: '#9ca3af' }}>
            Админ панель
          </p>
        </div>
        
        <nav>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {navigation.map((item) => (
              <li key={item.name} style={{ marginBottom: '8px' }}>
                <Link
                  to={item.href}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    color: location.pathname === item.href ? '#3b82f6' : '#d1d5db',
                    backgroundColor: location.pathname === item.href ? '#1e40af20' : 'transparent',
                    transition: 'all 0.2s'
                  }}
                >
                  <span style={{ marginRight: '12px', fontSize: '1.2em' }}>
                    {item.icon}
                  </span>
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, backgroundColor: '#f9fafb' }}>
        <main style={{ padding: '24px' }}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout;