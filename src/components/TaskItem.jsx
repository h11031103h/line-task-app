import React from 'react';
import { Check, Circle, Calendar, ChevronRight } from 'lucide-react';

const TaskItem = ({ task, onToggle, onClick, style, dragHandleProps }) => {
  const { id, title, completed, dueDate, details, subtasks } = task;

  const completedSubtasks = subtasks?.filter(st => st.completed).length || 0;
  const totalSubtasks = subtasks?.length || 0;

  return (
    <div
      className={`glass-panel task-item ${completed ? 'completed' : ''}`}
      style={style}
      onClick={onClick}
    >
      {/* Checkbox Area - Stop propagation to prevent opening details when checking */}
      <div
        className="task-checkbox-area"
        onClick={(e) => {
          e.stopPropagation();
          onToggle(id);
        }}
      >
        {completed ? (
          <div className="checkbox checked">
            <Check size={16} color="white" strokeWidth={3} />
          </div>
        ) : (
          <div className="checkbox unchecked">
            <Circle size={20} className="checkbox-ring" />
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="task-content">
        <h3 className="task-title">{title}</h3>

        <div className="task-meta">
          {dueDate && (
            <span className="meta-tag date">
              <Calendar size={12} />
              {new Date(dueDate).toLocaleDateString()}
            </span>
          )}

          {totalSubtasks > 0 && (
            <span className="meta-tag subtasks">
              {completedSubtasks}/{totalSubtasks}
            </span>
          )}

          {details && <span className="meta-tag has-details">...</span>}
        </div>
      </div>

      {/* Right Action / Drag Handle Area if needed, 
          but usually the whole item is draggable in mobile lists, 
          or we add a specific handle. 
          For now, just a chevron to indicate tappability. 
      */}
      <div className="task-action">
        <ChevronRight size={18} className="chevron" />
      </div>

      <style>{`
        .task-item {
          display: flex;
          align-items: center;
          padding: 16px;
          margin-bottom: 12px;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          background: var(--color-glass-bg);
          border: 1px solid var(--color-glass-border);
          box-shadow: var(--shadow-sm);
          border-radius: var(--radius-lg);
        }
        
        .task-item:active {
          transform: scale(0.98);
        }

        .task-item.completed .task-title {
          text-decoration: line-through;
          color: var(--color-text-muted);
        }
        
        .task-item.completed {
          opacity: 0.8;
          background: var(--color-glass-bg); /* Use same or slightly different if needed, but var is safest */
        }

        .task-checkbox-area {
          margin-right: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 24px;
          width: 24px;
          cursor: pointer; 
        }

        .checkbox {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .checkbox.checked {
          background-color: var(--color-primary);
          box-shadow: 0 2px 5px rgba(99, 102, 241, 0.4);
        }

        .checkbox-ring {
          color: var(--color-text-muted);
        }

        .task-content {
          flex: 1;
          overflow: hidden;
        }

        .task-title {
          font-size: 16px;
          font-weight: 500;
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .task-meta {
          display: flex;
          gap: 8px;
          font-size: 12px;
          color: var(--color-text-muted);
        }

        .meta-tag {
          display: flex;
          align-items: center;
          gap: 4px;
          background: rgba(0,0,0,0.03);
          padding: 2px 6px;
          border-radius: 4px;
        }
        
        .chevron {
          color: var(--color-text-muted);
          opacity: 0.5;
        }
      `}</style>
    </div>
  );
};

export default TaskItem;
