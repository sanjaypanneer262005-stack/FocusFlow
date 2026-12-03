import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { addDays, differenceInCalendarDays, endOfDay, format, formatDistanceToNow, isSameDay, parseISO, startOfDay, subDays } from 'date-fns'
import {
  Activity, AlertCircle, Bell, CalendarDays, Check, CheckSquare2, ChevronDown,
  ChevronsLeft, ChevronsRight, CircleHelp, Clock3, Command, FolderKanban,
  LayoutDashboard, Menu, Moon, MoreHorizontal, Plus, Search, Settings,
  Sparkles, Sun, Timer, X,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAppData } from './context/useAppData.js'
import TasksPage from './pages/TasksPage.jsx'
import { ProjectsPage, ProjectDetailsPage } from './pages/ProjectsPages.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import AnalyticsPage from './pages/AnalyticsPage.jsx'
import FocusPage from './pages/FocusPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import './App.css'
import './styles/milestones.css'

const navigation = [
  { section: 'Workspace', items: [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'My Tasks', path: '/tasks', icon: CheckSquare2 },
    { label: 'Projects', path: '/projects', icon: FolderKanban },
    { label: 'Calendar', path: '/calendar', icon: CalendarDays },
    { label: 'Analytics', path: '/analytics', icon: Activity },
  ] },
  { section: 'Productivity', items: [{ label: 'Focus Timer', path: '/focus', icon: Timer }] },
]
const pageNames = {
  '/': 'Dashboard', '/tasks': 'My Tasks', '/projects': 'Projects',
  '/calendar': 'Calendar', '/analytics': 'Analytics', '/focus': 'Focus Timer',
  '/settings': 'Settings',
}

function readTheme() {
  try { return localStorage.getItem('focusflow_theme') === 'light' ? 'light' : 'dark' }
  catch { return 'dark' }
}

function ThemeButton({ theme, onToggle }) {
  const Icon = theme === 'dark' ? Sun : Moon
  return <button className="icon-button theme-button" onClick={onToggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title="Toggle theme"><Icon size={17} strokeWidth={1.8} /></button>
}

function Sidebar({ collapsed, mobileOpen, onCollapse, onClose, theme, onThemeToggle }) {
  return <>
    {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={onClose} />}
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}>
      <div className="brand-row">
        <div className="brand-mark"><span /><span /><span /><span /></div>
        {!collapsed && <span className="brand-name">focusflow<span className="brand-period">.</span></span>}
        <button className="icon-button collapse-button" onClick={onCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <ChevronsRight size={17} /> : <ChevronsLeft size={17} />}</button>
        <button className="icon-button mobile-close" onClick={onClose} aria-label="Close navigation"><X size={18} /></button>
      </div>
      <button className="workspace-switch">
        <div className="workspace-avatar">S</div>
        {!collapsed && <><span className="workspace-copy"><strong>Studio workspace</strong><small>Free plan</small></span><ChevronDown size={15} className="workspace-chevron" /></>}
      </button>
      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map((group) => <div className="nav-group" key={group.section}>
          {!collapsed && <p className="nav-section-label">{group.section}</p>}
          {group.items.map(({ label, path, icon: Icon, count }) => <NavLink key={path} to={path} end={path === '/'} onClick={onClose} title={collapsed ? label : undefined} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={18} strokeWidth={1.8} /><span className="nav-label">{label}</span>{!collapsed && count && <span className="nav-count">{count}</span>}
          </NavLink>)}
        </div>)}
      </nav>
      {!collapsed && <div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={16} /></div><strong>Make room to focus</strong><p>Upgrade for unlimited projects and more.</p><button>Explore plans <span>↗</span></button></div>}
      <div className="sidebar-bottom">
        <NavLink to="/settings" onClick={onClose} title={collapsed ? 'Settings' : undefined} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Settings size={18} strokeWidth={1.8} /><span className="nav-label">Settings</span></NavLink>
        <button className="nav-link sidebar-theme" onClick={onThemeToggle}><span className="theme-nav-icon">{theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}</span><span className="nav-label">Appearance</span><span className="theme-value">{theme === 'dark' ? 'Dark' : 'Light'}</span></button>
        <div className="sidebar-divider" />
        <button className="profile-row"><div className="profile-avatar">SK<span className="online-dot" /></div>{!collapsed && <><span className="profile-copy"><strong>Sanjay Kumar</strong><small>sanjay@focusflow.app</small></span><MoreHorizontal size={18} className="profile-more" /></>}</button>
      </div>
    </aside>
  </>
}

function Topbar({ title, onMenu, onThemeToggle, theme }) {
  return <header className="topbar">
    <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={onMenu}><Menu size={19} /></button>
    <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{title}</strong></div>
    <div className="topbar-actions">
      <NavLink className="search-trigger" aria-label="Search tasks" to="/tasks"><Search size={16} /><span>Search tasks...</span><kbd><Command size={11} /> K</kbd></NavLink>
      <NavLink className="quick-add" to="/tasks"><Plus size={16} strokeWidth={2.3} /><span>New task</span></NavLink>
      <span className="topbar-separator" />
      <ThemeButton theme={theme} onToggle={onThemeToggle} />
      <NavLink className="icon-button notification-button" aria-label="View recent activity" title="Recent activity" to="/analytics"><Bell size={17} strokeWidth={1.8} /><i /></NavLink>
      <button className="topbar-avatar" aria-label="Sanjay Kumar profile">SK</button>
    </div>
  </header>
}

function PageFrame({ children, className = '' }) { return <div className={`page-content ${className}`}>{children}</div> }

function DashboardShell() {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [theme, setTheme] = useState(readTheme)
  useEffect(() => {
    const updateTheme = (event) => setTheme(event.detail)
    window.addEventListener('focusflow:theme', updateTheme)
    return () => window.removeEventListener('focusflow:theme', updateTheme)
  }, [])
  const title = pageNames[location.pathname] || (location.pathname.startsWith('/projects/') ? 'Project details' : 'Not found')
  const toggleTheme = () => setTheme((current) => {
    const next = current === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('focusflow_theme', next) } catch { /* Storage can be unavailable in private browsing. */ }
    return next
  })
  return <div className="app-shell" data-theme={theme}>
    <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onCollapse={() => setCollapsed((value) => !value)} onClose={() => setMobileOpen(false)} theme={theme} onThemeToggle={toggleTheme} />
    <div className="main-column"><Topbar title={title} onMenu={() => setMobileOpen(true)} onThemeToggle={toggleTheme} theme={theme} /><main id="main-content" className="main-content"><Outlet /></main><footer className="app-footer"><span>© 2026 FocusFlow</span><span className="footer-links"><a href="mailto:support@focusflow.app"><CircleHelp size={13} /> Help center</a><span>•</span><a href="mailto:feedback@focusflow.app">Send feedback</a></span><span className="footer-status"><i /> All systems operational</span></footer></div>
  </div>
}

function DashboardPage() {
  const { tasks, projects, activities, toggleTaskComplete } = useAppData()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const date = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
  const today = startOfDay(new Date())
  const metrics = useMemo(() => {
    const completed = tasks.filter((task) => task.status === 'completed')
    const pending = tasks.filter((task) => task.status !== 'completed')
    const overdue = pending.filter((task) => task.dueDate && parseISO(task.dueDate) < addDays(today, 1))
    return { total: tasks.length, completed: completed.length, pending: pending.length, overdue: overdue.length }
  }, [tasks, today])
  const todayTasksCount = tasks.filter((task) => task.dueDate && isSameDay(parseISO(task.dueDate), today)).length
  const completedTodayCount = tasks.filter((task) => task.status === 'completed' && task.completedAt && isSameDay(parseISO(task.completedAt), today)).length
  const todayCompletion = todayTasksCount ? Math.round(completedTodayCount / todayTasksCount * 100) : 0
  const weekData = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const day = subDays(today, 6 - index)
    const count = tasks.filter((task) => task.completedAt && isSameDay(parseISO(task.completedAt), day)).length
    return { day: format(day, 'EEE'), date: format(day, 'MMM d'), completed: count }
  }), [tasks, today])
  const todayTasks = useMemo(() => tasks.filter((task) => task.status !== 'completed' && task.dueDate && isSameDay(parseISO(task.dueDate), today)).sort((a, b) => a.priority === b.priority ? a.title.localeCompare(b.title) : ({ high: 0, medium: 1, low: 2 }[a.priority] - { high: 0, medium: 1, low: 2 }[b.priority])).slice(0, 4), [tasks, today])
  const activeProjects = useMemo(() => projects.filter((project) => project.status === 'active').slice(0, 3).map((project) => {
    const associated = tasks.filter((task) => task.projectId === project.id)
    const completed = associated.filter((task) => task.status === 'completed').length
    return { ...project, total: associated.length, completed, progress: associated.length ? Math.round(completed / associated.length * 100) : 0 }
  }), [projects, tasks])
  const deadlines = useMemo(() => tasks.filter((task) => task.status !== 'completed' && task.dueDate).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5), [tasks])
  const recentActivities = useMemo(() => activities.slice().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 5), [activities])
  const projectName = (id) => projects.find((project) => project.id === id)?.name || 'Personal'
  return <PageFrame className="dashboard-page">
    <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> {date}</div><h1>{greeting}, Sanjay<span className="heading-period">.</span></h1><p className="welcome-subtitle">A little progress each day adds up to big results.</p></div><NavLink className="primary-button" to="/tasks"><Plus size={17} /> Add a task</NavLink></div>
    <section className="stat-grid" aria-label="Task overview">
      <StatCard label="Total tasks" value={metrics.total} change="Across your workspace" icon={CheckSquare2} tone="violet" />
      <StatCard label="Completed tasks" value={metrics.completed} change={metrics.total ? `${Math.round(metrics.completed / metrics.total * 100)}% of all tasks` : 'No completed tasks yet'} icon={Check} tone="green" />
      <StatCard label="Pending tasks" value={metrics.pending} change="Still on your list" icon={Timer} tone="cyan" />
      <StatCard label="Overdue tasks" value={metrics.overdue} change={metrics.overdue ? 'Needs your attention' : 'You’re all caught up'} icon={AlertCircle} tone="amber" />
    </section>
      <div className="dashboard-grid">
      <section className="surface-card focus-card"><div className="section-heading"><div><p className="card-overline">YOUR MOMENTUM</p><h2>Weekly overview</h2></div><span className="chart-period-label">Last 7 days</span></div><div className="recharts-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={weekData} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 5" /><XAxis dataKey="day" tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 9 }} axisLine={false} tickLine={false} width={27} /><Tooltip cursor={{ fill: 'var(--color-primary)', opacity: .08 }} content={<ChartTooltip />} /><Bar dataKey="completed" name="Completed" fill="var(--color-primary)" radius={[5, 5, 1, 1]} maxBarSize={30} animationDuration={450} /></BarChart></ResponsiveContainer></div><div className="chart-legend"><span><i className="legend-primary" /> Tasks completed</span><span className="chart-insight"><Activity size={14} /> Last seven days</span></div></section>
      <section className="surface-card goals-card"><div className="section-heading"><div><p className="card-overline">STAY ON TRACK</p><h2>Today’s focus</h2></div><div className="goal-date-label">{format(today, 'MMM d')}</div></div><div className="focus-ring-wrap"><div className="focus-ring" style={{ background: `conic-gradient(var(--color-primary) 0deg ${todayCompletion * 3.6}deg, color-mix(in srgb, var(--color-border) 85%, transparent) ${todayCompletion * 3.6}deg 360deg)` }}><div className="ring-center"><strong>{todayCompletion}<span>%</span></strong><small>daily completion</small></div></div></div><div className="goal-summary"><span>{completedTodayCount} of {todayTasksCount} tasks completed</span><span className="goal-positive">Today</span></div><div className="goal-progress"><span style={{ width: `${todayCompletion}%` }} /></div><p className="goal-note"><Sparkles size={14} /> Your progress updates as you complete tasks</p></section>
      <section className="surface-card tasks-card"><div className="section-heading"><div><p className="card-overline">MAKE IT COUNT</p><h2>Today’s tasks <span className="heading-count">{todayTasks.length}</span></h2></div><NavLink className="text-link" to="/tasks">View all <span>→</span></NavLink></div><div className="preview-tasks">{todayTasks.length ? todayTasks.map((task) => <PreviewTask key={task.id} task={task} project={projectName(task.projectId)} onToggle={toggleTaskComplete} />) : <div className="inline-empty">Nothing due today. Enjoy the breathing room.</div>}</div></section>
      <section className="surface-card projects-card"><div className="section-heading"><div><p className="card-overline">IN MOTION</p><h2>Active projects</h2></div><NavLink className="text-link" to="/projects">All projects <span>→</span></NavLink></div>{activeProjects.length ? activeProjects.map((project) => <ProjectProgress key={project.id} name={project.name} subtitle={`${project.completed} of ${project.total} tasks`} progress={project.progress} tone={project.id === 'project-mobile' ? 'cyan' : project.id === 'project-planning' ? 'amber' : 'violet'} due={project.targetDate ? `Due ${formatDistanceToNow(parseISO(project.targetDate), { addSuffix: true })}` : 'No target date'} />) : <div className="inline-empty">No active projects yet.</div>}</section>
      <section className="surface-card deadlines-card"><div className="section-heading"><div><p className="card-overline">PLAN AHEAD</p><h2>Upcoming deadlines</h2></div><CalendarDays size={17} className="section-icon" /></div><div className="deadline-list">{deadlines.length ? deadlines.map((task) => <DeadlineRow key={task.id} task={task} project={projectName(task.projectId)} today={today} />) : <div className="inline-empty">No upcoming deadlines.</div>}</div></section>
      <section className="surface-card activity-card"><div className="section-heading"><div><p className="card-overline">THE LATEST</p><h2>Recent activity</h2></div><Activity size={17} className="section-icon" /></div><div className="activity-list">{recentActivities.length ? recentActivities.map((item) => <ActivityRow key={item.id} item={item} />) : <div className="inline-empty">Your recent actions will show up here.</div>}</div></section>
    </div>
  </PageFrame>
}

function StatCard({ label, value, change, icon: Icon, tone }) {
  return <article className="surface-card stat-card"><div className={`stat-icon ${tone}`}><Icon size={18} strokeWidth={1.9} /></div><span className={`stat-trend ${tone}`}><span className="trend-dot" /> {tone === 'amber' ? 'Needs attention' : tone === 'green' ? 'Completed' : 'Live total'}</span><p className="stat-label">{label}</p><div className="stat-bottom"><strong>{value}</strong><span>{change}</span></div></article>
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return <div className="chart-tooltip"><strong>{payload[0].payload.date} · {label}</strong><span>{payload[0].value} {payload[0].value === 1 ? 'task' : 'tasks'} completed</span></div>
}

function PreviewTask({ task, project, onToggle }) {
  const priority = task.priority || 'medium'
  const priorityLabels = { low: 'Low', medium: 'Medium', high: 'High' }
  const priorityClass = priority === 'high' ? 'violet' : priority === 'low' ? 'green' : 'amber'
  const due = task.dueDate ? format(parseISO(task.dueDate), 'MMM d') : 'No due date'
  return <div className="preview-task"><button className="task-check" onClick={() => onToggle(task.id)} aria-label={`Complete ${task.title}`}><span /></button><div className="task-copy"><strong>{task.title}</strong><span><i className={`project-dot ${priorityClass}`} />{project} · <Clock3 size={11} /> {due}</span></div><span className={`priority-pill ${priorityClass}`}>{priorityLabels[priority] || 'Medium'}</span></div>
}

function ProjectProgress({ name, subtitle, progress, tone, due }) {
  return <div className="project-progress-row"><div className="project-row-top"><div className={`project-mark ${tone}`}><FolderKanban size={15} /></div><div className="project-info"><strong>{name}</strong><span>{subtitle}</span></div><span className="project-percent">{progress}%</span></div><div className={`project-bar ${tone}`}><span style={{ width: `${progress}%` }} /></div><span className="project-due">{due}</span></div>
}

function DeadlineRow({ task, project, today }) {
  const dueDate = parseISO(task.dueDate)
  const overdue = endOfDay(dueDate) < today
  const diff = differenceInCalendarDays(dueDate, today)
  const label = overdue ? 'Overdue' : diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : format(dueDate, 'MMM d')
  return <div className={`deadline-row ${overdue ? 'is-overdue' : ''}`}><div className="deadline-date"><span>{format(dueDate, 'MMM').toUpperCase()}</span><strong>{format(dueDate, 'd')}</strong></div><div className="deadline-copy"><strong>{task.title}</strong><span>{project} · {label}</span></div><span className={`deadline-status ${overdue ? 'overdue' : ''}`}>{overdue ? <AlertCircle size={12} /> : <Clock3 size={12} />}{label}</span></div>
}

function ActivityRow({ item }) {
  const icon = item.type === 'task-completed' ? Check : item.type === 'project-created' ? FolderKanban : item.type === 'task-created' ? Plus : Activity
  const Icon = icon
  return <div className="activity-row"><div className={`activity-icon ${item.type}`}><Icon size={14} /></div><div className="activity-copy"><strong>{item.message}</strong><span>{formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}</span></div></div>
}

function NotFoundPage() { return <PageFrame className="module-page"><div className="not-found"><span className="not-found-code">404</span><h1>That page wandered off<span className="heading-period">.</span></h1><p>We couldn’t find the page you were looking for.</p><a className="primary-button" href="/">Back to dashboard</a></div></PageFrame> }

export default function App() {
  return <Routes><Route element={<DashboardShell />}><Route index element={<DashboardPage />} /><Route path="tasks" element={<TasksPage />} /><Route path="projects" element={<ProjectsPage />} /><Route path="projects/:id" element={<ProjectDetailsPage />} /><Route path="calendar" element={<CalendarPage />} /><Route path="analytics" element={<AnalyticsPage />} /><Route path="focus" element={<FocusPage />} /><Route path="settings" element={<SettingsPage />} /><Route path="*" element={<NotFoundPage />} /></Route></Routes>
}
