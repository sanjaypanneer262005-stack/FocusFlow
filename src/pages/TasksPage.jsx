import { useMemo, useState } from 'react'
import { format, isValid, parseISO } from 'date-fns'
import { ArrowDownUp, CalendarDays, Check, ChevronDown, FileText, Filter, ListFilter, MoreHorizontal, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { useAppData } from '../context/useAppData.js'
import '../styles/tasks.css'

const emptyForm = { title: '', description: '', priority: 'medium', status: 'todo', category: '', projectId: '', dueDate: '' }
function TaskDialog({ task, projects, defaultPriority, onClose, onSave }) {
  const [form, setForm] = useState(task ? { ...emptyForm, ...task, projectId: task.projectId || '', dueDate: task.dueDate || '' } : { ...emptyForm, priority: defaultPriority })
  const [error, setError] = useState('')
  const update = (event) => setForm((value) => ({ ...value, [event.target.name]: event.target.value }))
  const submit = (event) => {
    event.preventDefault()
    if (!form.title.trim()) { setError('Add a task title to continue.'); return }
    if (form.dueDate && !isValid(parseISO(form.dueDate))) { setError('Choose a valid due date.'); return }
    setError('')
    onSave(form)
  }
  return <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="task-dialog" role="dialog" aria-modal="true" aria-labelledby="task-dialog-title"><header className="dialog-heading"><div><p className="card-overline">TASK DETAILS</p><h2 id="task-dialog-title">{task ? 'Edit task' : 'Create a task'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button></header><form onSubmit={submit} noValidate><label className="form-field"><span>Task title <b>*</b></span><input autoFocus name="title" value={form.title} onChange={update} placeholder="What needs to get done?" maxLength={160} aria-invalid={Boolean(error && !form.title.trim())} /></label><label className="form-field"><span>Description</span><textarea name="description" value={form.description} onChange={update} placeholder="Add a few details to help you get started..." rows={3} maxLength={1200} /></label><div className="form-grid"><label className="form-field"><span>Priority</span><select name="priority" value={form.priority} onChange={update}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label className="form-field"><span>Status</span><select name="status" value={form.status} onChange={update}><option value="todo">To Do</option><option value="in-progress">In Progress</option><option value="completed">Completed</option></select></label><label className="form-field"><span>Due date</span><input type="date" name="dueDate" value={form.dueDate} onChange={update} /></label><label className="form-field"><span>Category</span><input name="category" value={form.category} onChange={update} placeholder="e.g. Planning" maxLength={40} /></label><label className="form-field form-field-wide"><span>Project</span><select name="projectId" value={form.projectId} onChange={update}><option value="">No project</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label></div>{error && <p className="form-error" role="alert">{error}</p>}<footer className="dialog-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button"><Plus size={15} /> {task ? 'Save changes' : 'Create task'}</button></footer></form></section></div>
}

function TaskDetailsDialog({ task, project, onClose, onEdit, onDelete, onStatus }) {
  return <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="task-dialog details-dialog" role="dialog" aria-modal="true" aria-labelledby="details-title"><header className="dialog-heading"><div><p className="card-overline">TASK DETAILS</p><h2 id="details-title">Task overview</h2></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button></header><div className="details-title-row"><span className={`task-status-dot ${task.status}`}><Check size={13} /></span><h3>{task.title}</h3></div><p className="details-description">{task.description || 'No description added.'}</p><div className="details-properties"><div><span>Status</span><select aria-label="Task status" value={task.status} onChange={(event) => onStatus(event.target.value)}><option value="todo">To Do</option><option value="in-progress">In Progress</option><option value="completed">Completed</option></select></div><div><span>Priority</span><strong className={`priority-text ${task.priority}`}>{task.priority}</strong></div><div><span>Due date</span><strong>{task.dueDate ? format(parseISO(task.dueDate), 'MMMM d, yyyy') : 'No due date'}</strong></div><div><span>Category</span><strong>{task.category || 'Uncategorized'}</strong></div><div><span>Project</span><strong>{project || 'No project'}</strong></div><div><span>Created</span><strong>{format(parseISO(task.createdAt), 'MMM d, yyyy')}</strong></div></div><footer className="dialog-actions details-actions"><button className="danger-button" onClick={onDelete}><Trash2 size={14} /> Delete</button><span /><button className="secondary-button" onClick={onClose}>Close</button><button className="primary-button" onClick={onEdit}><Pencil size={14} /> Edit task</button></footer></section></div>
}

function TaskRow({ task, project, onOpen, onToggle, onStatus, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return <article className={`task-row ${task.status === 'completed' ? 'is-completed' : ''}`}>
    <button className={`task-complete-button ${task.status === 'completed' ? 'is-checked' : ''}`} onClick={onToggle} aria-label={task.status === 'completed' ? `Reopen ${task.title}` : `Complete ${task.title}`}>{task.status === 'completed' && <Check size={13} />}</button>
    <button className="task-row-main" onClick={onOpen}><strong>{task.title}</strong><span>{task.description || 'No description'}{project ? <> <i>·</i> <span className="task-project-inline">{project}</span></> : null}</span></button>
    <span className={`task-priority ${task.priority}`}><i />{task.priority}</span>
    <label className="row-status"><span className="sr-only">Status for {task.title}</span><select value={task.status} onChange={(event) => onStatus(event.target.value)}><option value="todo">To Do</option><option value="in-progress">In Progress</option><option value="completed">Completed</option></select><ChevronDown size={12} /></label>
    <span className="task-due"><CalendarDays size={13} />{task.dueDate ? format(parseISO(task.dueDate), 'MMM d') : 'No date'}</span>
    <div className="task-menu-wrap"><button className="icon-button task-menu-trigger" aria-label={`More actions for ${task.title}`} onClick={() => setMenuOpen((open) => !open)}><MoreHorizontal size={18} /></button>{menuOpen && <div className="task-action-menu"><button onClick={() => { setMenuOpen(false); onOpen() }}><FileText size={14} /> View details</button><button onClick={() => { setMenuOpen(false); onOpen(true) }}><Pencil size={14} /> Edit task</button><button className="menu-delete" onClick={() => { setMenuOpen(false); onDelete() }}><Trash2 size={14} /> Delete task</button></div>}</div>
  </article>
}

export default function TasksPage() {
  const { tasks, projects, saveTask, deleteTask, toggleTaskComplete, updateTaskStatus, preferences } = useAppData()
  const [query, setQuery] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState({ priority: '', status: '', category: '', project: '', due: '' })
  const [sort, setSort] = useState('newest')
  const [dialog, setDialog] = useState(null)
  const [selected, setSelected] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const categories = useMemo(() => [...new Set(tasks.map((task) => task.category).filter(Boolean))].sort(), [tasks])
  const projectName = (id) => projects.find((project) => project.id === id)?.name || ''
  const filtered = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd')
    const matches = tasks.filter((task) => {
      const textMatch = task.title.toLowerCase().includes(query.trim().toLowerCase())
      const dueMatch = !filters.due || (filters.due === 'none' ? !task.dueDate : filters.due === 'overdue' ? task.status !== 'completed' && task.dueDate && task.dueDate < today : filters.due === 'today' ? task.dueDate === today : task.dueDate && task.dueDate >= today)
      return textMatch && (!filters.priority || task.priority === filters.priority) && (!filters.status || task.status === filters.status) && (!filters.category || task.category === filters.category) && (!filters.project || task.projectId === filters.project) && dueMatch
    })
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    return matches.sort((a, b) => {
      if (sort === 'oldest') return a.createdAt.localeCompare(b.createdAt)
      if (sort === 'due') return (a.dueDate || '9999').localeCompare(b.dueDate || '9999')
      if (sort === 'priority') return priorityOrder[a.priority] - priorityOrder[b.priority]
      if (sort === 'alphabetical') return a.title.localeCompare(b.title)
      return b.createdAt.localeCompare(a.createdAt)
    })
  }, [tasks, query, filters, sort])
  const activeFilterCount = Object.values(filters).filter(Boolean).length
  const clearFilters = () => { setFilters({ priority: '', status: '', category: '', project: '', due: '' }); setQuery('') }
  const openDetails = (task, edit = false) => { setSelected(task); setDialog(edit ? 'edit' : 'details') }
  const handleDelete = () => {
    if (!confirmDelete) return
    deleteTask(confirmDelete.id)
    setConfirmDelete(null)
    setDialog(null)
  }
  const currentTask = dialog === 'details' || dialog === 'edit' ? tasks.find((task) => task.id === selected?.id) : null

  return <div className="page-content tasks-page">
    <div className="tasks-page-heading"><div><p className="eyebrow"><span className="eyebrow-dot" /> WORKSPACE</p><h1>My Tasks<span className="heading-period">.</span></h1><p className="welcome-subtitle">Everything on your plate, organized in one place.</p></div><button className="primary-button" onClick={() => setDialog('create')}><Plus size={16} /> Create task</button></div>
    <div className="task-toolbar"><div className="task-search"><Search size={16} /><input aria-label="Search tasks by title" placeholder="Search tasks by title..." value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={14} /></button>}<kbd>⌘ K</kbd></div><button className={`filter-toggle ${filtersOpen || activeFilterCount ? 'is-active' : ''}`} onClick={() => setFiltersOpen((open) => !open)}><Filter size={15} /> Filters {activeFilterCount > 0 && <span>{activeFilterCount}</span>}<ChevronDown size={13} /></button><label className="sort-control"><ArrowDownUp size={14} /><span>Sort</span><select aria-label="Sort tasks" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="due">Due date</option><option value="priority">Priority</option><option value="alphabetical">Alphabetical</option></select><ChevronDown size={13} /></label></div>
    {filtersOpen && <div className="task-filters"><label><span>Priority</span><select value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })}><option value="">Any priority</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label><label><span>Status</span><select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}><option value="">Any status</option><option value="todo">To Do</option><option value="in-progress">In Progress</option><option value="completed">Completed</option></select></label><label><span>Category</span><select value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })}><option value="">Any category</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}</select></label><label><span>Project</span><select value={filters.project} onChange={(event) => setFilters({ ...filters, project: event.target.value })}><option value="">Any project</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label><label><span>Due date</span><select value={filters.due} onChange={(event) => setFilters({ ...filters, due: event.target.value })}><option value="">Any date</option><option value="today">Due today</option><option value="upcoming">Upcoming</option><option value="overdue">Overdue</option><option value="none">No due date</option></select></label>{activeFilterCount > 0 && <button className="clear-filters" onClick={clearFilters}><X size={13} /> Clear filters</button>}</div>}
    <section className="task-list-card surface-card"><div className="task-list-header"><div><p className="card-overline">YOUR WORKSPACE</p><h2>All tasks <span className="heading-count">{filtered.length}</span></h2></div><span className="task-total-label">{tasks.length} total</span></div>{filtered.length ? <div className="task-list">{filtered.map((task) => <TaskRow key={task.id} task={task} project={projectName(task.projectId)} onOpen={(edit) => openDetails(task, edit)} onToggle={() => toggleTaskComplete(task.id)} onStatus={(status) => updateTaskStatus(task.id, status)} onDelete={() => setConfirmDelete(task)} />)}</div> : <div className="tasks-empty"><div className="tasks-empty-icon">{tasks.length ? <Search size={20} /> : <ListFilter size={20} />}</div><h3>{tasks.length ? 'No tasks match those filters' : 'Your task list is clear'}</h3><p>{tasks.length ? 'Try adjusting your search or filters to find what you need.' : 'Add your first task to get a little momentum going.'}</p>{tasks.length ? <button className="secondary-button" onClick={clearFilters}>Clear search and filters</button> : <button className="primary-button" onClick={() => setDialog('create')}><Plus size={15} /> Create your first task</button>}</div>}</section>
    {dialog === 'create' && <TaskDialog projects={projects} defaultPriority={preferences.defaultPriority} onClose={() => setDialog(null)} onSave={(form) => { saveTask(form); setDialog(null) }} />}
    {dialog === 'edit' && currentTask && <TaskDialog task={currentTask} projects={projects} defaultPriority={preferences.defaultPriority} onClose={() => setDialog('details')} onSave={(form) => { saveTask(form, currentTask.id); setDialog('details') }} />}
    {dialog === 'details' && currentTask && <TaskDetailsDialog task={currentTask} project={projectName(currentTask.projectId)} onClose={() => setDialog(null)} onEdit={() => setDialog('edit')} onDelete={() => setConfirmDelete(currentTask)} onStatus={(status) => updateTaskStatus(currentTask.id, status)} />}
    {confirmDelete && <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setConfirmDelete(null)}><section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-title"><div className="confirm-icon"><Trash2 size={19} /></div><h2 id="delete-title">Delete this task?</h2><p><strong>{confirmDelete.title}</strong> will be permanently removed from your task list.</p><div className="dialog-actions"><button className="secondary-button" onClick={() => setConfirmDelete(null)}>Keep task</button><button className="danger-button" onClick={handleDelete}><Trash2 size={14} /> Delete task</button></div></section></div>}
  </div>
}
