import { supabase } from './lib/supabase.js';
import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, ArrowDownRight, ArrowRight, Bell, CalendarDays, Check, CheckCheck,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardList, Clock3,
  Command, LayoutDashboard, LogOut, Mail, Menu, Moon, MoreHorizontal,
  Plus, Search, Settings, SlidersHorizontal, Sparkles, Sun, Users, X,
  ChartNoAxesCombined, PanelLeftClose, Trash2, Pencil, Flag, CalendarCheck,
  Inbox, UserRound, ExternalLink
} from 'lucide-react';

import TaskTools from './TaskTools.jsx';

const mapTask = (row) => ({
  id: row.id,
  title: row.title,
  completed: row.completed,
  stopped: row.stopped,
  priority: row.priority,
  dueDate: row.due_date
});

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Tasks', path: '/tasks', icon: ClipboardList },
  { label: 'Calendar', path: '/calendar', icon: CalendarDays },
  { label: 'Analytics', path: '/analytics', icon: ChartNoAxesCombined },
  { label: 'Team', path: '/team', icon: Users },
];
const presentationMode = import.meta.env.VITE_PRESENTATION_MODE === 'true';
const presentationUser = { id: 'presentation-user', email: 'presentation@taskflow.demo' };
const jsonPlaceholderTodos = 'https://jsonplaceholder.typicode.com/todos';

const mapPresentationTask = (row) => ({
  id: row.id,
  title: row.title,
  completed: Boolean(row.completed),
  stopped: Boolean(row.stopped),
  priority: row.priority || 'Medium',
  dueDate: row.dueDate || new Date().toISOString().slice(0, 10)
});

const initialTeam = [
  { name: 'Mtrimz', role: 'Workspace owner', initials: 'MT', color: 'purple', email: 'mtrimz@taskflow.demo' },
  { name: 'Pheel', role: 'Designer', initials: 'PH', color: 'peach', email: 'pheel@taskflow.demo' },
];

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('taskflow-theme') || 'light');
  const [fontScale, setFontScale] = useState(() => localStorage.getItem('taskflow-font') || 'normal');
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Welcome to TaskFlow', body: 'Your workspace is ready. Start by reviewing your tasks.', time: 'Just now', unread: true },
    { id: 2, title: 'A little reminder', body: 'Small steps make meaningful progress.', time: 'Today', unread: true },
  ]);
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [session, setSession] = useState(presentationMode ? presentationUser : null);
  const [authLoading, setAuthLoading] = useState(true);
  const [team] = useState(initialTeam);
  const [activeUser, setActiveUser] = useState(() => localStorage.getItem('taskflow-user') || 'Mtrimz');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (presentationMode) {
      setSession(presentationUser);
      setAuthLoading(false);
      return;
    }
    if (!supabase) {
      setSession(null);
      setAuthLoading(false);
      return;
    }
    let mounted = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (mounted) {
        if (!error && data.session) {
          setSession(data.session.user);
        } else {
          setSession(null);
        }

        setAuthLoading(false);
      }
    }

    checkSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, authSession) => {
      if (mounted) {
        setSession(authSession?.user ?? null);
        setAuthLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      if (authLoading) return;

      if (presentationMode) {
        try {
          setLoading(true);
          setApiError('');
          const response = await fetch(`${jsonPlaceholderTodos}?_limit=20`);
          if (!response.ok) throw new Error(`Could not load presentation tasks (${response.status}).`);
          const data = await response.json();
          if (active) setTasks((data || []).map(mapPresentationTask));
        } catch (error) {
          if (active) {
            setTasks([]);
            setApiError(error.message || 'Could not load presentation tasks.');
          }
        } finally {
          if (active) setLoading(false);
        }
        return;
      }

      if (!session) {
        setTasks([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setApiError('');

        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (active) {
          setTasks((data || []).map(mapTask));
        }
      } catch (error) {
        if (active) {
          setTasks([]);
          setApiError(error.message || 'Could not load your tasks.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTasks();

    return () => {
      active = false;
    };
  }, [session?.id, authLoading]);

  useEffect(() => { localStorage.setItem('taskflow-theme', theme); }, [theme]);
  useEffect(() => { localStorage.setItem('taskflow-font', fontScale); }, [fontScale]);
  useEffect(() => { localStorage.setItem('taskflow-user', activeUser); }, [activeUser]);
  useEffect(() => { setSidebarOpen(false); setProfileOpen(false); setNotificationOpen(false); setEmailOpen(false); }, [location.pathname]);

  function notify(message) {
    setToast(message);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(''), 2600);
  }
  function addNotification(title, body) {
    setNotifications(current => [{ id: Date.now(), title, body, time: 'Just now', unread: true }, ...current]);
  }
  async function addTask(title, priority = 'Medium', dueDate = new Date().toISOString().slice(0, 10)) {
    if (presentationMode) {
      const response = await fetch(jsonPlaceholderTodos, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, completed: false, userId: 1, priority, dueDate })
      });
      if (!response.ok) throw new Error(`Could not create presentation task (${response.status}).`);
      const data = await response.json();
      const created = mapPresentationTask({ ...data, id: data.id || Date.now(), priority, dueDate, stopped: false });
      setTasks(current => [created, ...current]);
      addNotification('Task created', `“${title}” was added to your workspace.`);
      notify('Your task was added.');
      return;
    }
    if (!session) throw new Error('Please sign in before adding a task.');

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        user_id: session.id,
        title,
        priority,
        due_date: dueDate,
        completed: false,
        stopped: false
      })
      .select('*')
      .single();

    if (error) throw error;

    setTasks(current => [mapTask(data), ...current]);
    addNotification('Task created', `“${title}” was added to your workspace.`);
    notify('Your task was added.');
  }
  async function deleteTask(task) {
    setBusyId(task.id);
    try {
      if (presentationMode) {
        const response = await fetch(`${jsonPlaceholderTodos}/${task.id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error(`Could not delete presentation task (${response.status}).`);
        setTasks(current => current.filter(item => item.id !== task.id));
        addNotification('Task deleted', `“${task.title}” was removed from this view.`);
        notify('Task removed from this view.');
        return;
      }
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', task.id);
      if (error) throw error;
      setTasks(current => current.filter(item => item.id !== task.id));
      addNotification('Task deleted', `“${task.title}” was removed from this view.`);
      notify('Task removed from this view.');
    } catch (error) { notify(error.message || 'Delete failed.'); }
    finally { setBusyId(null); }
  }
  async function toggleComplete(task) {
    const updated = { ...task, completed: !task.completed, stopped: false };
    try {
      if (presentationMode) {
        const response = await fetch(`${jsonPlaceholderTodos}/${task.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ completed: updated.completed })
        });
        if (!response.ok) throw new Error(`Could not update presentation task (${response.status}).`);
        setTasks(current => current.map(item => item.id === task.id ? updated : item));
        notify(task.completed ? 'Task moved back to running.' : 'Task marked as completed.');
        return;
      }
      const { data, error } = await supabase
        .from('tasks')
        .update({ completed: updated.completed, stopped: false })
        .eq('id', task.id)
        .select()
        .single();
      if (error) throw error;
      const mappedTask = mapTask(data);
      setTasks(current => current.map(item => item.id === task.id ? mappedTask : item));
      notify(task.completed ? 'Task moved back to running.' : 'Task marked as completed.');
    } catch (error) { notify(error.message || 'Update failed.'); }
  }
  async function updateTask(updated) {
    try {
      if (presentationMode) {
        const response = await fetch(`${jsonPlaceholderTodos}/${updated.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: updated.id,
            title: updated.title,
            completed: Boolean(updated.completed),
            userId: 1,
            priority: updated.priority,
            dueDate: updated.dueDate,
            stopped: Boolean(updated.stopped)
          })
        });
        if (!response.ok) throw new Error(`Could not update presentation task (${response.status}).`);
        setTasks(current => current.map(task => task.id === updated.id ? mapPresentationTask(updated) : task));
        setModal(null); notify('Task details updated.');
        return;
      }
      const { data, error } = await supabase
        .from('tasks')
        .update({
          title: updated.title,
          priority: updated.priority,
          due_date: updated.dueDate,
          completed: updated.completed,
          stopped: updated.stopped
        })
        .eq('id', updated.id)
        .select()
        .single();

      if (error) throw error;

      const mappedTask = mapTask(data);
      setTasks(current => current.map(task => task.id === updated.id ? mappedTask : task));
      setModal(null); notify('Task details updated.');
    } catch (error) { notify(error.message || 'Update failed.'); }
  }
  async function stopTask(task) {
    const updated = { ...task, stopped: !task.stopped, completed: false };
    try {
      if (presentationMode) {
        const response = await fetch(`${jsonPlaceholderTodos}/${task.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stopped: updated.stopped, completed: false })
        });
        if (!response.ok) throw new Error(`Could not update presentation task (${response.status}).`);
        setTasks(current => current.map(item => item.id === task.id ? updated : item));
        notify(task.stopped ? 'Task resumed.' : 'Task moved to stopped.');
        return;
      }
      const { data, error } = await supabase
        .from('tasks')
        .update({ stopped: updated.stopped, completed: false })
        .eq('id', task.id)
        .select()
        .single();
      if (error) throw error;
      const mappedTask = mapTask(data);
      setTasks(current => current.map(item => item.id === task.id ? mappedTask : item));
      notify(task.stopped ? 'Task resumed.' : 'Task moved to stopped.');
    } catch (error) { notify(error.message || 'Update failed.'); }
  }
  function logout() { setModal({ type: 'logout' }); }
  const stats = useMemo(() => ({
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    running: tasks.filter(t => !t.completed && !t.stopped).length,
    stopped: tasks.filter(t => t.stopped).length,
  }), [tasks]);
  const unreadCount = notifications.filter(n => n.unread).length;
  const globalSearchResults = tasks.filter(task => task.title.toLowerCase().includes(search.toLowerCase())).slice(0, 5);

  function loginUser(user) {
    const name =
      user.user_metadata?.name ||
      user.email?.split('@')[0] ||
      'User';

    setSession(user);
    setActiveUser(name);
    navigate('/dashboard');
  }

  function logoutUser() {
    localStorage.removeItem('taskflow-session');
    setSession(null);
    setModal(null);
    navigate('/login');
  }

  function protectedPage(page) {
    return presentationMode || session ? page : <Navigate to="/login" replace />;
  }

  return (
    <div className={`app-root theme-${theme} font-${fontScale}`}>
      <Routes>
        <Route path="/" element={<HomePage onEnter={() => navigate(presentationMode || session ? '/dashboard' : '/login')} theme={theme} setTheme={setTheme} />} />
        <Route path="/login" element={presentationMode || session ? <Navigate to="/dashboard" replace /> : <LoginPage onLogin={loginUser} />} />
        <Route path="/dashboard" element={protectedPage(<WorkspaceShell {...shellProps()}><DashboardPage {...pageProps()} /></WorkspaceShell>)} />
        <Route path="/tasks" element={protectedPage(<WorkspaceShell {...shellProps()}><TasksPage {...pageProps()} /></WorkspaceShell>)} />
        <Route path="/calendar" element={protectedPage(<WorkspaceShell {...shellProps()}><CompactCalendarPage {...pageProps()} /></WorkspaceShell>)} />
        <Route path="/analytics" element={protectedPage(<WorkspaceShell {...shellProps()}><AnalyticsPage {...pageProps()} /></WorkspaceShell>)} />
        <Route path="/team" element={protectedPage(<WorkspaceShell {...shellProps()}><TeamPage team={team} activeUser={activeUser} setActiveUser={setActiveUser} navigate={navigate} notify={notify} /></WorkspaceShell>)} />
        <Route path="/settings" element={protectedPage(<WorkspaceShell {...shellProps()}><SettingsPage theme={theme} setTheme={setTheme} fontScale={fontScale} setFontScale={setFontScale} notify={notify} activeUser={activeUser} /></WorkspaceShell>)} />
        <Route path="/help" element={protectedPage(<WorkspaceShell {...shellProps()}><HelpPage /></WorkspaceShell>)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {searchOpen && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setSearchOpen(false)}><div className="command-modal"><div className="command-search"><Search size={18}/><input autoFocus placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} /><kbd>ESC</kbd><button className="icon-button" onClick={() => {setSearchOpen(false);setSearch('');}}><X size={17}/></button></div><div className="command-label">TASK RESULTS</div>{globalSearchResults.map(task => <button className="command-result" key={task.id} onClick={() => {setSearchOpen(false);setSearch('');navigate('/tasks');}}><ClipboardList size={16}/><span>{task.title}</span><ArrowRight size={15}/></button>)}{globalSearchResults.length === 0 && <p className="muted center pad">No matching tasks found.</p>}</div></div>}
      {modal && <Modal modal={modal} close={() => setModal(null)} onAdd={addTask} onUpdate={updateTask} onDelete={deleteTask} onLogout={logoutUser} />}
      {toast && <div className="toast"><span className="toast-check"><Check size={14}/></span>{toast}</div>}
    </div>
  );

  function shellProps() { return { location, navigate, tasks, loading, stats, theme, setTheme, unreadCount, notifications, setNotifications, notificationOpen, setNotificationOpen, emailOpen, setEmailOpen, profileOpen, setProfileOpen, sidebarOpen, setSidebarOpen, searchOpen, setSearchOpen, logout, apiError, activeUser, setActiveUser, presentationMode }; }
  function pageProps() { return { tasks, loading, stats, apiError, addTask, deleteTask, toggleComplete, updateTask, stopTask, busyId, setModal, notify, navigate }; }
}

function HomePage({ onEnter, theme, setTheme }) {
  const features = [
    { icon: ClipboardList, title: 'Smart Task Management', text: 'Add, edit and track your tasks with ease.' },
    { icon: CalendarDays, title: 'Interactive Calendar', text: 'Plan your schedule visually.' },
    { icon: ChartNoAxesCombined, title: 'Detailed Analytics', text: 'Track your progress with insights.' },
    { icon: Users, title: 'Team Collaboration', text: 'Work together seamlessly.' },
  ];
  return <div className={`home-page ${theme === 'dim' ? 'home-page-dim' : ''}`}>
    <header className="home-nav">
      <a className="brand home-brand" href="/" aria-label="TaskFlow home"><span className="brand-symbol"><Check size={19}/></span><span>TASKFLOW</span></a>
      <nav className="home-links"><a className="home-active" href="/">Home</a><a href="#about">About</a><a href="#features">Features</a><a href="#faq">FAQ</a><a href="#contact">Contact</a></nav>
      <div className="home-theme" role="group" aria-label="Choose landing page appearance">
        <button className={theme === 'light' ? 'active' : ''} type="button" onClick={() => setTheme('light')} aria-label="Use light appearance" aria-pressed={theme === 'light'}><Sun size={14}/></button>
        <button className={theme === 'dim' ? 'active' : ''} type="button" onClick={() => setTheme('dim')} aria-label="Use dim appearance" aria-pressed={theme === 'dim'}><Moon size={14}/></button>
      </div>
    </header>
    <main>
      <section className="hero reference-hero">
        <div className="hero-copy">
          <h1>Organize.<br/>Plan. <span>Achieve.</span></h1>
          <p>The modern task manager to help you stay focused, boost productivity and turn ideas into results.</p>
          <div className="hero-actions"><button className="button button-purple" onClick={onEnter}>Go to Dashboard <ArrowRight size={16}/></button><a className="button home-learn" href="#features">Learn More</a></div>
          <div className="hero-proof reference-proof"><div><Check size={17}/><strong>10K+</strong><small>Active Users</small></div><div><Activity size={17}/><strong>99%</strong><small>Productivity Boost</small></div><div><span className="proof-star">★</span><strong>4.9/5</strong><small>User Rating</small></div></div>
        </div>
        <div className="hero-art reference-art" aria-label="Task checklist and clock illustration">
          <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
          <div className="floating-bubble bubble-one"/><div className="floating-bubble bubble-two"/>
          <div className="reference-check-board"><div className="board-top"><span>MY TASKS</span><MoreHorizontal size={18}/></div>{['Plan the week','Review project','Finish the design','Share an update'].map((item,i)=><div className="board-task" key={item}><span className="board-check"><Check size={13}/></span><span>{item}</span><i style={{width:`${[75,55,68,42][i]}%`}}/></div>)}</div>
          <div className="reference-clock"><div className="clock-hand clock-hour"/><div className="clock-hand clock-minute"/><span>12</span><i/></div>
        </div>
      </section>
      <section className="reference-features" id="features"><div className="feature-heading"><h2>Powerful <span>Features</span></h2><p>Everything you need to manage your tasks efficiently.</p></div><div className="feature-grid">{features.map(({icon:Icon,title,text})=><article className="feature-glass" key={title}><span className="feature-icon"><Icon size={22}/></span><strong>{title}</strong><p>{text}</p></article>)}</div></section>
      <footer className="home-footer" id="contact"><span>© 2026 TaskFlow</span><span>Organize. Plan. Achieve.</span></footer>
    </main>
  </div>;
}

function WorkspaceShell({ children, location, navigate, theme, setTheme, unreadCount, notifications, setNotifications, notificationOpen, setNotificationOpen, emailOpen, setEmailOpen, profileOpen, setProfileOpen, sidebarOpen, setSidebarOpen, setSearchOpen, logout, activeUser, setActiveUser, presentationMode }) {
  const current = navItems.find(item => item.path === location.pathname);
  const pageTitle = current?.label || (location.pathname === '/settings' ? 'Settings' : 'Help centre');
  const activeInitials = activeUser === 'Pheel' ? 'PH' : 'MT';
  return   <div className="workspace-layout"><aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}><a className="brand side-brand" href="/dashboard"><span className="brand-symbol">T</span><span>taskflow<span className="brand-period">.</span></span></a><div className="workspace-switch"><div className="workspace-logo">TF</div><div><strong>TaskFlow project</strong><small>Student workspace</small></div><ChevronDown size={15}/></div><div className="nav-caption">WORKSPACE</div><nav className="side-nav">{navItems.map(item => <button key={item.path} className={`nav-link ${location.pathname === item.path ? 'active' : ''}`} onClick={() => navigate(item.path)}><item.icon size={17}/><span>{item.label}</span>{item.label === 'Tasks' && <em>12</em>}</button>)}</nav><div className="nav-caption tools-caption">PREFERENCES</div><nav className="side-nav"><button className={`nav-link ${location.pathname === '/settings' ? 'active' : ''}`} onClick={() => navigate('/settings')}><Settings size={17}/><span>Settings</span></button><button className={`nav-link ${location.pathname === '/help' ? 'active' : ''}`} onClick={() => navigate('/help')}><CircleHelp size={17}/><span>Help centre</span></button></nav><div className="sidebar-spacer"/><div className="sidebar-tip"><div className="tip-spark"><Sparkles size={16}/></div><strong>One task at a time.</strong><p>Keep the next step clear and finish it before moving on.</p><div className="tip-decoration">✳</div></div><button className="nav-link logout-link" onClick={logout}><LogOut size={17}/><span>Log out</span></button><div className="side-profile"><div className="user-avatar">{activeInitials}</div><div><strong>{activeUser}</strong><small>{activeUser === 'Pheel' ? 'Designer' : 'Workspace owner'}</small></div><MoreHorizontal size={18}/></div></aside>
    <div className="workspace-main"><header className="topbar"><button className="mobile-menu icon-button" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu size={19}/></button><div className="top-breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{pageTitle}</strong></div><div className="top-actions"><button className="top-search" onClick={() => setSearchOpen(true)}><Search size={15}/><span>Search anything...</span><kbd>⌘ K</kbd></button><button className="icon-button theme-quick" title="Toggle appearance" onClick={() => setTheme(theme === 'light' ? 'dim' : 'light')}>{theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}</button><div className="popover-wrap"><button className={`icon-button notification-button ${emailOpen ? 'is-open' : ''}`} title="Inbox" onClick={() => {setEmailOpen(!emailOpen);setNotificationOpen(false);setProfileOpen(false);}}><Mail size={18}/>{emailOpen && <i className="notification-dot"/>}</button>{emailOpen && <div className="popover email-popover"><div className="popover-heading"><strong>Inbox</strong><span className="inbox-count">2 messages</span></div><div className="notification-item unread"><span className="notification-icon"><Mail size={15}/></span><div><strong>Welcome to TaskFlow</strong><p>Your workspace is ready. Explore your dashboard and create your first task.</p><small>Today · TaskFlow team</small></div></div><div className="notification-item"><span className="notification-icon"><Sparkles size={15}/></span><div><strong>Your productivity note</strong><p>Remember: progress matters more than perfection.</p><small>Today · TaskFlow team</small></div></div></div>}</div><div className="popover-wrap"><button className={`icon-button notification-button ${notificationOpen ? 'is-open' : ''}`} title="Notifications" onClick={() => {setNotificationOpen(!notificationOpen);setEmailOpen(false);setProfileOpen(false);}}><Bell size={18}/>{unreadCount > 0 && <i className="notification-dot"/>}</button>{notificationOpen && <div className="popover notification-popover"><div className="popover-heading"><strong>Notifications</strong><button onClick={() => setNotifications(list => list.map(n => ({...n, unread:false})))}>Mark all read</button></div>{notifications.slice(0,5).map(n => <div className={`notification-item ${n.unread ? 'unread' : ''}`} key={n.id}><span className="notification-icon"><Bell size={15}/></span><div><strong>{n.title}</strong><p>{n.body}</p><small>{n.time}</small></div></div>)}{notifications.length === 0 && <p className="muted pad">You're all caught up.</p>}</div>}</div><div className="popover-wrap"><button className="profile-trigger" onClick={() => {setProfileOpen(!profileOpen);setNotificationOpen(false);setEmailOpen(false);}}><span className="user-avatar small-avatar">{activeInitials}</span><span className="profile-name">{activeUser}</span><ChevronDown size={14}/></button>{profileOpen && <div className="popover profile-popover"><div className="profile-pop-head"><span className="user-avatar">{activeInitials}</span><div><strong>{activeUser}</strong><small>{activeUser === "Pheel" ? "pheel@taskflow.demo" : "mtrimz@taskflow.demo"}</small></div></div><button onClick={() => navigate('/settings')}><UserRound size={15}/> Profile & settings</button><button onClick={logout}><LogOut size={15}/> Log out</button></div>}</div></div></header><div className="page-container">{children}</div></div>{sidebarOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}/> }</div>;
}

function PageHeading({ eyebrow, title, accent, description, action }) { return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title} <span>{accent}</span></h1><p className="page-description">{description}</p></div>{action}</div>; }
function DashboardPage({ tasks, loading, stats, apiError, addTask, deleteTask, toggleComplete, stopTask, busyId, setModal, notify, navigate }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const today = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const currentTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const visible = tasks.filter(t => (filter === 'All' || (filter === 'Completed' && t.completed) || (filter === 'Running' && !t.completed && !t.stopped)) && t.title.toLowerCase().includes(search.toLowerCase())).slice(0,4);
  const completion = stats.total ? Math.round(stats.completed / stats.total * 100) : 0;
  const chartValues = [22, 48, 35, 57, 51, 72, 83];
  const activity = [
    { icon: Plus, tone: 'purple', text: tasks[0] ? `You added a new task: ${tasks[0].title}` : 'Your workspace is ready', time: 'Just now' },
    { icon: Check, tone: 'green', text: tasks.find(t=>t.completed) ? `You completed: ${tasks.find(t=>t.completed).title}` : 'Your progress will appear here', time: 'Today' },
    { icon: Trash2, tone: 'red', text: 'Task activity is tracked in this workspace', time: 'Today' },
  ];
  return <div className="reference-dashboard">
    <div className="reference-welcome"><div><h1>Welcome back, {localStorage.getItem('taskflow-user') || 'Mtrimz'}! <span>👋</span></h1><p>Let’s get things done today.</p></div><div className="dashboard-date" title={now.toLocaleString()}><CalendarDays size={14}/><span><b>{today}</b><strong>{currentTime}</strong></span></div></div>
    <div className="stats-grid reference-stats">
      <StatCard label="Total Tasks" value={loading?'—':stats.total} note="Across your workspace" icon={CheckCheck} tone="purple"/>
      <StatCard label="Completed" value={loading?'—':stats.completed} note="Great progress" icon={Check} tone="green"/>
      <StatCard label="Running" value={loading?'—':stats.running} note="Ready for your focus" icon={Activity} tone="blue"/>
      <StatCard label="Stopped" value={loading?'—':stats.stopped} note="Paused tasks" icon={PanelLeftClose} tone="amber"/>
    </div>
    <div className="reference-dashboard-grid">
      <section className="surface-card reference-chart-card">
        <div className="card-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h2>Project Analytics</h2></div><button className="chart-period" onClick={()=>notify(`Current completion rate: ${completion}%`)}>This Month <ChevronDown size={14}/></button></div>
        <div className="reference-chart"><div className="chart-y-labels"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div><svg viewBox="0 0 620 230" role="img" aria-label="Illustrative weekly task activity trend"><defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7659e8" stopOpacity=".35"/><stop offset="100%" stopColor="#7659e8" stopOpacity=".02"/></linearGradient></defs><path d="M20 188 C70 160 78 95 145 108 S210 158 270 126 S330 70 385 90 S455 125 500 65 S565 45 600 25 L600 210 L20 210 Z" fill="url(#chartFill)"/><path d="M20 188 C70 160 78 95 145 108 S210 158 270 126 S330 70 385 90 S455 125 500 65 S565 45 600 25" fill="none" stroke="#7456df" strokeWidth="4" strokeLinecap="round"/>{[[20,188],[145,108],[270,126],[385,90],[500,65],[600,25]].map(([x,y])=><circle key={x} cx={x} cy={y} r="6" fill="#7456df"/>)}<rect x="345" y="48" width="74" height="31" rx="15" fill="#6546d8"/><text x="382" y="69" textAnchor="middle" fontSize="15" fontWeight="700" fill="white">{completion}%</text></svg></div>
        <div className="chart-days">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=><span key={day}>{day}</span>)}</div>
        <div className="chart-caption"><span><i className="legend-dot purple-dot"/>Task activity trend</span><strong>{completion}% complete</strong></div>
      </section>
      <section className="surface-card reference-todo-card">
        <div className="card-heading"><h2>To-Do List</h2><button className="text-button" onClick={()=>navigate('/tasks')}>View All <ArrowRight size={14}/></button></div>
        <div className="reference-filter">{['All','Running','Completed'].map(item=><button className={filter===item?'selected':''} key={item} onClick={()=>setFilter(item)}>{item}</button>)}</div>
        {apiError&&<div className="inline-error">{apiError}</div>}
        {loading?<LoadingRows/>:visible.length===0?<EmptyState title="No tasks found" text="Add a task to get started."/>:<div className="reference-todo-list">{visible.map(task=><div className={`reference-todo-row ${task.completed?'is-complete':''}`} key={task.id}><button className={`task-checkbox ${task.completed?'checked':''}`} onClick={()=>toggleComplete(task)} aria-label="Toggle completion">{task.completed&&<Check size={13}/>}</button><button className="reference-todo-title" onClick={()=>setModal({type:'edit',task})}>{task.title}</button><span className={`priority-pill ${task.priority?.toLowerCase()||'medium'}`}>{task.priority||'Medium'}</span><button className="todo-more" title="More task actions" onClick={()=>setModal({type:'edit',task})}><MoreHorizontal size={17}/></button></div>)}</div>}
        <button className="add-inline" onClick={()=>setModal({type:'add'})}><Plus size={15}/> Add a new task</button>
      </section>
      <section className="surface-card reference-activity-card"><div className="card-heading"><h2>Recent Activity</h2><button className="text-button" onClick={()=>navigate('/tasks')}>View All <ArrowRight size={14}/></button></div><div className="reference-activity-list">{activity.map((item,i)=><div className="reference-activity" key={i}><span className={`activity-icon ${item.tone}`}><item.icon size={14}/></span><p>{item.text}</p><small>{item.time}</small></div>)}</div></section>
      <aside className="reference-focus-card"><div><p>Stay Focused!</p><span>A productive mind<br/>builds a better future.</span><button onClick={()=>navigate('/help')}>Explore Tips <ArrowRight size={14}/></button></div><div className="focus-bell"><Bell size={55}/><i/></div></aside>
    </div>
  </div>;
}

function StatCard({label,value,note,icon:Icon,tone}) { return <article className="stat-card"><div className="stat-card-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={17}/></span></div><strong className="stat-value">{value}</strong><small>{note}</small></article>; }
function TaskRow({task,onToggle,onDelete,onEdit,onStop,busy}) { return <div className={`task-row ${task.completed?'is-complete':''} ${task.stopped?'is-stopped':''}`}><button className={`task-checkbox ${task.completed?'checked':''}`} onClick={()=>onToggle(task)} aria-label="Toggle completion">{task.completed&&<Check size={13}/>}</button><div className="task-row-copy"><strong>{task.title}</strong><small><span className={`priority-dot ${task.priority?.toLowerCase()||'medium'}`}/>{task.priority||'Medium'} priority <i>·</i> Due {task.dueDate||'Not set'}</small></div><span className={`status-badge ${task.completed?'done':task.stopped?'stopped':'running'}`}>{task.completed?'Completed':task.stopped?'Stopped':'Running'}</span><div className="task-row-actions"><button title="Edit task" onClick={onEdit}><Pencil size={14}/></button><button title={task.stopped?'Resume task':'Stop task'} onClick={()=>onStop(task)}><PanelLeftClose size={14}/></button><button title="Delete task" onClick={()=>onDelete(task)} disabled={busy}>{busy?<span className="tiny-spinner"/>:<Trash2 size={14}/>}</button></div></div>; }
function LoadingRows(){return <div className="loading-rows">{[1,2,3,4].map(n=><div key={n}><i/><span/><b/></div>)}</div>}
function EmptyState({title,text}){return <div className="empty-state"><div className="empty-icon"><ClipboardList size={22}/></div><strong>{title}</strong><p>{text}</p></div>}
function TasksPage({tasks,loading,apiError,addTask,deleteTask,toggleComplete,updateTask,stopTask,busyId,setModal}) { const [filter,setFilter]=useState('All');const [query,setQuery]=useState('');const filtered=tasks.filter(t=>(filter==='All'||(filter==='Running'&&!t.completed&&!t.stopped)||(filter==='Completed'&&t.completed)||(filter==='Stopped'&&t.stopped))&&t.title.toLowerCase().includes(query.toLowerCase()));return <><PageHeading eyebrow="YOUR WORKSPACE" title="All your" accent="tasks." description="Add the details, set a priority, and keep track of deadlines." action={<button className="button button-purple" onClick={()=>setModal({type:'add'})}><Plus size={16}/> New task</button>}/><TaskTools tasks={tasks}/><div className="surface-card page-card"><div className="list-page-toolbar"><div className="filter-pills">{['All','Running','Completed','Stopped'].map(x=><button key={x} className={filter===x?'selected':''} onClick={()=>setFilter(x)}>{x}<span>{x==='All'?tasks.length:x==='Running'?tasks.filter(t=>!t.completed&&!t.stopped).length:x==='Completed'?tasks.filter(t=>t.completed).length:tasks.filter(t=>t.stopped).length}</span></button>)}</div><label className="inline-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your tasks"/></label></div>{apiError&&<div className="inline-error">{apiError}</div>}{loading?<LoadingRows/>:filtered.length===0?<EmptyState title="No tasks match" text="Try changing your filters or add a new task."/>:<div className="task-list full-task-list">{filtered.map(task=><TaskRow key={task.id} task={task} onToggle={toggleComplete} onDelete={deleteTask} onEdit={()=>setModal({type:'edit',task})} onStop={stopTask} busy={busyId===task.id}/>)}</div>}</div></>; }
function CalendarPage({tasks,loading,setModal}) { const [month,setMonth] = useState(new Date());const year=month.getFullYear(),m=month.getMonth();const first=new Date(year,m,1).getDay();const days=new Date(year,m+1,0).getDate();const cells=[...Array(first).fill(null),...Array.from({length:days},(_,i)=>i+1)];const tasksForDay=day=>tasks.filter(t=>t.dueDate===`${year}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`);return <><PageHeading eyebrow="PLAN AHEAD" title="Your" accent="calendar." description="Check upcoming dates and plan the work around them." action={<button className="button button-purple" onClick={()=>setModal({type:'add'})}><Plus size={16}/> Add task</button>}/><section className="surface-card calendar-card"><div className="calendar-head"><div><p className="eyebrow">YOUR SCHEDULE</p><h2>{month.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h2></div><div className="calendar-controls"><button className="icon-button" onClick={()=>setMonth(new Date(year,m-1,1))}><ChevronLeft size={18}/></button><button className="today-button" onClick={()=>setMonth(new Date())}>Today</button><button className="icon-button" onClick={()=>setMonth(new Date(year,m+1,1))}><ChevronRight size={18}/></button></div></div><div className="calendar-grid">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><div className="calendar-weekday" key={d}>{d}</div>)}{cells.map((day,i)=><div className={`calendar-day ${!day?'blank':''} ${day===new Date().getDate()&&m===new Date().getMonth()&&year===new Date().getFullYear()?'is-today':''}`} key={i}>{day&&<><span className="day-number">{day}</span>{tasksForDay(day).slice(0,2).map(t=><div key={t.id} className={`calendar-event ${t.completed?'event-done':''}`} title={t.title}>{t.title}</div>)}{tasksForDay(day).length>2&&<small className="more-events">+{tasksForDay(day).length-2} more</small>}</>}</div>)}</div>{loading&&<p className="muted small">Loading your tasks…</p>}<div className="calendar-legend"><span><i className="legend-dot purple-dot"/>Task due</span><span><i className="legend-dot green-dot"/>Completed</span></div></section></>; }
function AnalyticsPage({tasks,loading,stats}) { const completion=stats.total?Math.round(stats.completed/stats.total*100):0;const bars=[{label:'Completed',value:stats.completed,color:'purple'},{label:'Running',value:stats.running,color:'blue'},{label:'Stopped',value:stats.stopped,color:'amber'}];const max=Math.max(1,...bars.map(b=>b.value));const priorities=['High','Medium','Low'].map(p=>({label:p,value:tasks.filter(t=>t.priority===p).length}));return <><PageHeading eyebrow="SEE YOUR MOMENTUM" title="Project" accent="analytics." description="A summary of the tasks currently in the project." action={<span className="data-source"><span className="online-dot"/> Live from task data</span>}/><div className="analytics-top"><StatCard label="Total tasks" value={loading?'—':stats.total} note="Loaded from TaskFlow API" icon={ClipboardList} tone="purple"/><StatCard label="Completion rate" value={loading?'—':`${completion}%`} note="Calculated from completed tasks" icon={CheckCheck} tone="green"/><StatCard label="Active work" value={loading?'—':stats.running} note="Tasks still in progress" icon={Activity} tone="blue"/></div><div className="analytics-grid"><section className="surface-card chart-card"><div className="card-heading"><div><p className="eyebrow">WORKSPACE BREAKDOWN</p><h2>Task status</h2></div><span className="round-icon purple"><ChartNoAxesCombined size={17}/></span></div><div className="bar-chart">{bars.map(bar=><div className="bar-column" key={bar.label}><strong>{bar.value}</strong><div className="bar-track"><div className={`bar-fill ${bar.color}`} style={{height:`${bar.value/max*100}%`}}/></div><span>{bar.label}</span></div>)}</div><p className="chart-footnote">Counts update automatically when you add, complete, stop or delete tasks.</p></section><section className="surface-card chart-card"><div className="card-heading"><div><p className="eyebrow">PRIORITY MIX</p><h2>Where to focus</h2></div><Flag size={18} className="muted-icon"/></div><div className="priority-breakdown">{priorities.map((p,i)=><div className="priority-line" key={p.label}><div><span className={`priority-dot ${p.label.toLowerCase()}`}/><strong>{p.label} priority</strong><b>{p.value}</b></div><div className="priority-track"><span className={`priority-fill p${i}`} style={{width:`${stats.total?p.value/stats.total*100:0}%`}}/></div></div>)}</div><div className="insight-note"><Sparkles size={16}/><span>{stats.running>0?`You have ${stats.running} running tasks. Pick one and give it your focus.`:'Your task list is clear. Add a new goal when you are ready.'}</span></div></section></div></>; }
function TeamPage({team, activeUser, setActiveUser, navigate, notify}) {
  function switchUser(person) {
    setActiveUser(person.name);
    notify(`${person.name} is now the active profile.`);
  }
  return <>
    <PageHeading eyebrow="PROJECT TEAM" title="Your" accent="team." description="Choose an active project profile or update profile details." action={<button className="button button-purple" onClick={()=>navigate('/settings')}><UserRound size={16}/> Edit profiles</button>} />
    <div className="team-grid">{team.map(person => <article className="surface-card member-card" key={person.email}>
      <div className={`member-avatar ${person.color}`}>{person.initials}</div>
      <h3>{person.name}</h3><p>{person.role}</p>
      <div className="member-email"><Mail size={14}/>{person.email}</div>
      <span className="member-status"><i className="online-dot"/> {activeUser === person.name ? 'Active profile' : 'Project member'}</span>
      <button className="button button-quiet team-switch" onClick={()=>switchUser(person)} disabled={activeUser === person.name}>{activeUser === person.name ? 'Signed in' : 'Use this profile'}</button>
    </article>)}</div>
    <div className="team-note"><Users size={18}/><div><strong>Change or edit a user</strong><p>Use “Use this profile” to switch the active account. Profile details can be updated in Settings.</p></div></div>
  </>;
}

function SettingsPage({theme,setTheme,fontScale,setFontScale,notify,activeUser}) {
  return <>
    <PageHeading eyebrow="WORKSPACE SETTINGS" title="Preferences" accent="" description="Change the appearance and review the active project profile."/>
    <div className="settings-layout">
      <section className="surface-card settings-section">
        <div className="settings-title"><span className="round-icon purple"><Sun size={17}/></span><div><h2>Appearance</h2><p>Choose the view that is easiest to use.</p></div></div>
        <div className="setting-row"><div><strong>Display theme</strong><small>Use the light or soft dim theme.</small></div><div className="theme-options"><button className={theme==='light'?'chosen':''} onClick={()=>setTheme('light')}><Sun size={16}/> Light</button><button className={theme==='dim'?'chosen':''} onClick={()=>setTheme('dim')}><Moon size={16}/> Soft dim</button></div></div>
        <div className="setting-row"><div><strong>Text size</strong><small>Make interface text easier to read.</small></div><select value={fontScale} onChange={e=>setFontScale(e.target.value)}><option value="normal">Default</option><option value="large">Larger text</option><option value="larger">Largest text</option></select></div>
      </section>
      <section className="surface-card settings-section">
        <div className="settings-title"><span className="round-icon blue"><UserRound size={17}/></span><div><h2>Active profile</h2><p>Profile selected for this device.</p></div></div>
        <div className="profile-settings"><div className="user-avatar big-avatar">{activeUser === 'Pheel' ? 'PH' : 'MT'}</div><div><strong>{activeUser}</strong><small>{activeUser === 'Pheel' ? 'pheel@taskflow.demo' : 'mtrimz@taskflow.demo'}</small></div><span className="demo-label">Project profile</span></div>
      </section>
      <button className="button button-purple save-settings" onClick={()=>notify('Preferences saved on this device.')}><Check size={16}/> Save preferences</button>
    </div>
  </>;
}

function HelpPage() {
  const faqs=[
    ['How are tasks loaded?','TaskFlow loads tasks from the local TaskFlow REST API when the app starts.'],
    ['Are new tasks saved permanently?','Yes. Create, edit, status, and delete operations are saved in server/tasks.json.'],
    ['Why do analytics change?','The analytics use the current task list. Completing, stopping, adding or deleting tasks changes the counts.'],
    ['What does stopped mean?','Stopped is a project status stored by the local API alongside completed and priority fields.'],
    ['How do I switch profiles?','Open Team, then choose “Use this profile” on Mtrimz or Pheel.']
  ];
  const [open,setOpen]=useState(0);
  return <>
    <PageHeading eyebrow="HELP" title="Project" accent="guides." description="Short answers for using this TaskFlow prototype."/>
    <div className="help-layout"><section className="surface-card faq-card"><div className="card-heading"><div><p className="eyebrow">COMMON QUESTIONS</p><h2>Frequently asked</h2></div><CircleHelp size={19} className="muted-icon"/></div>{faqs.map(([q,a],i)=><div className="faq-item" key={q}><button onClick={()=>setOpen(open===i?-1:i)}><strong>{q}</strong>{open===i?<X size={16}/>:<Plus size={16}/>}</button>{open===i&&<p>{a}</p>}</div>)}</section><aside className="surface-card help-contact"><div className="help-contact-icon"><Sparkles size={22}/></div><h2>About this project</h2><p>TaskFlow is a React prototype for managing project tasks, dates and progress.</p><a href="https://react.dev/learn" target="_blank" rel="noreferrer">React documentation <ExternalLink size={14}/></a></aside></div>
  </>;
}

function Modal({modal,close,onAdd,onUpdate,onDelete,onLogout}) {
  const [title,setTitle] = useState(modal.task?.title||'');
  const [priority,setPriority] = useState(modal.task?.priority||'Medium');
  const [dueDate,setDueDate] = useState(modal.dueDate||modal.task?.dueDate||new Date().toISOString().slice(0,10));
  const [saving,setSaving] = useState(false);
  if(modal.type==='logout') return <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&close()}><div className="dialog small-dialog"><button className="dialog-close" onClick={close}><X size={17}/></button><div className="dialog-icon warning"><LogOut size={20}/></div><h2>Leave the workspace?</h2><p>You will return to the TaskFlow opening page.</p><div className="dialog-actions"><button className="button button-quiet" onClick={close}>Stay here</button><button className="button button-dark" onClick={onLogout}>Log out <ArrowRight size={15}/></button></div></div></div>;
  async function submit(e){e.preventDefault();if(!title.trim())return;setSaving(true);try{if(modal.type==='edit')onUpdate({...modal.task,title:title.trim(),priority,dueDate});else{await onAdd(title.trim(),priority,dueDate);close();}}catch(error){alert(error.message||'Something went wrong.');}finally{setSaving(false);}}
  return <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&close()}><form className="dialog" onSubmit={submit}><button type="button" className="dialog-close" onClick={close}><X size={17}/></button><div className="dialog-icon"><Plus size={20}/></div><p className="eyebrow">TASK DETAILS</p><h2>{modal.type==='edit'?'Edit task':'Add task'}</h2><p className="dialog-subtitle">Enter the task name and choose a priority and due date.</p><label className="form-label">Task name<input autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder="Example: Review project wireframes" maxLength={120}/></label><div className="form-two"><label className="form-label">Priority<select value={priority} onChange={e=>setPriority(e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label><label className="form-label">Due date<input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)}/></label></div><div className="dialog-actions"><button type="button" className="button button-quiet" onClick={close}>Cancel</button><button className="button button-purple" disabled={!title.trim()||saving}>{saving?'Saving…':modal.type==='edit'?'Save changes':'Add task'} <ArrowRight size={15}/></button></div></form></div>;
}

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('mtrimz@taskflow.demo');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      onLogin(data.user);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSaving(false);
    }
  }

  return <main className="login-page">
    <section className="login-brand"><a className="brand" href="/"><span className="brand-symbol">T</span>taskflow<span className="brand-period">.</span></a></section>
    <section className="login-card-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="login-icon"><UserRound size={22}/></div>
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Sign in to <span>TaskFlow</span></h1>
        <p className="login-copy">Use your project account to open your workspace.</p>
        {error && <div className="login-error">{error}</div>}
        <label className="form-label">Email address<input type="email" value={email} onChange={event => setEmail(event.target.value)} required /></label>
        <label className="form-label">Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} required /></label>
        <button className="button button-purple login-submit" disabled={saving}>{saving ? 'Signing in…' : 'Sign in'} <ArrowRight size={15}/></button>
        <div className="demo-login"><strong>Demo account</strong><span>mtrimz@taskflow.demo</span><span>Password: password123</span></div>
      </form>
    </section>
  </main>;
}

function CompactCalendarPage({tasks,loading,setModal}) {
  const today = new Date();
  const [month,setMonth] = useState(new Date(today.getFullYear(),today.getMonth(),1));
  const [selected,setSelected] = useState(today.toISOString().slice(0,10));
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year,monthIndex,1).getDay();
  const days = new Date(year,monthIndex+1,0).getDate();
  const cells = [...Array(first).fill(null),...Array.from({length:days},(_,index)=>index+1)];
  const dateKey = day => `${year}-${String(monthIndex+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
  const tasksForDay = day => tasks.filter(task => task.dueDate === dateKey(day));
  const dayTasks = tasks.filter(task => task.dueDate === selected);

  function selectDay(day) {
    if (!day) return;
    setSelected(dateKey(day));
  }

  function addForSelectedDay() {
    setModal({type:'add',dueDate:selected});
  }

  return <>
    <PageHeading eyebrow="PLAN AHEAD" title="Your" accent="calendar." description="Choose a day, review planned work, and edit the task details." action={<button className="button button-purple" onClick={addForSelectedDay}><Plus size={16}/> Add task</button>}/>
    <section className="surface-card calendar-layout">
      <div className="calendar-main">
        <div className="calendar-head">
          <div><p className="eyebrow">YOUR SCHEDULE</p><h2>{month.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h2></div>
          <div className="calendar-controls">
            <button className="icon-button" onClick={()=>setMonth(new Date(year,monthIndex-1,1))} aria-label="Previous month"><ChevronLeft size={18}/></button>
            <button className="today-button" onClick={()=>{setMonth(new Date());setSelected(today.toISOString().slice(0,10));}}>Today</button>
            <button className="icon-button" onClick={()=>setMonth(new Date(year,monthIndex+1,1))} aria-label="Next month"><ChevronRight size={18}/></button>
          </div>
        </div>
        <div className="calendar-grid">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day=><div className="calendar-weekday" key={day}>{day}</div>)}
          {cells.map((day,index)=><button type="button" className={`calendar-day ${!day?'blank':''} ${day&&dateKey(day)===selected?'is-selected':''} ${day===today.getDate()&&monthIndex===today.getMonth()&&year===today.getFullYear()?'is-today':''}`} key={index} onClick={()=>selectDay(day)} disabled={!day}>
            {day&&<><span className="day-number">{day}</span>{tasksForDay(day).slice(0,2).map(task=><span key={task.id} className={`calendar-event ${task.completed?'event-done':''}`}>{task.title}</span>)}{tasksForDay(day).length>2&&<small className="more-events">+{tasksForDay(day).length-2} more</small>}</>}
          </button>)}
        </div>
        {loading&&<p className="muted small">Loading your tasks…</p>}
      </div>
      <aside className="calendar-agenda">
        <div className="agenda-head"><div><p className="eyebrow">SELECTED DAY</p><h2>{new Date(selected+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}</h2></div><button className="icon-button" onClick={addForSelectedDay} title="Add task"><Plus size={17}/></button></div>
        {dayTasks.length===0?<div className="agenda-empty"><div className="empty-icon"><CalendarDays size={21}/></div><strong>Nothing planned</strong><p>Add a task to this day.</p><button className="button button-quiet" onClick={addForSelectedDay}><Plus size={14}/> Add task</button></div>:<div className="agenda-list">{dayTasks.map(task=><button type="button" className="agenda-item" key={task.id} onClick={()=>setModal({type:'edit',task})}><span className={`agenda-status ${task.completed?'done':task.stopped?'stopped':'running'}`}/><span><strong>{task.title}</strong><small>{task.priority||'Medium'} priority · {task.completed?'Completed':task.stopped?'Stopped':'Running'}</small></span><Pencil size={14}/></button>)}</div>}
      </aside>
    </section>
  </>;
}


export default App;
