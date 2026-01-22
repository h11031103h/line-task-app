import React from 'react';
import {
    SortableContext,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import SortableTaskItem from './SortableTaskItem';

const TaskList = ({ id, title, tasks, onToggle, onClick }) => {
    return (
        <div className="task-list-container">
            {title && <h3 className="list-title"><span>|</span> {title}</h3>}

            <SortableContext
                id={id}
                items={tasks.map(t => t.id)}
                strategy={verticalListSortingStrategy}
            >
                <div className="task-list">
                    {tasks.length === 0 ? (
                        <div className="empty-placeholder">タスクなし</div>
                    ) : (
                        tasks.map((task) => (
                            <SortableTaskItem
                                key={task.id}
                                task={task}
                                onToggle={onToggle}
                                onClick={() => onClick(task)}
                            />
                        ))
                    )}
                </div>
            </SortableContext>

            <style>{`
        .task-list-container {
          margin-bottom: 24px;
        }

        .list-title {
          font-size: 16px;
          font-weight: 700;
          color: var(--color-primary);
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .list-title span {
          background-color: var(--color-primary);
          width: 4px;
          height: 16px;
          border-radius: 2px;
          display: inline-block;
          color: transparent; /* Hide text | */
        }

        .empty-placeholder {
          padding: 16px;
          text-align: center;
          color: var(--color-text-muted);
          font-size: 14px;
          background: rgba(255,255,255,0.3);
          border-radius: var(--radius-md);
          border: 1px dashed var(--color-border);
        }
      `}</style>
        </div>
    );
};

export default TaskList;
