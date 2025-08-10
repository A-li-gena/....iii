import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Database, 
  Bot, 
  CheckCircle, 
  XCircle,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';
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

  const getStatusIcon = (status) => {
    return status ? (
      <CheckCircle className="w-5 h-5 text-success-500" />
    ) : (
      <XCircle className="w-5 h-5 text-danger-500" />
    );
  };

  const getStatusText = (status) => {
    return status ? 'Работает' : 'Недоступно';
  };

  const getStatusColor = (status) => {
    return status ? 'text-success-600' : 'text-danger-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Настройки</h1>
          <p className="mt-1 text-sm text-gray-500">
            Конфигурация и мониторинг системы
          </p>
        </div>
        <button
          onClick={checkHealth}
          disabled={loading}
          className="btn btn-primary flex items-center space-x-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Проверить</span>
        </button>
      </div>

      {/* Health Status */}
      <div className="card p-6">
        <div className="flex items-center space-x-3 mb-6">
          <SettingsIcon className="w-6 h-6 text-gray-400" />
          <h2 className="text-lg font-medium text-gray-900">Состояние системы</h2>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : error ? (
          <div className="flex items-center space-x-3 p-4 bg-danger-50 border border-danger-200 rounded-md">
            <AlertTriangle className="w-5 h-5 text-danger-400" />
            <span className="text-danger-700">{error}</span>
          </div>
        ) : health ? (
          <div className="space-y-4">
            {/* Backend Status */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-md">
              <div className="flex items-center space-x-3">
                <SettingsIcon className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="font-medium text-gray-900">Backend API</div>
                  <div className="text-sm text-gray-500">FastAPI сервер</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {getStatusIcon(health.ok)}
                <span className={`font-medium ${getStatusColor(health.ok)}`}>
                  {getStatusText(health.ok)}
                </span>
              </div>
            </div>

            {/* Database Status */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-md">
              <div className="flex items-center space-x-3">
                <Database className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="font-medium text-gray-900">База данных</div>
                  <div className="text-sm text-gray-500">MongoDB</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {getStatusIcon(health.db_connected)}
                <span className={`font-medium ${getStatusColor(health.db_connected)}`}>
                  {getStatusText(health.db_connected)}
                </span>
              </div>
            </div>

            {/* Bot Status */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-md">
              <div className="flex items-center space-x-3">
                <Bot className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="font-medium text-gray-900">Telegram Bot</div>
                  <div className="text-sm text-gray-500">@moverspb_bot</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {getStatusIcon(health.ok)}
                <span className={`font-medium ${getStatusColor(health.ok)}`}>
                  Активен
                </span>
              </div>
            </div>

            {/* System Info */}
            <div className="mt-6 p-4 bg-gray-50 rounded-md">
              <h3 className="font-medium text-gray-900 mb-2">Информация о системе</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Сервис: {health.service}</div>
                <div>Время проверки: {new Date(health.time).toLocaleString('ru-RU')}</div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Configuration */}
      <div className="card p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-6">Конфигурация</h2>
        
        <div className="space-y-6">
          {/* Bot Settings */}
          <div>
            <h3 className="text-base font-medium text-gray-900 mb-3">Настройки бота</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <div className="font-medium text-gray-900">Токен бота</div>
                  <div className="text-sm text-gray-500">Конфиденциальный токен Telegram</div>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-success-500" />
                  <span className="text-sm text-success-600">Настроен</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <div className="font-medium text-gray-900">Webhook</div>
                  <div className="text-sm text-gray-500">Режим получения обновлений</div>
                </div>
                <div className="flex items-center space-x-2">
                  <Bot className="w-4 h-4 text-primary-500" />
                  <span className="text-sm text-primary-600">Polling</span>
                </div>
              </div>
            </div>
          </div>

          {/* API Settings */}
          <div>
            <h3 className="text-base font-medium text-gray-900 mb-3">Настройки API</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <div className="font-medium text-gray-900">CORS</div>
                  <div className="text-sm text-gray-500">Разрешения для кросс-доменных запросов</div>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-success-500" />
                  <span className="text-sm text-success-600">Включен</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <div className="font-medium text-gray-900">Автодокументация</div>
                  <div className="text-sm text-gray-500">Swagger UI для API</div>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-success-500" />
                  <span className="text-sm text-success-600">Доступна</span>
                </div>
              </div>
            </div>
          </div>

          {/* Database Settings */}
          <div>
            <h3 className="text-base font-medium text-gray-900 mb-3">Настройки базы данных</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <div className="font-medium text-gray-900">Подключение</div>
                  <div className="text-sm text-gray-500">MongoDB async driver</div>
                </div>
                <div className="flex items-center space-x-2">
                  {health?.db_connected ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-success-500" />
                      <span className="text-sm text-success-600">Подключено</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-danger-500" />
                      <span className="text-sm text-danger-600">Отключено</span>
                    </>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <div className="font-medium text-gray-900">Индексы</div>
                  <div className="text-sm text-gray-500">Оптимизация запросов</div>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-success-500" />
                  <span className="text-sm text-success-600">Настроены</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="card p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-6">Действия</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-md">
            <div>
              <div className="font-medium text-gray-900">Перезапуск системы</div>
              <div className="text-sm text-gray-500">Перезапустить все компоненты</div>
            </div>
            <button className="btn btn-warning">
              Перезапустить
            </button>
          </div>
          
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-md">
            <div>
              <div className="font-medium text-gray-900">Просмотр логов</div>
              <div className="text-sm text-gray-500">Системные журналы событий</div>
            </div>
            <button className="btn btn-secondary">
              Открыть логи
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;