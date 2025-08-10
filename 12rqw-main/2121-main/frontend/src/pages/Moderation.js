import React, { useState, useEffect } from 'react';
import { apiService } from '../utils/api';

function Moderation() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadPendingTasks();
  }, []);

  const loadPendingTasks = async () => {
    try {
      setLoading(true);
      const data = await apiService.getTasks({ status: 'pending' });
      setTasks(data);
    } catch (err) {
      setError('Ошибка загрузки заданий на модерации');
      console.error('Error loading pending tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveTask = async (taskId, updatedData) => {
    try {
      await apiService.updateTask(taskId, {
        ...updatedData,
        status: 'approved'
      });
      await loadPendingTasks();
      setShowModal(false);
      setEditingTask(null);
    } catch (err) {
      console.error('Error approving task:', err);
      alert('Ошибка при одобрении задания');
    }
  };

  const handleRejectTask = async (taskId, reason) => {
    try {
      await apiService.updateTask(taskId, {
        status: 'cancelled',
        moderation_notes: reason
      });
      await loadPendingTasks();
    } catch (err) {
      console.error('Error rejecting task:', err);
      alert('Ошибка при отклонении задания');
    }
  };

  const ModerationModal = ({ task, onClose, onApprove }) => {
    const [formData, setFormData] = useState({
      title: task?.title || '',
      description: task?.description || '',
      location: task?.location || '',
      client_price: task?.client_price || 0,
      worker_price: task?.worker_price || task?.client_price * 0.8 || 0,
      duration_hours: task?.duration_hours || 4,
      moderation_notes: ''
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onApprove(formData);
    };

    return (
      <div className="modal-overlay">
        <div className="modal" style={{ maxWidth: '600px', maxHeight: '90vh' }}>
          <h2 className="modal-title">Модерация задания</h2>
          
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label className="form-label">Название задания</label>
              <input
                type="text"
                required
                className="form-input"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Описание</label>
              <textarea
                required
                className="form-textarea"
                rows="4"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Адрес</label>
              <input
                type="text"
                required
                className="form-input"
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Цена для заказчика (₽)</label>
                <input
                  type="number"
                  required
                  min="100"
                  className="form-input"
                  value={formData.client_price}
                  onChange={(e) => setFormData({...formData, client_price: parseFloat(e.target.value)})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Выплата исполнителям (₽)</label>
                <input
                  type="number"
                  required
                  min="100"
                  className="form-input"
                  value={formData.worker_price}
                  onChange={(e) => setFormData({...formData, worker_price: parseFloat(e.target.value)})}
                />
              </div>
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
              <label className="form-label">Комментарий модератора</label>
              <textarea
                className="form-textarea"
                rows="2"
                value={formData.moderation_notes}
                onChange={(e) => setFormData({...formData, moderation_notes: e.target.value})}
                placeholder="Дополнительные комментарии или изменения..."
              />
            </div>

            {/* Дополнительная информация */}
            {task?.additional_info && (
              <div style={{ 
                padding: '12px', 
                backgroundColor: '#f0f9ff', 
                borderRadius: '6px',
                border: '1px solid #bae6fd',
                marginBottom: '16px'
              }}>
                <strong style={{ color: '#0284c7', fontSize: '0.875rem' }}>
                  Дополнительная информация от заказчика:
                </strong>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.875rem', color: '#374151' }}>
                  {task.additional_info}
                </p>
              </div>
            )}

            <div className="form-actions">
              <button
                type="button"
                onClick={onClose}
                className="button button-secondary"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="button button-primary"
                style={{ backgroundColor: '#10b981' }}
              >
                ✅ Одобрить задание
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const TaskCard = ({ task }) => {
    const handleEdit = () => {
      setEditingTask(task);
      setShowModal(true);
    };

    const handleReject = () => {
      const reason = prompt('Причина отклонения задания:');
      if (reason) {
        handleRejectTask(task.id, reason);
      }
    };

    const margin = task.client_price - (task.worker_price || task.client_price * 0.8);

    return (
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '2px solid #fbbf24',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
          <div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937' }}>
              {task.title}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.875rem', color: '#6b7280' }}>
              <span>📅 {new Date(task.start_datetime).toLocaleString('ru-RU')}</span>
              <span>⏰ {task.duration_hours}ч</span>
              <span>📍 {task.location}</span>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleEdit}
              style={{
                padding: '8px 16px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              📝 Модерировать
            </button>
            <button
              onClick={handleReject}
              style={{
                padding: '8px 16px',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              ❌ Отклонить
            </button>
          </div>
        </div>

        {/* Информация о ценах */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: '16px', 
          marginBottom: '16px',
          padding: '16px',
          backgroundColor: '#f8fafc',
          borderRadius: '6px'
        }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: '600' }}>ЦЕНА ЗАКАЗЧИКА</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#059669' }}>
              {task.client_price.toLocaleString()} ₽
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: '600' }}>ВЫПЛАТА ИСПОЛНИТЕЛЯМ</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#dc2626' }}>
              {task.worker_price ? task.worker_price.toLocaleString() : 'Не задано'} ₽
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: '600' }}>МАРЖА</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#7c3aed' }}>
              {margin.toLocaleString()} ₽
            </div>
          </div>
        </div>

        {/* Требования */}
        {task.requirements?.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
              👥 Требования:
            </div>
            <div>
              {task.requirements.map((req, idx) => (
                <span key={idx} style={{
                  display: 'inline-block',
                  margin: '2px 8px 2px 0',
                  padding: '4px 8px',
                  backgroundColor: '#dbeafe',
                  color: '#1e40af',
                  borderRadius: '4px',
                  fontSize: '0.875rem',
                  fontWeight: '500'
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

        {/* Описание */}
        <div style={{ 
          paddingTop: '16px', 
          borderTop: '1px solid #e5e7eb',
          fontSize: '0.875rem',
          color: '#374151',
          lineHeight: '1.5'
        }}>
          <strong>Описание:</strong>
          <p style={{ margin: '4px 0 0 0' }}>{task.description}</p>
        </div>

        {/* Дополнительная информация */}
        {task.additional_info && (
          <div style={{ 
            marginTop: '12px',
            padding: '12px',
            backgroundColor: '#eff6ff',
            borderRadius: '6px',
            border: '1px solid #bfdbfe'
          }}>
            <strong style={{ fontSize: '0.875rem', color: '#1e40af' }}>
              💬 Дополнительная информация для админов:
            </strong>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.875rem', color: '#374151' }}>
              {task.additional_info}
            </p>
          </div>
        )}

        {/* Метаинформация */}
        <div style={{ 
          marginTop: '16px', 
          display: 'flex', 
          gap: '8px', 
          fontSize: '0.75rem', 
          color: '#9ca3af' 
        }}>
          <span>ID: {task.id.slice(0, 8)}...</span>
          <span>•</span>
          <span>Создано: {new Date(task.created_at).toLocaleString('ru-RU')}</span>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937' }}>
            🔍 Модерация заданий
          </h1>
          <p style={{ margin: '8px 0 0 0', color: '#6b7280' }}>
            Задания ожидающие проверки и одобрения
          </p>
        </div>
        <button
          onClick={loadPendingTasks}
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
          <span>Обновить</span>
        </button>
      </div>

      {/* Статистика */}
      {!loading && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '16px',
          marginBottom: '24px'
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>⏳</div>
            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>На модерации</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
              {tasks.length}
            </div>
          </div>
        </div>
      )}

      {/* Список заданий */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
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
        <div style={{ textAlign: 'center', color: '#ef4444', padding: '40px' }}>
          {error}
        </div>
      ) : tasks.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✅</div>
          <h3 style={{ margin: '0 0 8px 0', color: '#374151' }}>Все задания проверены</h3>
          <p style={{ margin: 0, color: '#6b7280' }}>
            В данный момент нет заданий, ожидающих модерации
          </p>
        </div>
      ) : (
        <div>
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}

      {/* Модальное окно */}
      {showModal && editingTask && (
        <ModerationModal
          task={editingTask}
          onClose={() => {
            setShowModal(false);
            setEditingTask(null);
          }}
          onApprove={(updatedData) => handleApproveTask(editingTask.id, updatedData)}
        />
      )}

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

export default Moderation;