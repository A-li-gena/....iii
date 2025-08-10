import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Users as UsersIcon, 
  Calendar,
  MessageSquare,
  RefreshCw
} from 'lucide-react';
import { apiService } from '../utils/api';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await apiService.getUsers({ limit: 100 });
      setUsers(response.data);
    } catch (err) {
      setError('Ошибка загрузки пользователей');
      console.error('Users error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const searchLower = searchTerm.toLowerCase();
    return (
      user.first_name?.toLowerCase().includes(searchLower) ||
      user.last_name?.toLowerCase().includes(searchLower) ||
      user.username?.toLowerCase().includes(searchLower) ||
      user.id.toLowerCase().includes(searchLower)
    );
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
          <h1 className="text-2xl font-bold text-gray-900">Пользователи</h1>
          <p className="mt-1 text-sm text-gray-500">
            Управление пользователями Telegram бота
          </p>
        </div>
        <button
          onClick={loadUsers}
          className="btn btn-primary flex items-center space-x-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Обновить</span>
        </button>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Поиск пользователей по имени, username или ID..."
            className="input pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredUsers.length === 0 ? (
          <div className="col-span-full">
            <div className="text-center py-12 card">
              <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {error ? error : 'Пользователи не найдены'}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {error ? 'Попробуйте обновить страницу' : 'Измените параметры поиска'}
              </p>
            </div>
          </div>
        ) : (
          filteredUsers.map((user) => (
            <div key={user.id} className="card p-6">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-600 font-medium text-sm">
                      {user.first_name?.charAt(0) || '?'}
                    </span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user.first_name} {user.last_name}
                  </p>
                  {user.username && (
                    <p className="text-sm text-gray-500 truncate">
                      @{user.username}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="mt-4 space-y-2">
                <div className="flex items-center text-sm text-gray-500">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  <span>Telegram ID: {user.tg_chat_id}</span>
                </div>
                
                {user.phone && (
                  <div className="flex items-center text-sm text-gray-500">
                    <span className="mr-2">📞</span>
                    <span>{user.phone}</span>
                  </div>
                )}
                
                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span>
                    Регистрация: {format(new Date(user.created_at), 'dd.MM.yyyy', { locale: ru })}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="text-xs text-gray-400 truncate">
                  ID: {user.id}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Stats */}
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Статистика пользователей</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600">{users.length}</div>
            <div className="text-sm text-gray-500">Всего пользователей</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-success-600">
              {users.filter(u => u.username).length}
            </div>
            <div className="text-sm text-gray-500">С username</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-warning-600">
              {users.filter(u => u.phone).length}
            </div>
            <div className="text-sm text-gray-500">С номером телефона</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Users;