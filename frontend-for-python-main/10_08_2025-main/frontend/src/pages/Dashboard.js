import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Package, 
  Users, 
  DollarSign,
  Truck,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { apiService } from '../utils/api';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, ordersResponse] = await Promise.all([
        apiService.getStats(),
        apiService.getOrders({ limit: 5 })
      ]);
      
      setStats(statsResponse.data);
      setRecentOrders(ordersResponse.data);
    } catch (err) {
      setError('Ошибка загрузки данных');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      new: { color: 'bg-blue-100 text-blue-800', text: 'Новый', icon: Clock },
      confirmed: { color: 'bg-yellow-100 text-yellow-800', text: 'Подтвержден', icon: Clock },
      in_progress: { color: 'bg-purple-100 text-purple-800', text: 'В работе', icon: Truck },
      done: { color: 'bg-green-100 text-green-800', text: 'Выполнен', icon: CheckCircle },
      cancelled: { color: 'bg-red-100 text-red-800', text: 'Отменен', icon: XCircle }
    };
    
    const config = statusConfig[status] || statusConfig.new;
    const IconComponent = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <IconComponent className="w-3 h-3 mr-1" />
        {config.text}
      </span>
    );
  };

  const getVehicleIcon = (type) => {
    switch (type) {
      case 'gazelle': return '🚐';
      case 'truck': return '🚚';
      case 'minivan': return '🚙';
      default: return '🚛';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-danger-50 border border-danger-200 rounded-md p-4">
        <div className="flex">
          <XCircle className="h-5 w-5 text-danger-400" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-danger-800">Ошибка</h3>
            <div className="mt-2 text-sm text-danger-700">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Панель управления</h1>
        <p className="mt-1 text-sm text-gray-500">
          Обзор системы управления грузоперевозками MoversSPB
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Package className="h-6 w-6 text-gray-400" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Всего заказов
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {stats?.total_orders || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-6 w-6 text-gray-400" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Общая выручка
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {stats?.total_revenue?.toLocaleString('ru-RU') || 0} ₽
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-6 w-6 text-success-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Выполнено
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {stats?.by_status?.done || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-6 w-6 text-warning-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  В работе
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {(stats?.by_status?.new || 0) + (stats?.by_status?.confirmed || 0) + (stats?.by_status?.in_progress || 0)}
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Status breakdown */}
      {stats?.by_status && (
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Статистика по статусам</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.by_status.new || 0}</div>
              <div className="text-sm text-gray-500">Новые</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.by_status.confirmed || 0}</div>
              <div className="text-sm text-gray-500">Подтверждены</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.by_status.in_progress || 0}</div>
              <div className="text-sm text-gray-500">В работе</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.by_status.done || 0}</div>
              <div className="text-sm text-gray-500">Выполнены</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{stats.by_status.cancelled || 0}</div>
              <div className="text-sm text-gray-500">Отменены</div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Последние заказы</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {recentOrders.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              Заказов пока нет
            </div>
          ) : (
            recentOrders.map((order) => (
              <div key={order.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{getVehicleIcon(order.vehicle_type)}</span>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          Заказ #{order.id.slice(0, 8)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.pickup_address} → {order.dropoff_address}
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                      <span>📏 {order.distance_km} км</span>
                      <span>👷 {order.helpers} грузчиков</span>
                      <span>💰 {order.price_rub.toLocaleString('ru-RU')} ₽</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    {getStatusBadge(order.status)}
                    <div className="text-xs text-gray-500">
                      {format(new Date(order.created_at), 'dd MMM HH:mm', { locale: ru })}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;