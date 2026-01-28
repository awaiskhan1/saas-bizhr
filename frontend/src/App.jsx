import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

const AppContext = React.createContext();

const Navbar = ({ user, onToggleTheme }) => (
  <nav className="navbar">
    <div className="brand">BizHR</div>
    <ul>
      <li><Link to="/">Dashboard</Link></li>
      <li><Link to="/employees">Employees</Link></li>
      <li><Link to="/settings">Settings</Link></li>
      <li onClick={onToggleTheme}>Toggle Theme</li>
      <li>{user.name}</li>
    </ul>
  </nav>
);

const Sidebar = ({ items, selectedItem, onSelectItem }) => (
  <aside className="sidebar">
    {items.map(item => (
      <div key={item.id} onClick={() => onSelectItem(item)} className={`sidebar-item ${selectedItem === item ? 'active' : ''}`}>
        {item.name}
      </div>
    ))}
  </aside>
);

const Card = ({ children, variant = 'default', clickable = false, onClick }) => (
  <div 
    className={`card card-${variant} ${clickable ? 'clickable' : ''}`} 
    onClick={onClick}
  >
    {children}
  </div>
);

const Button = ({ children, onClick, loading, disabled, variant = 'primary' }) => (
  <button 
    onClick={onClick} 
    disabled={disabled || loading}
    className={`btn btn-${variant} ${loading ? 'loading' : ''}`}
  >
    {loading ? 'Loading...' : children}
  </button>
);

const Input = ({ label, value, onChange, error, placeholder }) => (
  <div className="form-group">
    {label && <label>{label}</label>}
    <input value={value} onChange={onChange} placeholder={placeholder} className={error ? 'error' : ''} />
    {error && <span className="error-text">{error}</span>}
  </div>
);

const Select = ({ label, options, value, onChange }) => (
  <div className="form-group">
    {label && <label>{label}</label>}
    <select value={value} onChange={onChange} className="select">
      {options.map(option => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  </div>
);

const Modal = ({ children, open, onClose, onConfirm }) => (
  <div className={`modal ${open ? 'open' : ''}`}>
    <div className="modal-content">
      {children}
      <button onClick={onClose}>Cancel</button>
      <button onClick={onConfirm}>Confirm</button>
    </div>
  </div>
);

const Table = ({ columns, data, onRowClick }) => (
  <table>
    <thead>
      <tr>
        {columns.map(column => (
          <th key={column.key}>{column.label}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {data.map(item => (
        <tr key={item.id} onClick={() => onRowClick(item)}>
          {columns.map(column => (
            <td key={column.key}>{item[column.key]}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

const Pagination = ({ currentPage, totalPages, onPageChange }) => (
  <div className="pagination">
    {currentPage > 1 && <button onClick={() => onPageChange(currentPage - 1)}>Previous</button>}
    {[...Array(totalPages)].map((_, index) => (
      <button key={index + 1} onClick={() => onPageChange(index + 1)}>{index + 1}</button>
    ))}
    {currentPage < totalPages && <button onClick={() => onPageChange(currentPage + 1)}>Next</button>}
  </div>
);

const Badge = ({ children, variant = 'success' }) => (
  <span className={`badge badge-${variant}`}>{children}</span>
);

const Alert = ({ message, type = 'info', onClose }) => (
  <div className={`alert alert-${type}`}>
    {message}
    <button onClick={onClose}>X</button>
  </div>
);

const Tabs = ({ tabs, activeTab, onTabChange }) => (
  <div className="tabs">
    {tabs.map(tab => (
      <div 
        key={tab.id} 
        className={`tab ${activeTab === tab.id ? 'active' : ''}`} 
        onClick={() => onTabChange(tab.id)}
      >
        {tab.label}
      </div>
    ))}
  </div>
);

const SearchBar = ({ value, onChange }) => (
  <input 
    type="text" 
    value={value} 
    onChange={onChange} 
    className="search-bar" 
    placeholder="Search..." 
  />
);

const EmptyState = ({ icon, message, action }) => (
  <div className="empty-state">
    {icon && <img src={icon} alt="Empty State" />}
    <p>{message}</p>
    {action && <button onClick={action}>Action</button>}
  </div>
);

const LoadingSpinner = ({ size = 'full' }) => (
  <div className={`loading-spinner ${size}`}>
    Loading...
  </div>
);

const App = () => {
  const [items, setItems] = useState([]);
  const [user, setUser] = useState({ name: 'John Doe', theme: 'light' });
  const [theme, setTheme] = useState('light');
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    document.body.className = `theme-${theme}`;
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    axios.get('/api/items')
      .then(response => setItems(response.data))
      .catch(error => console.error('Error fetching items:', error));
  }, []);

  const fetchItems = useCallback(async () => {
    try {
      const response = await axios.get('/api/items');
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
    }
  }, []);

  const createItem = useCallback(async (itemData) => {
    try {
      const response = await axios.post('/api/items', itemData);
      setItems([...items, response.data]);
    } catch (error) {
      console.error('Error creating item:', error);
    }
  }, [items]);

  const updateItem = useCallback(async (id, updatedData) => {
    try {
      const response = await axios.put(`/api/items/${id}`, updatedData);
      setItems(items.map(item => item.id === id ? { ...item, ...response.data } : item));
    } catch (error) {
      console.error('Error updating item:', error);
    }
  }, [items]);

  const deleteItem = useCallback(async (id) => {
    try {
      await axios.delete(`/api/items/${id}`);
      setItems(items.filter(item => item.id !== id));
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  }, [items]);

  const onToggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  return (
    <AppContext.Provider value={{ items, user, theme, notifications }}>
      <BrowserRouter>
        <Navbar user={user} onToggleTheme={onToggleTheme} />
        <div className="container">
          <Sidebar items={items} selectedItem={null} onSelectItem={() => {}} />
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/employees" element={<ListPage />} />
            <Route path="/employee/:id" element={<DetailPage />} />
            <Route path="/create-employee" element={<CreateEditPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AppContext.Provider>
  );
};

const DashboardPage = () => {
  const { items } = React.useContext(AppContext);
  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <Card variant="hover" onClick={() => console.log('Stats Card clicked')}>
        Stats
      </Card>
      <Card variant="hover" onClick={() => console.log('Charts clicked')}>
        Charts
      </Card>
      <Card variant="hover" onClick={() => console.log('Recent Activity clicked')}>
        Recent Activity
      </Card>
    </div>
  );
};

const ListPage = () => {
  const { items } = React.useContext(AppContext);
  return (
    <div className="list-page">
      <h1>Employees</h1>
      <SearchBar value="" onChange={() => {}} />
      <Table 
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'position', label: 'Position' },
          { key: 'email', label: 'Email' }
        ]}
        data={items}
        onRowClick={(item) => console.log('Item clicked:', item)}
      />
      <Pagination currentPage={1} totalPages={5} onPageChange={() => {}} />
    </div>
  );
};

const DetailPage = () => {
  const { id } = useParams();
  const { items } = React.useContext(AppContext);
  const item = items.find(item => item.id === parseInt(id));
  return (
    <div className="detail-page">
      <h1>Employee Details</h1>
      <Tabs tabs={[{ id: 'general', label: 'General' }, { id: 'salary', label: 'Salary' }]} activeTab="general" onTabChange={() => {}} />
      <Card variant="hover" onClick={() => console.log('Edit clicked')}>
        Edit
      </Card>
      <Card variant="hover" onClick={() => console.log('Delete clicked')}>
        Delete
      </Card>
    </div>
  );
};

const CreateEditPage = () => {
  const [formData, setFormData] = useState({ name: '', position: '', email: '' });
  const { createItem } = React.useContext(AppContext);

  const handleChange = (e) => {
    setFormData(prevState => ({ ...prevState, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createItem(formData);
  };

  return (
    <div className="create-edit-page">
      <h1>Create Employee</h1>
      <form onSubmit={handleSubmit}>
        <Input label="Name" value={formData.name} onChange={handleChange} placeholder="John Doe" />
        <Input label="Position" value={formData.position} onChange={handleChange} placeholder="Software Engineer" />
        <Input label="Email" value={formData.email} onChange={handleChange} placeholder="john.doe@example.com" />
        <Button type="submit">Create</Button>
      </form>
    </div>
  );
};

const SettingsPage = () => {
  const { user, setTheme } = React.useContext(AppContext);
  return (
    <div className="settings-page">
      <h1>Settings</h1>
      <Card variant="hover" onClick={() => console.log('Profile clicked')}>
        Profile
      </Card>
      <Card variant="hover" onClick={() => console.log('Notifications clicked')}>
        Notifications
      </Card>
      <Button variant="danger">Danger Zone</Button>
    </div>
  );
};

const ProfilePage = () => {
  const { user } = React.useContext(AppContext);
  return (
    <div className="profile-page">
      <h1>Profile</h1>
      <img src="/avatar.png" alt="Avatar" />
      <p>{user.name}</p>
      <Button variant="danger">Activity History</Button>
    </div>
  );
};

const NotFoundPage = () => {
  return (
    <div className="not-found-page">
      <h1>404</h1>
      <EmptyState 
        icon="/404.png" 
        message="Page not found" 
        action={() => console.log('Go back')}
      />
    </div>
  );
};

export default App;