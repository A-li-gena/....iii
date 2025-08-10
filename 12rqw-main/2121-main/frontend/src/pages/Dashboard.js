import React, { useState, useEffect } from 'react';
import { apiService } from '../utils/api';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await apiService.getStatsSummary();
      setStats(data);
    } catch (err) {
      setError('Ошибка загрузки статистики');
      console.error('Error loading stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <div>Загрузка...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', color: '#ef4444', padding: '40px' }}>
        {error}
      </div>
    );
  }

  const StatCard = ({ title, value, icon, color = '#3b82f6' }) => (
    <div style={{
      backgroundColor: 'white',
      padding: '24px',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>{title}</p>
          <p style={{ margin: '8px 0 0 0', fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>
            {value}
          </p>
        </div>
        <div style={{ fontSize: '2rem', color }}>
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: 0, fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937' }}>
          Дашборд
        </h1>
        <p style={{ margin: '8px 0 0 0', color: '#6b7280' }}>
          Обзор системы работников
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: '24px',
        marginBottom: '32px'
      }}>
        <StatCard
          title="Всего заданий"
          value={stats?.total_tasks || 0}
          icon="📋"
          color="#3b82f6"
        />
        <StatCard
          title="Общий доход"
          value={`${stats?.total_revenue || 0} ₽`}
          icon="💰"
          color="#10b981"
        />
        <StatCard
          title="Всего пользователей"
          value={stats?.total_users || 0}
          icon="👥"
          color="#f59e0b"
        />
        <StatCard
          title="Исполнители"
          value={stats?.workers_count || 0}
          icon="🔧"
          color="#8b5cf6"
        />
      </div>

      {/* Status Breakdown */}
      {stats?.by_status && (
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <h2 style={{ margin: '0 0 24px 0', fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937' }}>
            Статусы заданий
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {Object.entries(stats.by_status).map(([status, count]) => {
              const statusLabels = {
                draft: 'Черновики',
                pending: 'На модерации',
                approved: 'Одобрены',
                published: 'Опубликованы',
                in_progress: 'В работе',
                completed: 'Выполнены',
                cancelled: 'Отменены',
                urgent: 'Срочные'
              };

              const statusColors = {
                draft: '#6b7280',
                pending: '#f59e0b',
                approved: '#3b82f6',
                published: '#10b981',
                in_progress: '#8b5cf6',
                completed: '#059669',
                cancelled: '#ef4444',
                urgent: '#dc2626'
              };

              return (
                <div key={status} style={{
                  padding: '16px',
                  borderRadius: '6px',
                  backgroundColor: '#f9fafb',
                  border: `2px solid ${statusColors[status] || '#6b7280'}20`
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      {statusLabels[status] || status}
                    </span>
                    <span style={{ 
                      fontSize: '1.25rem', 
                      fontWeight: 'bold', 
                      color: statusColors[status] || '#6b7280' 
                    }}>
                      {count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;