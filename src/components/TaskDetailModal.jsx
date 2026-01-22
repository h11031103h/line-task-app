import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Calendar, Check, Circle } from 'lucide-react';

const TaskDetailModal = ({ task, isOpen, onClose, onUpdate, onDelete }) => {
  const [editedTask, setEditedTask] = useState(task);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Sync state when task prop changes
  useEffect(() => {
    setEditedTask(task);
  }, [task]);

  if (!isOpen || !editedTask) return null;

  const handleChange = (field, value) => {
    const updated = { ...editedTask, [field]: value };
    setEditedTask(updated);
    onUpdate(updated);
  };

  const addSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    const newSubtask = {
      id: crypto.randomUUID(),
      title: newSubtaskTitle,
      completed: false
    };
    const updatedSubtasks = [...(editedTask.subtasks || []), newSubtask];
    handleChange('subtasks', updatedSubtasks);
    setNewSubtaskTitle('');
  };

  const toggleSubtask = (subId) => {
    const updatedSubtasks = editedTask.subtasks.map(st =>
      st.id === subId ? { ...st, completed: !st.completed } : st
    );
    handleChange('subtasks', updatedSubtasks);
  };

  const deleteSubtask = (subId) => {
    const updatedSubtasks = editedTask.subtasks.filter(st => st.id !== subId);
    handleChange('subtasks', updatedSubtasks);
  };

  const handleDeleteTask = () => {
    if (confirm('このタスクを削除してもよろしいですか？')) {
      onDelete(editedTask.id);
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <input
            className="modal-title-input"
            value={editedTask.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="タスク名"
          />
          <button className="icon-btn" onClick={onClose}><X size={24} /></button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label className="label">
              <Calendar size={16} /> 期限
            </label>
            <input
              type="date"
              className="date-input"
              value={editedTask.dueDate || ''}
              onChange={(e) => handleChange('dueDate', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="label">詳細</label>
            <textarea
              className="details-input"
              value={editedTask.details || ''}
              onChange={(e) => handleChange('details', e.target.value)}
              placeholder="詳細を追加..."
              rows={4}
            />
          </div>

          <div className="subtasks-section">
            <label className="label">サブタスク</label>
            <div className="subtask-list">
              {editedTask.subtasks?.map(st => (
                <div key={st.id} className="subtask-item">
                  <div
                    className="checkbox-mini"
                    onClick={() => toggleSubtask(st.id)}
                  >
                    {st.completed ? <Check size={12} color="white" /> : null}
                  </div>
                  <input
                    className={`subtask-input ${st.completed ? 'completed' : ''}`}
                    value={st.title}
                    onChange={(e) => {
                      const updated = editedTask.subtasks.map(s =>
                        s.id === st.id ? { ...s, title: e.target.value } : s
                      );
                      handleChange('subtasks', updated);
                    }}
                  />
                  <button className="icon-btn delete-mini" onClick={() => deleteSubtask(st.id)}>
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="add-subtask">
              <Plus size={16} />
              <input
                placeholder="サブタスクを追加..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSubtask()}
              />
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="text-danger" onClick={handleDeleteTask}>
            <Trash2 size={16} /> 削除
          </button>
          <button className="btn-primary" onClick={onClose}>完了</button>
        </div>
      </div>

      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0; 
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.4);
          backdrop-filter: blur(4px);
          display: flex;
          justify-content: center;
          align-items: flex-end; /* Mobile bottom sheet style */
          z-index: 1000;
          animation: fadeIn 0.2s ease-out;
        }

        .modal-content {
          width: 100%;
          max-width: 600px;
          height: 85vh;
          border-bottom-left-radius: 0;
          border-bottom-right-radius: 0;
          display: flex;
          flex-direction: column;
          background: #fff; /* Fallback for glass */
          background: var(--color-glass-bg);
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }

        .modal-header {
          padding: 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--color-border);
        }

        .modal-title-input {
          font-size: 20px;
          font-weight: 700;
          background: transparent;
          border: none;
          outline: none;
          flex: 1;
          color: var(--color-text-main);
        }

        .modal-body {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: var(--color-text-muted);
          margin-bottom: 8px;
        }

        .date-input, .details-input {
          width: 100%;
          padding: 12px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--color-border);
          background: rgba(255,255,255,0.5);
          outline: none;
          font-size: 15px;
        }

        .details-input {
          resize: none;
        }

        .subtask-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 12px;
        }

        .subtask-item {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .checkbox-mini {
          width: 20px;
          height: 20px;
          border: 2px solid var(--color-text-muted);
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        
        .subtask-item:has(.completed) .checkbox-mini {
          background: var(--color-primary);
          border-color: var(--color-primary);
        }

        .subtask-input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          font-size: 15px;
          color: var(--color-text-main);
        }

        .subtask-input.completed {
          text-decoration: line-through;
          color: var(--color-text-muted);
        }

        .add-subtask {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--color-text-muted);
          padding-left: 4px;
        }
        
        .add-subtask input {
          background: transparent;
          border: none;
          outline: none;
          flex: 1;
          font-size: 15px;
        }

        .modal-footer {
          padding: 16px;
          border-top: 1px solid var(--color-border);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .text-danger {
          color: #ef4444;
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
};

export default TaskDetailModal;
