import { useEffect, useMemo, useState } from "react";
import "./App.css";
import "./index.css";

/** Small helpers */
const storageKey = "todos-v1";
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export default function App() {
  const [todos, setTodos] = useState(() => {
    try {
      const cached = localStorage.getItem(storageKey);
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [filter, setFilter] = useState("all"); // 'all' | 'active' | 'completed'

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(todos));
  }, [todos]);

  const remaining = useMemo(() => todos.filter(t => !t.completed).length, [todos]);

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case "active":
        return todos.filter(t => !t.completed);
      case "completed":
        return todos.filter(t => t.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  function addTodo(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setTodos(prev => [{ id: uid(), text: trimmed, completed: false }, ...prev]);
  }

  function toggleTodo(id) {
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  function removeTodo(id) {
    setTodos(prev => prev.filter(t => t.id !== id));
  }

  function clearCompleted() {
    setTodos(prev => prev.filter(t => !t.completed));
  }

  return (
    <div className="app-shell">
      <Header remaining={remaining} />

      <main className="content" role="main">
        <TodoInput onAdd={addTodo} />
        <TodoList
          items={filteredTodos}
          onToggle={toggleTodo}
          onRemove={removeTodo}
        />
      </main>

      <Footer
        filter={filter}
        setFilter={setFilter}
        remaining={remaining}
        completedCount={todos.length - remaining}
        onClearCompleted={clearCompleted}
      />
    </div>
  );
}

/* ---------- Header ---------- */
function Header({ remaining }) {
  return (
    <header className="header" role="banner">
      <h1 className="title">To‑Do</h1>
      <p className="subtitle" aria-live="polite">
        {remaining} item{remaining === 1 ? "" : "s"} left
      </p>
    </header>
  );
}

/* ---------- Input ---------- */
function TodoInput({ onAdd }) {
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    onAdd(text);
    setText("");
  }

  return (
    <form className="todo-input" onSubmit={handleSubmit}>
      <input
        className="input"
        type="text"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Type Task"
        aria-label="Add a new task"
        autoFocus
      />
      <button className="btn primary" type="submit" aria-label="Add task">
        Add
      </button>
    </form>
  );
}

/* ---------- List ---------- */
function TodoList({ items, onToggle, onRemove }) {
  if (items.length === 0) {
    return (
      <div className="empty">
        <p>No tasks here. Add one above ✨</p>
      </div>
    );
  }

  return (
    <ul className="list" role="list">
      {items.map(item => (
        <li key={item.id} className="list-item">
          <label className="checkbox-wrap">
            <input
              type="checkbox"
              checked={item.completed}
              onChange={() => onToggle(item.id)}
              aria-label={`Mark "${item.text}" as ${item.completed ? "active" : "completed"}`}
            />
            <span className={`task ${item.completed ? "done" : ""}`}>{item.text}</span>
          </label>
          <button
            className="icon-btn"
            onClick={() => onRemove(item.id)}
            aria-label={`Delete "${item.text}"`}
            title="Delete"
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Footer ---------- */
function Footer({ filter, setFilter, remaining, completedCount, onClearCompleted }) {
  return (
    <footer className="footer" role="contentinfo">
      <div className="filters" role="group" aria-label="Filter tasks">
        <FilterButton current={filter} value="all" setFilter={setFilter}>
          All
        </FilterButton>
        <FilterButton current={filter} value="active" setFilter={setFilter}>
          Active
        </FilterButton>
        <FilterButton current={filter} value="completed" setFilter={setFilter}>
          Completed
        </FilterButton>
      </div>

      <div className="counts">
        <span>{remaining} left</span>
        <span>{completedCount} completed</span>
      </div>

      <button
        className="btn subtle"
        onClick={onClearCompleted}
        disabled={completedCount === 0}
      >
        Clear completed
      </button>
    </footer>
  );
}

function FilterButton({ current, value, setFilter, children }) {
  const active = current === value;
  return (
    <button
      className={`chip ${active ? "active" : ""}`}
      aria-pressed={active}
      onClick={() => setFilter(value)}
    >
      {children}
    </button>
  );
}
