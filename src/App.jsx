import React, { useState, useEffect } from 'react';
import { Plus, Share2, CheckCheck } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragOverlay
} from '@dnd-kit/core';
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { format, isToday, parseISO, startOfToday } from 'date-fns';
import { ja } from 'date-fns/locale';

import TaskList from './components/TaskList';
import TaskDetailModal from './components/TaskDetailModal';
import SortableTaskItem from './components/SortableTaskItem'; // For Overlay
import TaskItem from './components/TaskItem'; // For Overlay content
import { getUrlState, updateUrlState, encodeState } from './utils/urlSync';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeId, setActiveId] = useState(null); // For DragOverlay

  // Initialize from URL or LocalStorage
  useEffect(() => {
    const fromUrl = getUrlState();
    if (fromUrl && Array.isArray(fromUrl)) {
      setTasks(fromUrl);
    } else {
      const local = localStorage.getItem('line-tasks');
      if (local) {
        try {
          setTasks(JSON.parse(local));
        } catch (e) { }
      }
    }
  }, []);

  // Update URL and LS when tasks change
  useEffect(() => {
    updateUrlState(tasks);
    localStorage.setItem('line-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    // Default to Today
    const todayStr = format(startOfToday(), 'yyyy-MM-dd');

    const newTask = {
      id: crypto.randomUUID(),
      title: newTaskTitle,
      completed: false,
      details: '',
      subtasks: [],
      dueDate: todayStr, // Default to Today
      createdAt: new Date().toISOString()
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const updateTask = (updatedTask) => {
    setTasks(tasks.map(t =>
      t.id === updatedTask.id ? updatedTask : t
    ));
    if (selectedTask?.id === updatedTask.id) {
      setSelectedTask(updatedTask);
    }
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const openDetails = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  // Grouping Logic
  const todayTasks = tasks.filter(t => t.dueDate && isToday(parseISO(t.dueDate)));
  const otherTasks = tasks.filter(t => !t.dueDate || !isToday(parseISO(t.dueDate)));

  // Drag & Drop Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    // Find which list the active item belongs to
    const isTodayActive = todayTasks.find(t => t.id === activeId);

    // Find which list the over item belongs to (or if over a container)
    let isTodayOver = todayTasks.find(t => t.id === overId);
    let isOtherOver = otherTasks.find(t => t.id === overId);

    // If dropped on empty placeholder/container
    if (overId === 'today-list') isTodayOver = true;
    if (overId === 'other-list') isOtherOver = true;

    if (activeId !== overId) {
      let newTasks = [...tasks];

      // Moving between lists?
      if ((isTodayActive && (isOtherOver || overId === 'other-list')) ||
        (!isTodayActive && (isTodayOver || overId === 'today-list'))) {

        // Toggle date
        newTasks = newTasks.map(t => {
          if (t.id === activeId) {
            if (isTodayActive) {
              // Moving FROM Today TO Other -> Clear Date (or future logic, for now clear)
              return { ...t, dueDate: null };
            } else {
              // Moving FROM Other TO Today -> Set Today
              return { ...t, dueDate: format(startOfToday(), 'yyyy-MM-dd') };
            }
          }
          return t;
        });
      }

      const oldIndex = tasks.findIndex((t) => t.id === activeId);
      const newIndex = tasks.findIndex((t) => t.id === overId);

      if (oldIndex !== -1 && newIndex !== -1) {
        newTasks = arrayMove(newTasks, oldIndex, newIndex);
      }

      setTasks(newTasks);
    }
  };

  const shareList = async () => {
    const todayListText = todayTasks.length > 0
      ? todayTasks.map(t => `・${t.title} ${t.completed ? '(完了)' : ''}`).join('\n')
      : '・(なし)';

    const dateHeader = format(new Date(), 'M月d日 (E)', { locale: ja });

    // Generate fresh URL from current state to ensure accuracy
    const currentHash = encodeState(tasks);
    const shareUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}#${currentHash}`;

    // Construct the message text
    const text = `
📅 *Task サマリー*

今日の予定 (${dateHeader}):
${todayListText}

アプリを開く:
${shareUrl}
    `.trim();

    // Helper to copy to clipboard
    const copyToClipboard = () => {
      navigator.clipboard.writeText(text).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        alert('クリップボードにコピーしました！\nLINEに貼り付けて送信してください。');
      }).catch(err => {
        console.error('Copy failed', err);
        // Fallback for some browsers if writeText fails
        const textArea = document.createElement("textarea");
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
          document.execCommand('copy');
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
          alert('クリップボードにコピーしました！\nLINEに貼り付けて送信してください。');
        } catch (e) {
          console.error('Fallback copy failed', e);
          alert('コピーに失敗しました。');
        }
        document.body.removeChild(textArea);
      });
    };

    // Try native share first, then fall back to clipboard
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Task サマリー',
          text: text,
          url: shareUrl
        });
      } catch (err) {
        console.log('Share canceled or failed, falling back to copy', err);
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  const activeTask = tasks.find(t => t.id === activeId);

  return (
    <div className="app-container">
      <header className="app-header glass-panel">
        <h1>タスク</h1>
        <button className="icon-btn share-btn" onClick={shareList}>
          {copied ? <CheckCheck size={20} color="green" /> : <Share2 size={20} />}
        </button>
      </header>

      <main className="app-content">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <TaskList
            id="today-list"
            title="今日の予定"
            tasks={todayTasks}
            onToggle={toggleTask}
            onClick={openDetails}
          />

          <TaskList
            id="other-list"
            title="一般・今後の予定"
            tasks={otherTasks}
            onToggle={toggleTask}
            onClick={openDetails}
          />

          <DragOverlay>
            {activeTask ? (
              <div style={{ transform: 'scale(1.05)' }}>
                <TaskItem task={activeTask} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      <form className="add-task-bar glass-panel" onSubmit={addTask}>
        <input
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="新しいタスク (今日の予定に追加)..."
          className="add-input"
        />
        <button type="submit" className="add-btn btn-primary">
          <Plus size={24} />
        </button>
      </form>

      <TaskDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        task={selectedTask}
        onUpdate={updateTask}
        onDelete={deleteTask}
      />

      <style>{`
        .app-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          height: 100vh;
          max-height: 100vh;
          overflow: hidden;
          padding-bottom: 80px; 
        }

        .app-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          margin-bottom: 20px;
          border-radius: var(--radius-lg);
        }

        .app-header h1 {
          font-size: 24px;
          font-weight: 800;
          background: linear-gradient(135deg, var(--color-primary), #a855f7);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .app-content {
          flex: 1;
          overflow-y: auto;
          padding-bottom: 20px;
          -webkit-overflow-scrolling: touch;
        }

        .add-task-bar {
          position: fixed;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          width: calc(100% - 40px);
          max-width: 560px;
          padding: 8px;
          display: flex;
          gap: 10px;
          z-index: 100;
        }

        .add-input {
          flex: 1;
          background: transparent;
          border: none;
          padding: 0 12px;
          font-size: 16px;
          outline: none;
          color: var(--color-text-main);
        }

        .add-btn {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
        }

        @media (min-width: 600px) {
          .app-container {
            height: auto;
            min-height: 80vh;
          }
        }
      `}</style>
    </div>
  );
}

export default App;
