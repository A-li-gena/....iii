import React, { useState, useEffect } from 'react';
import { apiService } from '../utils/api';

function Orders() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadTasks();
  }, [filter]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? { status: filter } : {};
      const data = await apiService.getTasks(params);
      setTasks(data);
    } catch (err) {
      setError('Ошибка загрузки заданий');
      console.error('Error loading tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const TaskCard = ({ task }) => {
    const statusLabels = {
      draft: 'Черновик',
      pending: 'На модерации',
      approved: 'Одобрено',
      published: 'Опубликовано',
      in_progress: 'В работе',
      completed: 'Выполнено',
      cancelled: 'Отменено',
      urgent: 'Срочное'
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
      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 'bold', color: '#1f2937' }}>
            {task.title}
          </h3>
          <span style={{
            padding: '4px 12px',
            borderRadius: '9999px',
            fontSize: '0.75rem',
            fontWeight: 'bold',
            backgroundColor: `${statusColors[task.status] || '#6b7280'}20`,
            color: statusColors[task.status] || '#6b7280'
          }}>
            {statusLabels[task.status] || task.status}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📍</span>
            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>{task.location}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📅</span>
            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
              {new Date(task.start_datetime).toLocaleString('ru-RU')}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>⏰</span>
            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>{task.duration_hours} часов</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>💰</span>
            <span style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: '600' }}>{task.client_price} ₽</span>
          </div>
        </div>

        {task.requirements?.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <strong style={{ fontSize: '0.875rem', color: '#374151' }}>Требования:</strong>
            <div style={{ marginTop: '4px' }}>
              {task.requirements.map((req, idx) => (
                <span key={idx} style={{
                  display: 'inline-block',
                  margin: '2px 8px 2px 0',
                  padding: '2px 8px',
                  backgroundColor: '#f3f4f6',
                  borderRadius: '4px',
                  fontSize: '0.75rem',
                  color: '#374151'
                }}>
                  {req.count} {req.worker_type === 'loader' ? 'грузчик' : 
                    req.worker_type === 'driver' ? 'водитель' : 
                    req.worker_type === 'rigger' ? 'такелажник' : 
                    req.worker_type === 'cleaner' ? 'уборщик' : 'разнорабочий'}
                </span>
              ))}
            </div>
          </div>
        )}

        <div style={{ 
          paddingTop: '16px', 
          borderTop: '1px solid #f3f4f6',
          fontSize: '0.875rem',
          color: '#374151',
          lineHeight: '1.5'
        }}>
          {task.description}
        </div>

        <div style={{ 
          marginTop: '16px', 
          display: 'flex', 
          gap: '8px', 
          fontSize: '0.75rem', 
          color: '#9ca3af' 
        }}>
          <span>ID: {task.id}</span>
          <span>•</span>
          <span>Создано: {new Date(task.created_at).toLocaleDateString('ru-RU')}</span>
          <span>•</span>
          <span>Откликов: {task.applications_count}</span>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937' }}>
            Задания
          </h1>
          <p style={{ margin: '8px 0 0 0', color: '#6b7280' }}>
            Управление всеми заданиями в системе
          </p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { value: 'all', label: 'Все' },
            { value: 'pending', label: 'На модерации' },
            { value: 'published', label: 'Опубликованные' },
            { value: 'in_progress', label: 'В работе' },
            { value: 'completed', label: 'Выполненные' }
          ].map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              style={{
                padding: '8px 16px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                backgroundColor: filter === value ? '#3b82f6' : 'white',
                color: filter === value ? 'white' : '#374151',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <div>Загрузка заданий...</div>
        </div>
      ) : error ? (
        <div style={{ textAlign: 'center', color: '#ef4444', padding: '40px' }}>
          {error}
        </div>
      ) : tasks.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📋</div>
          <h3 style={{ margin: '0 0 8px 0', color: '#374151' }}>Заданий не найдено</h3>
          <p style={{ margin: 0, color: '#6b7280' }}>
            {filter === 'all' ? 'В системе пока нет заданий' : `Нет заданий со статусом "${filter}"`}
          </p>
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: '16px', color: '#6b7280', fontSize: '0.875rem' }}>
            Найдено заданий: {tasks.length}
          </div>
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;