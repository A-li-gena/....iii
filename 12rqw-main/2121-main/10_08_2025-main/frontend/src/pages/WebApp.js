import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Calendar, 
  MapPin, 
  Users, 
  Clock,
  DollarSign,
  Bell
} from 'lucide-react';
import { apiService } from '../utils/api';

function WebApp() {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get('user_id');
  
  const [activeTab, setActiveTab] = useState('tasks');
  const [tasks, setTasks] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showCreateReminder, setShowCreateReminder] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'tasks') {
        const response = await apiService.getTasks();
        setTasks(response.data);
      } else if (activeTab === 'reminders') {
        const response = await apiService.getReminders(userId);
        setReminders(response.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const TaskCard = ({ task }) => (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 mb-3">
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-medium text-gray-900 text-sm">{task.title}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          task.status === 'published' ? 'bg-green-100 text-green-800' :
          task.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
          task.status === 'completed' ? 'bg-blue-100 text-blue-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {task.status}
        </span>
      </div>
      
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center">
          <MapPin className="w-4 h-4 mr-2" />
          <span>{task.location}</span>
        </div>
        
        <div className="flex items-center">
          <Calendar className="w-4 h-4 mr-2" />
          <span>{new Date(task.start_datetime).toLocaleString('ru-RU')}</span>
        </div>
        
        <div className="flex items-center">
          <Clock className="w-4 h-4 mr-2" />
          <span>{task.duration_hours} часов</span>
        </div>
        
        <div className="flex items-center">
          <DollarSign className="w-4 h-4 mr-2" />
          <span>{task.client_price} ₽</span>
        </div>
        
        {task.requirements?.length > 0 && (
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-2" />
            <span>
              {task.requirements.map(req => 
                `${req.count} ${req.worker_type}`
              ).join(', ')}
            </span>
          </div>
        )}
      </div>
      
      <div className="mt-3 pt-3 border-t border-gray-100">
        <p className="text-sm text-gray-700">{task.description}</p>
      </div>
    </div>
  );

  const ReminderCard = ({ reminder }) => (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 mb-3">
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-medium text-gray-900 text-sm">{reminder.title}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          reminder.is_sent ? 'bg-gray-100 text-gray-800' : 'bg-green-100 text-green-800'
        }`}>
          {reminder.is_sent ? 'Отправлено' : 'Активно'}
        </span>
      </div>
      
      <div className="flex items-center text-sm text-gray-600 mb-2">
        <Bell className="w-4 h-4 mr-2" />
        <span>{new Date(reminder.remind_at).toLocaleString('ru-RU')}</span>
      </div>
      
      {reminder.description && (
        <p className="text-sm text-gray-700">{reminder.description}</p>
      )}
    </div>
  );

  const CreateTaskForm = () => {
    const [formData, setFormData] = useState({
      title: '',
      description: '',
      task_type: 'loading',
      location: '',
      start_datetime: '',
      duration_hours: 8,
      client_price: '',
      requirements: [{ worker_type: 'loader', count: 1 }]
    });

    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        await apiService.createTask({
          ...formData,
          client_id: userId,
          client_price: parseFloat(formData.client_price)
        });
        setShowCreateTask(false);
        loadData();
        // Notify parent Telegram about successful creation
        if (window.Telegram?.WebApp) {
          window.Telegram.WebApp.showAlert('Задание создано и отправлено на модерацию!');
        }
      } catch (error) {
        console.error('Error creating task:', error);
        if (window.Telegram?.WebApp) {
          window.Telegram.WebApp.showAlert('Ошибка при создании задания');
        }
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
          <h2 className="text-lg font-bold mb-4">Создать задание</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Название задания
              </label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Например: Разгрузка мебели"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Описание
              </label>
              <textarea
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                rows="3"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Подробное описание задания..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Тип задания
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={formData.task_type}
                onChange={(e) => setFormData({...formData, task_type: e.target.value})}
              >
                <option value="loading">Погрузка/разгрузка</option>
                <option value="moving">Переезд</option>
                <option value="cleaning">Уборка</option>
                <option value="delivery">Доставка</option>
                <option value="assembly">Сборка/разборка</option>
                <option value="other">Другое</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Адрес
              </label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="Адрес выполнения работ"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Дата и время начала
              </label>
              <input
                type="datetime-local"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={formData.start_datetime}
                onChange={(e) => setFormData({...formData, start_datetime: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Продолжительность (часы)
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={formData.duration_hours}
                onChange={(e) => setFormData({...formData, duration_hours: parseInt(e.target.value)})}
              >
                {Array.from({length: 21}, (_, i) => i + 4).map(hour => (
                  <option key={hour} value={hour}>{hour} часов</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Бюджет (₽)
              </label>
              <input
                type="number"
                required
                min="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={formData.client_price}
                onChange={(e) => setFormData({...formData, client_price: e.target.value})}
                placeholder="Сумма за все задание"
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={() => setShowCreateTask(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm"
              >
                Создать
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const CreateReminderForm = () => {
    const [formData, setFormData] = useState({
      title: '',
      description: '',
      remind_at: ''
    });

    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        await apiService.createReminder({
          ...formData,
          user_id: userId
        });
        setShowCreateReminder(false);
        loadData();
        if (window.Telegram?.WebApp) {
          window.Telegram.WebApp.showAlert('Напоминание создано!');
        }
      } catch (error) {
        console.error('Error creating reminder:', error);
        if (window.Telegram?.WebApp) {
          window.Telegram.WebApp.showAlert('Ошибка при создании напоминания');
        }
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-6 w-full max-w-md">
          <h2 className="text-lg font-bold mb-4">Создать напоминание</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Название
              </label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="О чем напомнить?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Описание
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                rows="2"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Дополнительная информация"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Дата и время
              </label>
              <input
                type="datetime-local"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={formData.remind_at}
                onChange={(e) => setFormData({...formData, remind_at: e.target.value})}
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={() => setShowCreateReminder(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm"
              >
                Создать
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // Set up Telegram WebApp
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const webApp = window.Telegram.WebApp;
      webApp.ready();
      webApp.expand();
      
      // Set main button
      if (activeTab === 'tasks') {
        webApp.MainButton.setText('Создать задание');
        webApp.MainButton.show();
        webApp.MainButton.onClick(() => setShowCreateTask(true));
      } else if (activeTab === 'reminders') {
        webApp.MainButton.setText('Добавить напоминание');
        webApp.MainButton.show();
        webApp.MainButton.onClick(() => setShowCreateReminder(true));
      }

      return () => {
        webApp.MainButton.hide();
        webApp.MainButton.offClick();
      };
    }
  }, [activeTab]);

  if (!userId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-xl font-bold text-gray-900 mb-2">Ошибка</h1>
          <p className="text-gray-600">Не удалось определить пользователя</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="px-4 py-3">
          <h1 className="text-lg font-bold text-gray-900">Рабочие задания</h1>
        </div>
        
        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'tasks'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500'
            }`}
          >
            📋 Задания
          </button>
          <button
            onClick={() => setActiveTab('reminders')}
            className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'reminders'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500'
            }`}
          >
            ⏰ Напоминания
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {activeTab === 'tasks' && (
              <>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-base font-medium text-gray-900">
                    Мои задания ({tasks.length})
                  </h2>
                  <button
                    onClick={() => setShowCreateTask(true)}
                    className="p-2 bg-blue-600 text-white rounded-full"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {tasks.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-gray-500 mb-2">📋</div>
                    <p className="text-gray-600 text-sm">У вас пока нет заданий</p>
                    <button
                      onClick={() => setShowCreateTask(true)}
                      className="mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded-md"
                    >
                      Создать первое задание
                    </button>
                  </div>
                ) : (
                  <div>
                    {tasks.map(task => (
                      <TaskCard key={task.id} task={task} />
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === 'reminders' && (
              <>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-base font-medium text-gray-900">
                    Напоминания ({reminders.length})
                  </h2>
                  <button
                    onClick={() => setShowCreateReminder(true)}
                    className="p-2 bg-blue-600 text-white rounded-full"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {reminders.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-gray-500 mb-2">⏰</div>
                    <p className="text-gray-600 text-sm">У вас нет напоминаний</p>
                    <button
                      onClick={() => setShowCreateReminder(true)}
                      className="mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded-md"
                    >
                      Добавить напоминание
                    </button>
                  </div>
                ) : (
                  <div>
                    {reminders.map(reminder => (
                      <ReminderCard key={reminder.id} reminder={reminder} />
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      {showCreateTask && <CreateTaskForm />}
      {showCreateReminder && <CreateReminderForm />}
    </div>
  );
}

export default WebApp;