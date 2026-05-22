"use client";

import { useEffect, useMemo, useState } from "react";

type User = {
  name: string;
  email: string;
  password: string;
};

type Todo = {
  id: string;
  text: string;
  done: boolean;
};

type AuthMode = "login" | "signup";

const USERS_KEY = "next_todo_users";
const CURRENT_USER_KEY = "next_todo_current_user";
const todoKey = (email: string) => `next_todo_todos_${email}`;

const safeJsonParse = <T,>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [mode, setMode] = useState<AuthMode>("login");
  const [todoText, setTodoText] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    setMounted(true);

    const savedUsers = safeJsonParse<User[]>(
      localStorage.getItem(USERS_KEY),
      []
    );
    const savedCurrentUser = safeJsonParse<User | null>(
      localStorage.getItem(CURRENT_USER_KEY),
      null
    );

    setUsers(savedUsers);
    setCurrentUser(savedCurrentUser);

    if (savedCurrentUser) {
      const savedTodos = safeJsonParse<Todo[]>(
        localStorage.getItem(todoKey(savedCurrentUser.email)),
        []
      );
      setTodos(savedTodos);
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }, [users, mounted]);

  useEffect(() => {
    if (!mounted) return;

    if (currentUser) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
      const savedTodos = safeJsonParse<Todo[]>(
        localStorage.getItem(todoKey(currentUser.email)),
        []
      );
      setTodos(savedTodos);
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
      setTodos([]);
    }
  }, [currentUser, mounted]);

  useEffect(() => {
    if (!mounted || !currentUser) return;
    localStorage.setItem(todoKey(currentUser.email), JSON.stringify(todos));
  }, [todos, currentUser, mounted]);

  const completedCount = useMemo(
    () => todos.filter((todo) => todo.done).length,
    [todos]
  );

  const activeCount = todos.length - completedCount;

  const showToast = (text: string, isError = false) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3000);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const email = form.email.trim().toLowerCase();
    const password = form.password.trim();
    const name = form.name.trim();

    if (!email || !password) {
      showToast("Please fill in both email and password.", true);
      return;
    }

    if (mode === "signup" && !name) {
      showToast("Please enter your name.", true);
      return;
    }

    if (mode === "signup") {
      const alreadyExists = users.some((u) => u.email.toLowerCase() === email);
      if (alreadyExists) {
        showToast("This email is already registered.", true);
        return;
      }

      const newUser: User = { name, email, password };
      const updatedUsers = [...users, newUser];
      setUsers(updatedUsers);
      setCurrentUser(newUser);
      setForm({ name: "", email: "", password: "" });
      setMode("login");
      showToast("Account created successfully! Welcome aboard.");
      setTimeout(() => {
        document.getElementById("app")?.scrollIntoView({ behavior: "smooth" });
      }, 200);
      return;
    }

    const foundUser = users.find(
      (u) => u.email.toLowerCase() === email && u.password === password
    );

    if (!foundUser) {
      showToast("Invalid email or password.", true);
      return;
    }

    setCurrentUser(foundUser);
    setForm({ name: "", email: "", password: "" });
    showToast(`Welcome back, ${foundUser.name}!`);
    setTimeout(() => {
      document.getElementById("app")?.scrollIntoView({ behavior: "smooth" });
    }, 200);
  };

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();

    const text = todoText.trim();
    if (!text) {
      showToast("Please write something before adding.", true);
      return;
    }

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text,
      done: false,
    };

    setTodos([newTodo, ...todos]);
    setTodoText("");
    showToast("Task added!");
  };

  const toggleTodo = (id: string) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, done: !todo.done } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((todo) => todo.id !== id));
    showToast("Task removed.");
  };

  const clearCompleted = () => {
    setTodos(todos.filter((todo) => !todo.done));
    showToast("Completed tasks cleared.");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setTodos([]);
    setTodoText("");
    showToast("Successfully logged out.");
  };

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Animated background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
      </div>

      {/* Toast Notification */}
      {message && (
        <div className="fixed top-24 left-1/2 z-50 -translate-x-1/2 animate-in fade-in slide-in-from-top-5 duration-300">
          <div
            className={`rounded-full px-6 py-3 text-sm font-medium shadow-lg backdrop-blur-md ${
              message.includes("Welcome") || message.includes("success") || message.includes("added") || message.includes("removed") || message.includes("cleared")
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
            }`}
          >
            {message}
          </div>
        </div>
      )}

      {/* Navbar */}
      <nav className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500"></div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
                TaskFlow
              </h1>
              <p className="text-[11px] text-slate-400">Secure • Local • Fast</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => scrollToSection("features")}
              className="hidden text-sm text-slate-300 transition hover:text-white md:block"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection("app")}
              className="hidden text-sm text-slate-300 transition hover:text-white md:block"
            >
              Dashboard
            </button>
            {currentUser ? (
              <div className="flex items-center gap-3">
                <div className="hidden h-8 w-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 sm:flex items-center justify-center text-sm font-bold text-slate-950">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <button
                  onClick={handleLogout}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium transition hover:bg-white/10"
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => {
                    setMode("login");
                    scrollToSection("auth");
                  }}
                  className="rounded-full border border-white/10 px-4 py-2 text-sm transition hover:bg-white/5"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setMode("signup");
                    scrollToSection("auth");
                  }}
                  className="rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-slate-200"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="features" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-300 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
            Modern Task Management
          </div>
          <h2 className="mt-6 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            Organize your life with{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-500 bg-clip-text text-transparent">
              elegant simplicity
            </span>
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
            A secure, local-first todo app with user authentication. Your data stays
            in your browser — fast, private, and always in sync.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {!currentUser && (
              <button
                onClick={() => {
                  setMode("signup");
                  scrollToSection("auth");
                }}
                className="rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 px-6 py-3 font-semibold text-slate-950 transition-all hover:scale-105 hover:shadow-lg"
              >
                Create free account
              </button>
            )}
            <button
              onClick={() => scrollToSection("app")}
              className="rounded-full border border-white/10 bg-white/5 px-6 py-3 font-semibold backdrop-blur-sm transition hover:bg-white/10"
            >
              View Dashboard →
            </button>
          </div>
        </div>
      </section>

      {/* Auth Section */}
      <section id="auth" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col justify-center space-y-4">
            <h3 className="text-3xl font-bold">
              {mode === "login" ? "Welcome back" : "Join the community"}
            </h3>
            <p className="text-slate-300">
              {mode === "login"
                ? "Sign in to access your tasks and continue your productivity journey."
                : "Create your account and start organizing your day in seconds. No email verification required."}
            </p>
            <div className="flex gap-2 pt-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5">
                🔒
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5">
                💾
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5">
                ⚡
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur-sm">
            <div className="mb-6 flex gap-2 rounded-2xl bg-slate-900/50 p-1">
              <button
                onClick={() => setMode("login")}
                className={`flex-1 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  mode === "login"
                    ? "bg-white text-slate-950 shadow-md"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setMode("signup")}
                className={`flex-1 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  mode === "signup"
                    ? "bg-white text-slate-950 shadow-md"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-5">
              {mode === "signup" && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    Full Name
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none transition focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                    placeholder="Alex Johnson"
                    autoComplete="name"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none transition focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  placeholder="hello@example.com"
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, password: e.target.value }))
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 pr-12 outline-none transition focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                    placeholder="••••••••"
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-white"
                  >
                    {showPassword ? "👁️" : "👁️‍🗨️"}
                  </button>
                </div>
              </div>

              <button className="w-full rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 px-4 py-3 font-semibold text-slate-950 transition hover:shadow-lg">
                {mode === "login" ? "Sign In →" : "Get Started →"}
              </button>
            </form>

            <div className="mt-6 text-center text-xs text-slate-400">
              By continuing, you agree to our Terms and Privacy Policy.
            </div>
          </div>
        </div>
      </section>

      {/* Todo Dashboard */}
      <section id="app" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur-sm">
          <div className="mb-6 flex flex-col gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-2xl font-bold">Your Dashboard</h3>
              <p className="text-sm text-slate-400">
                {currentUser
                  ? `Good to see you, ${currentUser.name}`
                  : "Sign in to manage your personal tasks"}
              </p>
            </div>

            {currentUser && (
              <div className="flex flex-wrap gap-2 text-sm">
                <div className="rounded-full bg-slate-900 px-3 py-1.5 text-slate-300">
                  📋 Total: {todos.length}
                </div>
                <div className="rounded-full bg-slate-900 px-3 py-1.5 text-slate-300">
                  🔄 Active: {activeCount}
                </div>
                <div className="rounded-full bg-slate-900 px-3 py-1.5 text-slate-300">
                  ✅ Done: {completedCount}
                </div>
              </div>
            )}
          </div>

          {currentUser ? (
            <>
              <form onSubmit={addTodo} className="flex flex-col gap-3 sm:flex-row">
                <input
                  value={todoText}
                  onChange={(e) => setTodoText(e.target.value)}
                  className="flex-1 rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none transition focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  placeholder="Write a new task... (e.g., 'Buy groceries')"
                />
                <button className="rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 px-6 py-3 font-semibold text-slate-950 transition hover:scale-[1.02] hover:shadow-lg">
                  + Add Task
                </button>
                <button
                  type="button"
                  onClick={clearCompleted}
                  className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 font-semibold transition hover:bg-white/10"
                >
                  🧹 Clear completed
                </button>
              </form>

              <div className="mt-8 space-y-2">
                {todos.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 p-12 text-center">
                    <span className="mb-2 text-4xl">✨</span>
                    <p className="text-slate-400">No tasks yet. Add your first one above!</p>
                  </div>
                ) : (
                  todos.map((todo) => (
                    <div
                      key={todo.id}
                      className="group flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-slate-900/50 p-3 transition hover:bg-slate-900/80"
                    >
                      <button
                        onClick={() => toggleTodo(todo.id)}
                        className="flex flex-1 items-center gap-3 text-left"
                      >
                        <div
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                            todo.done
                              ? "border-emerald-400 bg-emerald-400 text-slate-950"
                              : "border-white/30 group-hover:border-emerald-400/50"
                          }`}
                        >
                          {todo.done && "✓"}
                        </div>
                        <span
                          className={`break-all text-sm transition sm:text-base ${
                            todo.done
                              ? "text-slate-500 line-through"
                              : "text-white"
                          }`}
                        >
                          {todo.text}
                        </span>
                      </button>

                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="rounded-lg px-3 py-1.5 text-sm text-rose-300 transition hover:bg-rose-500/10"
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
                <button
                  onClick={handleLogout}
                  className="rounded-xl border border-white/10 px-5 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5"
                >
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 p-12 text-center">
              <div className="mb-4 rounded-full bg-white/5 p-3">
                🔐
              </div>
              <h4 className="text-xl font-semibold">Authentication required</h4>
              <p className="mt-2 max-w-sm text-slate-400">
                Please sign in or create an account to view and manage your personal todos.
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => {
                    setMode("login");
                    scrollToSection("auth");
                  }}
                  className="rounded-xl border border-white/10 bg-white/5 px-5 py-2 font-medium transition hover:bg-white/10"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setMode("signup");
                    scrollToSection("auth");
                  }}
                  className="rounded-xl bg-white px-5 py-2 font-medium text-slate-950 transition hover:bg-slate-200"
                >
                  Create Account
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-slate-950/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} TaskFlow. Built with Next.js & Tailwind.</p>
          <div className="flex items-center gap-6">
            <button
              onClick={() => scrollToSection("features")}
              className="transition hover:text-white"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection("app")}
              className="transition hover:text-white"
            >
              Dashboard
            </button>
            {!currentUser && (
              <>
                <button
                  onClick={() => {
                    setMode("login");
                    scrollToSection("auth");
                  }}
                  className="transition hover:text-white"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setMode("signup");
                    scrollToSection("auth");
                  }}
                  className="transition hover:text-white"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}