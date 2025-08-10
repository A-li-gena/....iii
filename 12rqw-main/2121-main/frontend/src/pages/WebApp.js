import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  }, [activeTab, userId]);

  const loadData = async () => {
    if (!userId) return;
    
    setLoading(true);
    try {
      if (activeTab === 'tasks') {
        const response = await apiService.getTasks({ client_id: userId });
        setTasks(response || []);
      } else if (activeTab === 'reminders') {
        const response = await apiService.getReminders(userId);
        setReminders(response || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const TaskCard = ({ task }) => (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">{task.title}</h3>
        <span className={`status-badge ${
          task.status === 'published' ? 'status-published' :
          task.status === 'pending' ? 'status-pending' :
          task.status === 'completed' ? 'status-completed' :
          'status-default'
        }`}>
          {task.status === 'published' ? 'Опубликовано' :
           task.status === 'pending' ? 'На модерации' :
           task.status === 'completed' ? 'Выполнено' :
           'Черновик'}
        </span>
      </div>
      
      <div className="card-details">
        <div className="card-detail">
          <span>📍</span>
          <span>{task.location}</span>
        </div>
        
        <div className="card-detail">
          <span>📅</span>
          <span>{new Date(task.start_datetime).toLocaleString('ru-RU')}</span>
        </div>
        
        <div className="card-detail">
          <span>⏰</span>
          <span>{task.duration_hours} часов</span>
        </div>
        
        <div className="card-detail">
          <span>💰</span>
          <span>{task.client_price} ₽</span>
        </div>
        
        {task.requirements?.length > 0 && (
          <div className="card-detail">
            <span>👥</span>
            <span>
              {task.requirements.map(req => 
                `${req.count} ${req.worker_type === 'loader' ? 'грузчик' : 
                  req.worker_type === 'driver' ? 'водитель' : 
                  req.worker_type === 'rigger' ? 'такелажник' : 
                  req.worker_type === 'cleaner' ? 'уборщик' : 'разнорабочий'}`
              ).join(', ')}
            </span>
          </div>
        )}
      </div>
      
      <div className="card-description">
        <p>{task.description}</p>
      </div>
    </div>
  );

  const ReminderCard = ({ reminder }) => (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">{reminder.title}</h3>
        <span className={`status-badge ${
          reminder.is_sent ? 'status-default' : 'status-published'
        }`}>
          {reminder.is_sent ? 'Отправлено' : 'Активно'}
        </span>
      </div>
      
      <div className="card-details">
        <div className="card-detail">
          <span>⏰</span>
          <span>{new Date(reminder.remind_at).toLocaleString('ru-RU')}</span>
        </div>
      </div>
      
      {reminder.description && (
        <div className="card-description">
          <p>{reminder.description}</p>
        </div>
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
      <div className="modal-overlay">
        <div className="modal">
          <h2 className="modal-title">Создать задание</h2>
          
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label className="form-label">Название задания</label>
              <input
                type="text"
                required
                className="form-input"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Например: Разгрузка мебели"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Описание</label>
              <textarea
                required
                className="form-textarea"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Подробное описание задания..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Тип задания</label>
              <select
                className="form-select"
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

            <div className="form-group">
              <label className="form-label">Адрес</label>
              <input
                type="text"
                required
                className="form-input"
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="Адрес выполнения работ"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Дата и время начала</label>
              <input
                type="datetime-local"
                required
                className="form-input"
                value={formData.start_datetime}
                onChange={(e) => setFormData({...formData, start_datetime: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Продолжительность (часы)</label>
              <select
                className="form-select"
                value={formData.duration_hours}
                onChange={(e) => setFormData({...formData, duration_hours: parseInt(e.target.value)})}
              >
                {Array.from({length: 21}, (_, i) => i + 4).map(hour => (
                  <option key={hour} value={hour}>{hour} часов</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Бюджет (₽)</label>
              <input
                type="number"
                required
                min="100"
                className="form-input"
                value={formData.client_price}
                onChange={(e) => setFormData({...formData, client_price: e.target.value})}
                placeholder="Сумма за все задание"
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => setShowCreateTask(false)}
                className="button button-secondary"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="button button-primary"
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
      <div className="modal-overlay">
        <div className="modal">
          <h2 className="modal-title">Создать напоминание</h2>
          
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label className="form-label">Название</label>
              <input
                type="text"
                required
                className="form-input"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="О чем напомнить?"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Описание</label>
              <textarea
                className="form-textarea"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Дополнительная информация"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Дата и время</label>
              <input
                type="datetime-local"
                required
                className="form-input"
                value={formData.remind_at}
                onChange={(e) => setFormData({...formData, remind_at: e.target.value})}
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => setShowCreateReminder(false)}
                className="button button-secondary"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="button button-primary"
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
      <div className="webapp-container">
        <div className="empty-state" style={{ marginTop: '50vh', transform: 'translateY(-50%)' }}>
          <div className="empty-state-icon">⚠️</div>
          <h1>Ошибка</h1>
          <p className="empty-state-text">Не удалось определить пользователя</p>
        </div>
      </div>
    );
  }

  return (
    <div className="webapp-container">
      {/* Header */}
      <div className="webapp-header">
        <h1>Рабочие задания</h1>
        
        {/* Tabs */}
        <div className="tabs-container">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`tab-button ${activeTab === 'tasks' ? 'active' : ''}`}
          >
            📋 Задания
          </button>
          <button
            onClick={() => setActiveTab('reminders')}
            className={`tab-button ${activeTab === 'reminders' ? 'active' : ''}`}
          >
            ⏰ Напоминания
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="content-container">
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        ) : (
          <>
            {activeTab === 'tasks' && (
              <>
                <div className="section-header">
                  <h2 className="section-title">
                    Мои задания ({tasks.length})
                  </h2>
                  <button
                    onClick={() => setShowCreateTask(true)}
                    className="add-button"
                  >
                    +
                  </button>
                </div>

                {tasks.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">📋</div>
                    <p className="empty-state-text">У вас пока нет заданий</p>
                    <button
                      onClick={() => setShowCreateTask(true)}
                      className="button button-primary"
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
                <div className="section-header">
                  <h2 className="section-title">
                    Напоминания ({reminders.length})
                  </h2>
                  <button
                    onClick={() => setShowCreateReminder(true)}
                    className="add-button"
                  >
                    +
                  </button>
                </div>

                {reminders.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">⏰</div>
                    <p className="empty-state-text">У вас нет напоминаний</p>
                    <button
                      onClick={() => setShowCreateReminder(true)}
                      className="button button-primary"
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