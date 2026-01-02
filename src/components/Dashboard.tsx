import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import axios from 'axios';

interface User {
  _id: string;
  name: string;
  email: string;
}

interface Task {
  _id: string;
  title: string;
  description: string;
  status: 'pending' | 'completed';
  priority: 'low' | 'high';
  user: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'pending' as 'pending' | 'completed', priority: 'low' as 'low' | 'high' });
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const history = useHistory();

  useEffect(() => {
    fetchProfile();
    fetchTasks();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/profile/me', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setUser(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tasks', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
      console.error('No token found, user not authenticated');
      return;
    }
    if (!newTask.title.trim()) {
      console.error('Title is required');
      return;
    }
    
    const taskData = {
      title: newTask.title.trim(),
      description: newTask.description.trim(),
      status: newTask.status,
      priority: newTask.priority
    };
    
    console.log('Sending task data:', taskData);
    console.log('Token exists:', !!token);
    
    try {
      const res = await axios.post('http://localhost:5000/api/tasks', taskData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('Task created successfully:', res.data);
      setTasks([...tasks, res.data]);
      setNewTask({ title: '', description: '', status: 'pending', priority: 'low' });
    } catch (err: any) {
      console.error('Create task error:', err);
      console.error('Response status:', err.response?.status);
      console.error('Response data:', err.response?.data);
      console.error('Request config:', err.config);
    }
  };

  const handleUpdateTask = async (id: string, updatedTask: Partial<Task>) => {
    try {
      const res = await axios.patch(`http://localhost:5000/api/tasks/${id}`, updatedTask, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTasks(tasks.map(task => task._id === id ? res.data : task));
      setEditingTask(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTasks(tasks.filter(task => task._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    history.push('/login');
  };

  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(search.toLowerCase()) ||
    task.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <button onClick={handleLogout} className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">
            Logout
          </button>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {user && (
            <div className="bg-white overflow-hidden shadow rounded-lg mb-6">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Profile</h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">Your account details.</p>
                <div className="mt-5">
                  <p><strong>Name:</strong> {user.name}</p>
                  <p><strong>Email:</strong> {user.email}</p>
                </div>
              </div>
            </div>
          )}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Tasks</h3>
              <div className="mt-5">
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={search}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                  className="mb-4 p-2 border border-gray-300 rounded"
                />
                <form onSubmit={handleCreateTask} className="mb-4">
                  <input
                    type="text"
                    placeholder="Title"
                    value={newTask.title}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTask({ ...newTask, title: e.target.value })}
                    className="p-2 border border-gray-300 rounded mr-2"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    value={newTask.description}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTask({ ...newTask, description: e.target.value })}
                    className="p-2 border border-gray-300 rounded mr-2"
                  />
                  <select
                    value={newTask.status}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setNewTask({ ...newTask, status: e.target.value as 'pending' | 'completed' })}
                    className="p-2 border border-gray-300 rounded mr-2"
                  >
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                  </select>
                  <select
                    value={newTask.priority}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setNewTask({ ...newTask, priority: e.target.value as 'low' | 'high' })}
                    className="p-2 border border-gray-300 rounded mr-2"
                  >
                    <option value="low">Low</option>
                    <option value="high">High</option>
                  </select>
                  <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                    Add Task
                  </button>
                </form>
                <ul>
                  {filteredTasks.map(task => (
                    <li key={task._id} className="border-b border-gray-200 py-2 flex justify-between items-center">
                      {editingTask === task._id ? (
                        <form onSubmit={(e) => {
                          e.preventDefault();
                          const form = e.target as HTMLFormElement;
                          const titleInput = form.elements.namedItem('title') as HTMLInputElement;
                          const descInput = form.elements.namedItem('description') as HTMLInputElement;
                          const statusInput = form.elements.namedItem('status') as HTMLSelectElement;
                          const priorityInput = form.elements.namedItem('priority') as HTMLSelectElement;
                          handleUpdateTask(task._id, {
                            title: titleInput.value,
                            description: descInput.value,
                            status: statusInput.value as 'pending' | 'completed',
                            priority: priorityInput.value as 'low' | 'high'
                          });
                        }}>
                          <input name="title" defaultValue={task.title} className="p-1 border border-gray-300 rounded mr-2" />
                          <input name="description" defaultValue={task.description} className="p-1 border border-gray-300 rounded mr-2" />
                          <select name="status" defaultValue={task.status} className="p-1 border border-gray-300 rounded mr-2">
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                          </select>
                          <select name="priority" defaultValue={task.priority} className="p-1 border border-gray-300 rounded mr-2">
                            <option value="low">Low</option>
                            <option value="high">High</option>
                          </select>
                          <button type="submit" className="bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded mr-2">
                            Save
                          </button>
                          <button onClick={() => setEditingTask(null)} className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-1 px-2 rounded">
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <>
                          <div>
                            <h4 className={`font-bold ${task.status === 'completed' ? 'line-through' : ''}`}>{task.title}</h4>
                            <p>{task.description}</p>
                            <p className="text-sm text-gray-500">Status: {task.status} | Priority: {task.priority}</p>
                          </div>
                          <div>
                            <button onClick={() => setEditingTask(task._id)} className="bg-yellow-500 hover:bg-yellow-700 text-white font-bold py-1 px-2 rounded mr-2">
                              Edit
                            </button>
                            <button onClick={() => handleDeleteTask(task._id)} className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded">
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;