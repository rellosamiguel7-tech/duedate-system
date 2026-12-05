
import { useEffect, useState } from 'react';
import API from './api/axiosConfig';
import AddDeadline from './components/AddDeadline';

function App() {
  const [deadlines, setDeadlines] = useState([]);
  const [activeView, setActiveView] = useState('dashboard');
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const daysInMonth = new Date(

  calendarDate.getFullYear(),
  calendarDate.getMonth() + 1,
  0
).getDate();

const firstDayOfMonth = new Date(
  calendarDate.getFullYear(),
  calendarDate.getMonth(),
  1
).getDay();

const getDeadlinesForDay = (day) => {
  return deadlines.filter((deadline) => {
    const dueDate = new Date(deadline.due_date);

    return (
      dueDate.getDate() === day &&
      dueDate.getMonth() === calendarDate.getMonth() &&
      dueDate.getFullYear() === calendarDate.getFullYear()
    );
  });
};

  const [currentTime, setCurrentTime] = useState(new Date());
  const [editingDeadline, setEditingDeadline] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOption, setSortOption] = useState('date-asc');

  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'Medium',
    due_date: '',
  });

  const fetchDeadlines = () => {
    API.get('/deadlines')
      .then((response) => {
        setDeadlines(response.data);
      })
      .catch((error) => {
        console.error('Error fetching deadlines:', error);
      });
  };

  useEffect(() => {
    fetchDeadlines();
  }, []);


useEffect(() => {
  const interval = setInterval(() => {
    setCurrentTime(new Date());
  }, 30000);

  return () => clearInterval(interval);
}, []);


  // ADD DEADLINE
  const handleAddDeadline = (formData) => {
    const deadlineData = {
      ...formData,
      due_date: formData.due_date.replace('T', ' ') + ':00',
    };

    API.post('/deadlines', deadlineData)
      .then(() => {
        alert('Deadline added successfully!');
        fetchDeadlines();
      })
      .catch((error) => {
        console.error('Error adding deadline:', error);
        alert('Failed to add deadline. Please try again.');
      });
  };

  // COMPLETE DEADLINE
  const handleCompleteDeadline = async (deadline) => {
    try {
      await API.put(`/deadlines/${deadline.id}`, {
        status: 'Completed',
      });

      alert('Deadline marked as completed!');
      fetchDeadlines();
    } catch (error) {
      console.error('Error completing deadline:', error);
      alert('Failed to update deadline.');
    }
  };

  // DELETE DEADLINE
  const handleDeleteDeadline = async (deadline) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${deadline.title}"?`
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/deadlines/${deadline.id}`);

      alert('Deadline deleted successfully!');
      fetchDeadlines();
    } catch (error) {
      console.error('Error deleting deadline:', error);
      alert('Failed to delete deadline.');
    }
  };

  // OPEN EDIT FORM
  const handleEditDeadline = (deadline) => {
    const dueDate = new Date(deadline.due_date);

    const localDate = new Date(
      dueDate.getTime() - dueDate.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 16);

    setEditingDeadline(deadline.id);

    setEditForm({
      title: deadline.title || '',
      description: deadline.description || '',
      category: deadline.category || '',
      priority: deadline.priority || 'Medium',
      due_date: localDate,
    });
  };

  // HANDLE EDIT FORM CHANGES
  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  // SAVE EDITED DEADLINE
  const handleSaveEdit = async (e) => {
    e.preventDefault();

    try {
      const updatedDeadline = {
        ...editForm,
        due_date: editForm.due_date.replace('T', ' ') + ':00',
      };

      await API.put(
        `/deadlines/${editingDeadline}`,
        updatedDeadline
      );

      alert('Deadline updated successfully!');
      setEditingDeadline(null);
      fetchDeadlines();
    } catch (error) {
      console.error('Error updating deadline:', error);
      alert('Failed to update deadline.');
    }
  };

  // DASHBOARD COUNTS
  const completed = deadlines.filter(
    (deadline) => deadline.status === 'Completed'
  ).length;

  const pending = deadlines.filter(
    (deadline) => deadline.status === 'Pending'
  ).length;

  
const overdue = deadlines.filter(
  (deadline) =>
    deadline.status === 'Pending' &&
    new Date(deadline.due_date) < currentTime
).length;

const urgent = deadlines.filter(
  (deadline) =>
    deadline.status === 'Pending' &&
    deadline.priority === 'High' &&
    new Date(deadline.due_date) < currentTime
).length;


const urgentDeadlines = deadlines.filter(
  (deadline) =>
    deadline.status === 'Pending' &&
    deadline.priority === 'High' &&
    new Date(deadline.due_date) < currentTime
);



const overdueDeadlines = deadlines
  .filter(
    (deadline) =>
      deadline.status === 'Pending' &&
      new Date(deadline.due_date) < currentTime
  )
  .sort((a, b) => {
    const priorityOrder = {
      High: 1,
      Medium: 2,
      Low: 3,
    };

    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

const filteredDeadlines = deadlines.filter((deadline) => {
  const matchesSearch = deadline.title
    .toLowerCase()
    .includes(searchTerm.toLowerCase());

  const matchesPriority =
    priorityFilter === 'All' ||
    deadline.priority === priorityFilter;

  const matchesStatus =
    statusFilter === 'All' ||
    deadline.status === statusFilter;

  return matchesSearch && matchesPriority && matchesStatus;
});

const sortedDeadlines = [...filteredDeadlines].sort((a, b) => {
  if (sortOption === 'date-asc') {
    return new Date(a.due_date) - new Date(b.due_date);
  }

  if (sortOption === 'date-desc') {
    return new Date(b.due_date) - new Date(a.due_date);
  }

  return 0;
});

  return (
    <div className="min-h-screen bg-gray-100">
      {/* HEADER */}
      <aside className="bg-blue-900 p-6 text-white">
        <h1 className="text-2xl font-bold">Duedate</h1>

        <p className="mt-1 text-sm text-blue-200">
          Deadline Management System
        </p>

        
<nav className="mt-8 flex flex-wrap items-center gap-6 text-sm">
  <button
    onClick={() => setActiveView('dashboard')}
    className={`font-semibold ${
      activeView === 'dashboard'
        ? 'text-white underline underline-offset-8'
        : 'text-blue-200 hover:text-white'
    }`}
  >
    Dashboard
  </button>

  <button
    onClick={() => setActiveView('deadlines')}
    className={`font-semibold ${
      activeView === 'deadlines'
        ? 'text-white underline underline-offset-8'
        : 'text-blue-200 hover:text-white'
    }`}
  >
    Deadlines
  </button>

  <button
    onClick={() => setActiveView('calendar')}
    className={`font-semibold ${
      activeView === 'calendar'
        ? 'text-white underline underline-offset-8'
        : 'text-blue-200 hover:text-white'
    }`}
  >
    Calendar
  </button>

  <button
    onClick={() => setShowNotifications(!showNotifications)}
    className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 font-semibold text-blue-900 hover:bg-blue-100"
  >
    Notifications

    <span className="rounded-full bg-red-600 px-2 py-1 text-xs font-bold text-white">
      {overdueDeadlines.length}
    </span>
  </button>
</nav>

      </aside>

      <main className="p-6 md:p-8">
        <h2 className="text-2xl font-bold text-gray-800">
          Dashboard
        </h2>

        <p className="mt-1 text-gray-500">
          Welcome to your Duedate workspace.
        </p>


{/* NOTIFICATION PANEL */}
{showNotifications && (
  <section className="mt-6 rounded-xl border border-red-200 bg-white p-6 shadow-sm">
    
<div className="flex items-center justify-between">
  <h3 className="text-lg font-bold text-gray-800">
    Overdue Notifications
  </h3>

  <button
    onClick={() => setShowNotifications(false)}
    className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
  >
    Close
  </button>
</div>

    {overdueDeadlines.length > 0 ? (
      <div className="mt-4 space-y-3">
        {overdueDeadlines.map((deadline) => (
          <div
            key={deadline.id}
            
className={`rounded-lg border p-4 ${
  deadline.priority === 'High'
    ? 'border-red-200 bg-red-50'
    : deadline.priority === 'Medium'
    ? 'border-yellow-200 bg-yellow-50'
    : 'border-gray-200 bg-gray-50'
}`}
>
            <p className="font-bold text-red-800">
              ⚠️ {deadline.title}
            </p>

           
<p className="mt-1 text-sm text-red-700">
  {deadline.priority === 'High'
    ? '⚠️ URGENT: This high-priority deadline is overdue!'
    : `${deadline.priority} priority deadline is overdue.`}
</p>


            <p className="mt-1 text-xs text-gray-600">
              Due date: {new Date(deadline.due_date).toLocaleString()}
            </p>

<button
  onClick={() => handleCompleteDeadline(deadline)}
  className="mt-3 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700"
>
  Mark as Completed
</button>

          </div>
        ))}
      </div>
    ) : (
    
<div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-5 text-center">
  <p className="text-2xl">✓</p>

  <p className="mt-2 font-semibold text-green-700">
    You're all caught up!
  </p>

  <p className="mt-1 text-sm text-green-600">
    You don't have any overdue deadlines.
  </p>
</div>

    )}
  </section>
)}

        {/* DASHBOARD CARDS */}
        {activeView === 'dashboard' && (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Deadlines</p>
            <h3 className="mt-2 text-3xl font-bold">
              {deadlines.length}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Pending</p>
            <h3 className="mt-2 text-3xl font-bold text-blue-600">
              {pending}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Completed</p>
            <h3 className="mt-2 text-3xl font-bold text-green-600">
              {completed}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Overdue</p>
            <h3 className="mt-2 text-3xl font-bold text-red-600">
              {overdue}
            </h3>
          </div>
        </div>
        )}
    {activeView === 'dashboard' && (
<div className="rounded-xl border border-red-200 bg-red-50 p-6 shadow-sm">
  <p className="text-sm font-medium text-red-700">
    Urgent Deadlines
  </p>
  <h3 className="mt-2 text-3xl font-bold text-red-700">
    {urgent}
  </h3>
  <p className="mt-1 text-xs text-red-600">
    High priority and overdue
  </p>
</div>
    )}       

{/* URGENT ALERT */}
{urgent > 0 && (
  <div className="mt-6 rounded-xl border border-red-300 bg-red-50 p-5">
    <h3 className="text-lg font-bold text-red-800">
      ⚠️ Urgent Deadline Alert!
    </h3>

    <p className="mt-2 text-sm text-red-700">
      You have {urgent} high-priority overdue
      {urgent === 1 ? ' deadline' : ' deadlines'}.
      Please take action immediately.
    </p>
  </div>
)}

        {/* ADD DEADLINE */}
        <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-bold text-gray-800">
            Add a Deadline
          </h3>

          <AddDeadline onDeadlineAdded={handleAddDeadline} />
        </section>

        {/* EDIT DEADLINE */}
        {editingDeadline !== null && (
          <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
            <h3 className="mb-5 text-lg font-bold text-gray-800">
              Edit Deadline
            </h3>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={editForm.title}
                  onChange={handleEditChange}
                  required
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Description
                </label>

                <textarea
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Category
                </label>

                <input
                  type="text"
                  name="category"
                  value={editForm.category}
                  onChange={handleEditChange}
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Priority
                </label>

                <select
                  name="priority"
                  value={editForm.priority}
                  onChange={handleEditChange}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Due Date
                </label>

                <input
                  type="datetime-local"
                  name="due_date"
                  value={editForm.due_date}
                  onChange={handleEditChange}
                  required
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-700 px-5 py-3 font-medium text-white hover:bg-blue-800"
                >
                  Save Changes
                </button>

                <button
                  type="button"
                  onClick={() => setEditingDeadline(null)}
                  className="rounded-lg bg-gray-200 px-5 py-3 font-medium text-gray-700 hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

{/* CALENDAR PAGE */}
{activeView === 'calendar' && (
  <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
   <div className="flex flex-wrap items-center justify-between gap-3">
  <button
    onClick={() => {
      setSelectedDate(null);
      setCalendarDate(
        new Date(
          calendarDate.getFullYear(),
          calendarDate.getMonth() - 1,
          1
        )
      );
    }}
    className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
  >
    Previous
  </button>

  <div className="flex items-center gap-3">
    <h2 className="text-xl font-bold text-gray-800">
      {calendarDate.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
      })}
    </h2>

    <button
      onClick={() => {
        setCalendarDate(new Date());
        setSelectedDate(null);
      }}
      className="rounded-lg bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-300"
    >
      Today
    </button>
  </div>

  <button
    onClick={() => {
      setSelectedDate(null);
      setCalendarDate(
        new Date(
          calendarDate.getFullYear(),
          calendarDate.getMonth() + 1,
          1
        )
      );
    }}
    className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
  >
    Next
  </button>
</div>

    <div className="mt-8 grid grid-cols-7 gap-2 text-center">
  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
    <div
      key={day}
      className="rounded-lg bg-blue-100 p-3 text-sm font-bold text-blue-900"
    >
      {day}
    </div>

    
    ))}
</div>

{/* CALENDAR LEGEND */}
<div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-gray-700">
  <span className="flex items-center gap-2">
    <span className="h-3 w-3 rounded bg-red-100"></span>
    High Priority
  </span>

  <span className="flex items-center gap-2">
    <span className="h-3 w-3 rounded bg-yellow-100"></span>
    Medium Priority
  </span>

  <span className="flex items-center gap-2">
    <span className="h-3 w-3 rounded bg-blue-100"></span>
    Low Priority
  </span>

  <span className="flex items-center gap-2">
    <span className="h-3 w-3 rounded bg-green-100"></span>
    Completed
  </span>
</div>

{deadlines.filter((deadline) => {
  const dueDate = new Date(deadline.due_date);

  return (
    dueDate.getMonth() === calendarDate.getMonth() &&
    dueDate.getFullYear() === calendarDate.getFullYear()
  );
}).length === 0 && (
  <p className="mb-3 text-center text-sm text-gray-500">
    No deadlines scheduled for this month.
  </p>
)}

<div className="mt-2 grid grid-cols-7 gap-2">
  {Array.from({ length: firstDayOfMonth }).map((_, index) => (
    <div key={`empty-${index}`} />
  ))}

  {Array.from({ length: daysInMonth }).map((_, index) => {
    const day = index + 1;

    return (
  <div
  key={day}
  onClick={() => setSelectedDate(day)}
  className={`min-h-20 rounded-lg border p-3 text-sm cursor-pointer hover:border-blue-500 ${
  selectedDate === day
    ? 'border-blue-600 bg-blue-100'
    : day === new Date().getDate() &&
      calendarDate.getMonth() === new Date().getMonth() &&
      calendarDate.getFullYear() === new Date().getFullYear()
    ? 'border-blue-500 bg-blue-100 ring-2 ring-blue-200'
    : 'border-gray-200'
}`}
>
 <p className="font-bold text-gray-800">{day}</p>

{getDeadlinesForDay(day).length > 0 && (
  <p className="mt-1 text-xs font-semibold text-blue-700">
    {getDeadlinesForDay(day).length} deadline(s)
  </p>
)}

{getDeadlinesForDay(day).length === 0 && (
  <p className="mt-1 hidden text-xs text-gray-400 sm:block">
    No deadlines
  </p>
)}

<div className="mt-2 space-y-1">
    {getDeadlinesForDay(day).map((deadline) => (
      <div
        key={deadline.id}
        className={`hidden truncate rounded px-1 py-1 text-xs font-medium ${
          deadline.status === 'Completed'
            ? 'bg-green-100 text-green-700'
            : deadline.priority === 'High'
            ? 'bg-red-100 text-red-700'
            : deadline.priority === 'Medium'
            ? 'bg-yellow-100 text-yellow-700'
            : 'bg-blue-100 text-blue-700'
        }`}
        title={deadline.title}
      >
        {deadline.title}
      </div>
    ))}
  </div>
</div>
    );
  })}
</div>

{selectedDate !== null && (
  <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5">
    <h3 className="text-lg font-bold text-blue-900">
      Deadlines for {calendarDate.toLocaleDateString('en-US', {
        month: 'long'
      })} {selectedDate}, {calendarDate.getFullYear()}
    </h3>
    <button
  onClick={() => setSelectedDate(null)}
  className="mt-3 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
>
  Clear Selection
</button>

    {getDeadlinesForDay(selectedDate).length > 0 ? (
      <div className="mt-3 space-y-2">
        {getDeadlinesForDay(selectedDate).map((deadline) => (
          <div
            key={deadline.id}
            className="rounded-lg bg-white p-3 shadow-sm"
          >
            <p className="font-semibold text-gray-800">
              {deadline.title}
            </p>
          <p className="text-sm text-gray-500">
  {deadline.category || 'Uncategorized'} · {deadline.priority} Priority · {deadline.status}
</p>

<p className="mt-1 text-sm text-gray-600">
  Due: {new Date(deadline.due_date).toLocaleString()}
</p>
          </div>
        ))}
      </div>
    ) : (
      <p className="mt-3 text-sm text-gray-600">
        No deadlines scheduled for this date.
      </p>
    )}
  </div>
)}

  </section>
)}
              {/* MY DEADLINES */}
        {activeView === 'deadlines' && (
          <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">

            <h3 className="mb-3 text-lg font-bold text-gray-800">
              My Deadlines
            </h3>

<input
  type="text"
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  placeholder="Search deadlines by title..."
  className="mt-4 w-full rounded-lg border p-3"
/>

<select
  value={priorityFilter}
  onChange={(e) => setPriorityFilter(e.target.value)}
  className="mt-3 w-full rounded-lg border p-3"
>
  <option value="All">All Priorities</option>
  <option value="High">High Priority</option>
  <option value="Medium">Medium Priority</option>
  <option value="Low">Low Priority</option>
 </select>

        <select
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
  className="mt-3 w-full rounded-lg border p-3"
>
  <option value="All">All Statuses</option>
  <option value="Pending">Pending</option>
  <option value="Completed">Completed</option>
</select>

        <select
  value={sortOption}
  onChange={(e) => setSortOption(e.target.value)}
  className="mt-3 w-full rounded-lg border p-3"
>
  <option value="date-asc">Earliest Due Date</option>
  <option value="date-desc">Latest Due Date</option>
</select>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-gray-50 text-gray-500">
                <tr>
                  <th className="p-3">Title</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody>
               {filteredDeadlines.length > 0 ? (
                  sortedDeadlines.map((deadline) => (
                   <tr
  key={deadline.id}
  className={`border-b ${
    deadline.status === 'Pending' &&
    deadline.priority === 'High' &&
    new Date(deadline.due_date) < currentTime
      ? 'bg-red-50'
      : ''
  }`}
>
                      <td className="p-3 font-medium text-gray-800">
                        {deadline.title}
                      </td>

                      <td className="p-3 text-gray-600">
                        {deadline.category || 'Uncategorized'}
                      </td>

                      
<td className="p-3">
  <span
    className={`rounded-full px-3 py-1 text-xs font-semibold ${
      deadline.priority === 'High'
        ? 'bg-red-100 text-red-700'
        : deadline.priority === 'Medium'
        ? 'bg-yellow-100 text-yellow-700'
        : 'bg-gray-100 text-gray-700'
    }`}
  >
    {deadline.priority}
  </span>
</td>

                      <td className="p-3 text-gray-600">
                        {new Date(deadline.due_date).toLocaleDateString()}
                      </td>

                     

<td className="p-3">
  {deadline.status === 'Completed' ? (
    <span className="rounded-full bg-green-100 px-3 py-1 font-medium text-green-700">
      Completed
    </span>
  ) : new Date(deadline.due_date) < currentTime &&
    deadline.priority === 'High' ? (
    <span className="rounded-full bg-red-200 px-3 py-1 font-bold text-red-800">
      URGENT
    </span>
  ) : new Date(deadline.due_date) < currentTime? (
    <span className="rounded-full bg-red-100 px-3 py-1 font-medium text-red-700">
      Overdue
    </span>
  ) : (
    <span className="rounded-full bg-blue-100 px-3 py-1 font-medium text-blue-700">
      Pending
    </span>
  )}
</td>

                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => handleEditDeadline(deadline)}
                            className="rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                          >
                            Edit
                          </button>

                          {deadline.status === 'Pending' && (
                            <button
                              onClick={() => handleCompleteDeadline(deadline)}
                              className="rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700"
                            >
                              Complete
                            </button>
                          )}

                          {deadline.status === 'Completed' && (
                            <span className="font-medium text-green-600">
                              Completed
                            </span>
                          )}

                          <button
                            onClick={() => handleDeleteDeadline(deadline)}
                            className="rounded-lg bg-red-600 px-3 py-2 text-white hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-4 text-center text-gray-500"
                    >
                      No deadlines found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
        )}
      </main>
    </div>
  );
}

export default App;
