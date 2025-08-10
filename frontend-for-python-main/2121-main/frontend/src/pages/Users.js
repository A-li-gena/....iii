import React, { useState, useEffect } from 'react';
import { apiService } from '../utils/api';

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadUsers();
  }, [filter]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? { role: filter } : {};
      const data = await apiService.getUsers(params);
      setUsers(data);
    } catch (err) {
      setError('Ошибка загрузки пользователей');
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  };

  const UserCard = ({ user }) => {
    const roleLabels = {
      worker: 'Исполнитель',
      client: 'Заказчик',
      admin: 'Администратор',
      moderator: 'Модератор'
    };

    const roleColors = {
      worker: '#10b981',
      client: '#3b82f6',
      admin: '#ef4444',
      moderator: '#f59e0b'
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: '#f3f4f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem'
            }}>
              {user.role === 'worker' ? '🔧' :
               user.role === 'client' ? '👤' :
               user.role === 'admin' ? '👑' : '⚙️'}
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 'bold', color: '#1f2937' }}>
                {user.first_name || 'Безымянный'} {user.last_name || ''}
              </h3>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.875rem', color: '#6b7280' }}>
                @{user.username || 'no_username'}
              </p>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              padding: '4px 12px',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              backgroundColor: `${roleColors[user.role] || '#6b7280'}20`,
              color: roleColors[user.role] || '#6b7280'
            }}>
              {roleLabels[user.role] || user.role}
            </span>
            
            {user.is_verified && (
              <span style={{
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '0.75rem',
                backgroundColor: '#10b98120',
                color: '#059669'
              }}>
                ✓ Верифицирован
              </span>
            )}
            
            {!user.is_active && (
              <span style={{
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '0.75rem',
                backgroundColor: '#ef444420',
                color: '#dc2626'
              }}>
                Неактивен
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: '600' }}>TELEGRAM ID</span>
            <div style={{ fontSize: '0.875rem', color: '#374151' }}>{user.tg_chat_id}</div>
          </div>
          
          {user.phone && (
            <div>
              <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: '600' }}>ТЕЛЕФОН</span>
              <div style={{ fontSize: '0.875rem', color: '#374151' }}>{user.phone}</div>
            </div>
          )}
          
          <div>
            <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: '600' }}>РЕГИСТРАЦИЯ</span>
            <div style={{ fontSize: '0.875rem', color: '#374151' }}>
              {new Date(user.created_at).toLocaleDateString('ru-RU')}
            </div>
          </div>
        </div>

        {/* Worker Profile */}
        {user.role === 'worker' && user.worker_profile && (
          <div style={{ 
            paddingTop: '16px', 
            borderTop: '1px solid #f3f4f6' 
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: '600' }}>РЕЙТИНГ</span>
                <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                  ⭐ {user.worker_profile.rating.toFixed(1)}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: '600' }}>ВЫПОЛНЕНО</span>
                <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                  {user.worker_profile.completed_tasks} задач
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: '600' }}>ОТМЕНЕНО</span>
                <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                  {user.worker_profile.cancelled_tasks} задач
                </div>
              </div>
            </div>
            
            {user.worker_profile.worker_types?.length > 0 && (
              <div style={{ marginTop: '12px' }}>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: '600' }}>СПЕЦИАЛИЗАЦИИ</span>
                <div style={{ marginTop: '4px' }}>
                  {user.worker_profile.worker_types.map((type, idx) => (
                    <span key={idx} style={{
                      display: 'inline-block',
                      margin: '2px 8px 2px 0',
                      padding: '2px 8px',
                      backgroundColor: '#f3f4f6',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      color: '#374151'
                    }}>
                      {type === 'loader' ? 'Грузчик' :
                       type === 'driver' ? 'Водитель' :
                       type === 'rigger' ? 'Такелажник' :
                       type === 'cleaner' ? 'Уборщик' : 'Разнорабочий'}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {user.worker_profile.on_vacation && (
              <div style={{ 
                marginTop: '12px',
                padding: '8px 12px',
                backgroundColor: '#fef3c7',
                borderRadius: '6px',
                fontSize: '0.875rem',
                color: '#92400e'
              }}>
                🏖️ В отпуске до {user.worker_profile.vacation_end ? 
                  new Date(user.worker_profile.vacation_end).toLocaleDateString('ru-RU') : 'не указано'}
              </div>
            )}
          </div>
        )}

        {/* Client Profile */}
        {user.role === 'client' && user.client_profile && (
          <div style={{ 
            paddingTop: '16px', 
            borderTop: '1px solid #f3f4f6' 
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
              {user.client_profile.company_name && (
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: '600' }}>КОМПАНИЯ</span>
                  <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                    {user.client_profile.company_name}
                  </div>
                </div>
              )}
              <div>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: '600' }}>РЕЙТИНГ</span>
                <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                  ⭐ {user.client_profile.rating.toFixed(1)}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: '600' }}>ЗАКАЗОВ</span>
                <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                  {user.client_profile.total_orders}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: '600' }}>ПОТРАЧЕНО</span>
                <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                  {user.client_profile.total_spent.toLocaleString('ru-RU')} ₽
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937' }}>
            Пользователи
          </h1>
          <p style={{ margin: '8px 0 0 0', color: '#6b7280' }}>
            Управление пользователями системы
          </p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { value: 'all', label: 'Все' },
            { value: 'worker', label: 'Исполнители' },
            { value: 'client', label: 'Заказчики' },
            { value: 'admin', label: 'Админы' },
            { value: 'moderator', label: 'Модераторы' }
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

      {/* Users List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <div>Загрузка пользователей...</div>
        </div>
      ) : error ? (
        <div style={{ textAlign: 'center', color: '#ef4444', padding: '40px' }}>
          {error}
        </div>
      ) : users.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>👥</div>
          <h3 style={{ margin: '0 0 8px 0', color: '#374151' }}>Пользователи не найдены</h3>
          <p style={{ margin: 0, color: '#6b7280' }}>
            {filter === 'all' ? 'В системе пока нет пользователей' : `Нет пользователей с ролью "${filter}"`}
          </p>
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: '16px', color: '#6b7280', fontSize: '0.875rem' }}>
            Найдено пользователей: {users.length}
          </div>
          {users.map(user => (
            <UserCard key={user.id} user={user} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Users;