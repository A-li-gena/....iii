import React, { useState, useEffect } from 'react';
import { apiService } from '../utils/api';

function Settings() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      setLoading(true);
      const response = await apiService.getHealth();
      setHealth(response.data);
      setError(null);
    } catch (err) {
      setError('Ошибка проверки состояния системы');
      console.error('Health check error:', err);
    } finally {
      setLoading(false);
    }
  };

  const StatusIcon = ({ status }) => (
    <span style={{ fontSize: '1.25rem' }}>
      {status ? '✅' : '❌'}
    </span>
  );

  const StatusText = ({ status }) => (
    <span style={{ 
      fontWeight: '500',
      color: status ? '#059669' : '#dc2626'
    }}>
      {status ? 'Работает' : 'Недоступно'}
    </span>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937' }}>
            Настройки
          </h1>
          <p style={{ margin: '8px 0 0 0', color: '#6b7280' }}>
            Конфигурация и мониторинг системы
          </p>
        </div>
        <button
          onClick={checkHealth}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '0.875rem',
            fontWeight: '500'
          }}
        >
          <span style={{ 
            display: 'inline-block',
            animation: loading ? 'spin 1s linear infinite' : 'none'
          }}>
            🔄
          </span>
          <span>Проверить</span>
        </button>
      </div>

      {/* Health Status */}
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <span style={{ fontSize: '1.5rem' }}>⚙️</span>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937' }}>
            Состояние системы
          </h2>
        </div>

        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 0' }}>
            <div style={{
              width: '32px',
              height: '32px',
              border: '2px solid #e5e7eb',
              borderTopColor: '#3b82f6',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
          </div>
        ) : error ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '6px'
          }}>
            <span style={{ fontSize: '1.25rem' }}>⚠️</span>
            <span style={{ color: '#dc2626' }}>{error}</span>
          </div>
        ) : health ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Backend Status */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px',
              backgroundColor: '#f9fafb',
              borderRadius: '6px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '1.25rem' }}>🖥️</span>
                <div>
                  <div style={{ fontWeight: '500', color: '#1f2937' }}>Backend API</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>FastAPI сервер</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <StatusIcon status={health.ok} />
                <StatusText status={health.ok} />
              </div>
            </div>

            {/* Database Status */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px',
              backgroundColor: '#f9fafb',
              borderRadius: '6px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '1.25rem' }}>🗄️</span>
                <div>
                  <div style={{ fontWeight: '500', color: '#1f2937' }}>База данных</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>MongoDB</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <StatusIcon status={health.db_connected} />
                <StatusText status={health.db_connected} />
              </div>
            </div>

            {/* Bot Status */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px',
              backgroundColor: '#f9fafb',
              borderRadius: '6px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '1.25rem' }}>🤖</span>
                <div>
                  <div style={{ fontWeight: '500', color: '#1f2937' }}>Telegram Bot</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>@moverspb_bot</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <StatusIcon status={health.ok} />
                <span style={{ fontWeight: '500', color: '#059669' }}>Активен</span>
              </div>
            </div>

            {/* System Info */}
            <div style={{
              marginTop: '24px',
              padding: '16px',
              backgroundColor: '#f9fafb',
              borderRadius: '6px'
            }}>
              <h3 style={{ margin: '0 0 8px 0', fontWeight: '500', color: '#1f2937' }}>
                Информация о системе
              </h3>
              <div style={{ fontSize: '0.875rem', color: '#6b7280', lineHeight: '1.5' }}>
                <div>Сервис: {health.service}</div>
                <div>Время проверки: {new Date(health.time).toLocaleString('ru-RU')}</div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Configuration */}
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        marginBottom: '24px'
      }}>
        <h2 style={{ margin: '0 0 24px 0', fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937' }}>
          Конфигурация
        </h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Bot Settings */}
          <div>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '1rem', fontWeight: '500', color: '#1f2937' }}>
              Настройки бота
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                backgroundColor: '#f9fafb',
                borderRadius: '6px'
              }}>
                <div>
                  <div style={{ fontWeight: '500', color: '#1f2937' }}>Токен бота</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Конфиденциальный токен Telegram</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>✅</span>
                  <span style={{ fontSize: '0.875rem', color: '#059669' }}>Настроен</span>
                </div>
              </div>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                backgroundColor: '#f9fafb',
                borderRadius: '6px'
              }}>
                <div>
                  <div style={{ fontWeight: '500', color: '#1f2937' }}>Webhook</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Режим получения обновлений</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🤖</span>
                  <span style={{ fontSize: '0.875rem', color: '#3b82f6' }}>Polling</span>
                </div>
              </div>
            </div>
          </div>

          {/* API Settings */}
          <div>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '1rem', fontWeight: '500', color: '#1f2937' }}>
              Настройки API
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                backgroundColor: '#f9fafb',
                borderRadius: '6px'
              }}>
                <div>
                  <div style={{ fontWeight: '500', color: '#1f2937' }}>CORS</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Разрешения для кросс-доменных запросов</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>✅</span>
                  <span style={{ fontSize: '0.875rem', color: '#059669' }}>Включен</span>
                </div>
              </div>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                backgroundColor: '#f9fafb',
                borderRadius: '6px'
              }}>
                <div>
                  <div style={{ fontWeight: '500', color: '#1f2937' }}>Автодокументация</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Swagger UI для API</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>✅</span>
                  <span style={{ fontSize: '0.875rem', color: '#059669' }}>Доступна</span>
                </div>
              </div>
            </div>
          </div>

          {/* Database Settings */}
          <div>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '1rem', fontWeight: '500', color: '#1f2937' }}>
              Настройки базы данных
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                backgroundColor: '#f9fafb',
                borderRadius: '6px'
              }}>
                <div>
                  <div style={{ fontWeight: '500', color: '#1f2937' }}>Подключение</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>MongoDB async driver</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {health?.db_connected ? (
                    <>
                      <span>✅</span>
                      <span style={{ fontSize: '0.875rem', color: '#059669' }}>Подключено</span>
                    </>
                  ) : (
                    <>
                      <span>❌</span>
                      <span style={{ fontSize: '0.875rem', color: '#dc2626' }}>Отключено</span>
                    </>
                  )}
                </div>
              </div>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                backgroundColor: '#f9fafb',
                borderRadius: '6px'
              }}>
                <div>
                  <div style={{ fontWeight: '500', color: '#1f2937' }}>Индексы</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Оптимизация запросов</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>✅</span>
                  <span style={{ fontSize: '0.875rem', color: '#059669' }}>Настроены</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb'
      }}>
        <h2 style={{ margin: '0 0 24px 0', fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937' }}>
          Действия
        </h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px',
            border: '1px solid #e5e7eb',
            borderRadius: '6px'
          }}>
            <div>
              <div style={{ fontWeight: '500', color: '#1f2937' }}>Перезапуск системы</div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Перезапустить все компоненты</div>
            </div>
            <button style={{
              padding: '8px 16px',
              backgroundColor: '#f59e0b',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}>
              Перезапустить
            </button>
          </div>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px',
            border: '1px solid #e5e7eb',
            borderRadius: '6px'
          }}>
            <div>
              <div style={{ fontWeight: '500', color: '#1f2937' }}>Просмотр логов</div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Системные журналы событий</div>
            </div>
            <button style={{
              padding: '8px 16px',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}>
              Открыть логи
            </button>
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}

export default Settings;