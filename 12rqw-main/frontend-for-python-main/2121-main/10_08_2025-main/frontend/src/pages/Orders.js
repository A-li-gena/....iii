import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Eye, 
  Edit,
  Truck,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw
} from 'lucide-react';
import { apiService } from '../utils/api';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await apiService.getOrders({ limit: 100 });
      setOrders(response.data);
    } catch (err) {
      setError('Ошибка загрузки заказов');
      console.error('Orders error:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await apiService.updateOrder(orderId, { status: newStatus });
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
      setSelectedOrder(null);
    } catch (err) {
      console.error('Update order error:', err);
      alert('Ошибка обновления статуса заказа');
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

  const getVehicleName = (type) => {
    switch (type) {
      case 'gazelle': return 'Газель';
      case 'truck': return 'Грузовик';
      case 'minivan': return 'Минивэн';
      default: return 'Неизвестно';
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.pickup_address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.dropoff_address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Заказы</h1>
          <p className="mt-1 text-sm text-gray-500">
            Управление всеми заказами грузоперевозок
          </p>
        </div>
        <button
          onClick={loadOrders}
          className="btn btn-primary flex items-center space-x-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Обновить</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Поиск по номеру заказа, адресу или клиенту..."
                className="input pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input"
            >
              <option value="all">Все статусы</option>
              <option value="new">Новые</option>
              <option value="confirmed">Подтверждены</option>
              <option value="in_progress">В работе</option>
              <option value="done">Выполнены</option>
              <option value="cancelled">Отменены</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Заказ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Маршрут
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Детали
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Статус
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Стоимость
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Дата
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Действия
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    {error ? error : 'Заказы не найдены'}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-lg mr-3">{getVehicleIcon(order.vehicle_type)}</span>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            #{order.id.slice(0, 8)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {getVehicleName(order.vehicle_type)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        <div className="font-medium">📍 {order.pickup_address}</div>
                        <div className="text-gray-500">📍 {order.dropoff_address}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>📏 {order.distance_km} км</div>
                      <div>👷 {order.helpers} грузчиков</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {order.price_rub.toLocaleString('ru-RU')} ₽
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {format(new Date(order.created_at), 'dd.MM.yyyy HH:mm', { locale: ru })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="text-primary-600 hover:text-primary-900"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Заказ #{selectedOrder.id.slice(0, 8)}
                </h3>
                <p className="text-sm text-gray-500">
                  Создан {format(new Date(selectedOrder.created_at), 'dd MMMM yyyy, HH:mm', { locale: ru })}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Транспорт</label>
                  <div className="mt-1 flex items-center space-x-2">
                    <span className="text-lg">{getVehicleIcon(selectedOrder.vehicle_type)}</span>
                    <span>{getVehicleName(selectedOrder.vehicle_type)}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Статус</label>
                  <div className="mt-1">
                    <select
                      value={selectedOrder.status}
                      onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value)}
                      className="input"
                    >
                      <option value="new">Новый</option>
                      <option value="confirmed">Подтвержден</option>
                      <option value="in_progress">В работе</option>
                      <option value="done">Выполнен</option>
                      <option value="cancelled">Отменен</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Маршрут</label>
                <div className="mt-1 space-y-2">
                  <div className="flex items-center space-x-2">
                    <span>📍</span>
                    <span className="text-sm">Откуда: {selectedOrder.pickup_address}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span>📍</span>
                    <span className="text-sm">Куда: {selectedOrder.dropoff_address}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Расстояние</label>
                  <div className="mt-1 text-sm">{selectedOrder.distance_km} км</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Грузчики</label>
                  <div className="mt-1 text-sm">{selectedOrder.helpers} человек</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Стоимость</label>
                  <div className="mt-1 text-sm font-medium">{selectedOrder.price_rub.toLocaleString('ru-RU')} ₽</div>
                </div>
              </div>

              {selectedOrder.customer_name && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Клиент</label>
                  <div className="mt-1 text-sm">{selectedOrder.customer_name}</div>
                </div>
              )}

              {selectedOrder.notes && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Заметки</label>
                  <div className="mt-1 text-sm">{selectedOrder.notes}</div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setSelectedOrder(null)}
                className="btn btn-secondary"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;