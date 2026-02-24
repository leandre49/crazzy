import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, Outlet } from 'react-router-dom';
import { 
  Home, 
  User, 
  Clock, 
  FileText, 
  History, 
  Settings as SettingsIcon, 
  LogOut, 
  Plus, 
  Eye, 
  EyeOff,
  Users,
  AlertTriangle,
  Calendar,
  CheckCircle,
  XCircle,
  Search,
  Printer,
  Trash2,
  Bell,
  Mail
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Mock data initialization
const initializeData = () => {
  if (!localStorage.getItem('permissions')) {
    localStorage.setItem('permissions', JSON.stringify([]));
  }
  if (!localStorage.getItem('suspendedStudents')) {
    localStorage.setItem('suspendedStudents', JSON.stringify([]));
  }
  if (!localStorage.getItem('students')) {
    localStorage.setItem('students', JSON.stringify([]));
  }
};

// Auth Context
const AuthContext = React.createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeData();
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    localStorage.setItem('currentUser', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('currentUser');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => React.useContext(AuthContext);

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen bg-gray-50">Loading...</div>;
  }

  if (!user) {
    navigate('/login');
    return null;
  }

  return children;
};

// Navbar Component
const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', icon: Home, path: '/dashboard' },
    { name: 'Permission', icon: FileText, path: '/permission' },
    { name: 'History', icon: History, path: '/history' },
    { name: 'Suspended', icon: AlertTriangle, path: '/suspended' },
    { name: 'Students', icon: Users, path: '/students' },
    { name: 'Profile', icon: User, path: '/profile' },
  ];

  navItems.push({ name: 'Settings', icon: SettingsIcon, path: '/settings' });

  return (
    <div className="w-64 bg-linear-to-b from-blue-900 to-indigo-900 text-white min-h-screen flex flex-col ">
      <div className="p-6 border-b border-blue-800">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Clock className="text-blue-300" />
          SchoolPass
        </h1>
      </div>
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.name}>
              <button
                onClick={() => navigate(item.path)}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-blue-800 transition-colors"
              >
                <item.icon size={20} />
                <span>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="p-4 border-t border-blue-800">
        <div className="flex items-center gap-3 mb-4 p-2 bg-blue-800 rounded-lg">
          <div className="bg-blue-600 w-10 h-10 rounded-full flex items-center justify-center">
            <User size={20} />
          </div>
          <div>
            <p className="font-medium">{user?.name || 'User'}</p>
            <p className="text-blue-300 text-sm capitalize">{user?.role || 'user'}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-red-700 transition-colors text-red-200 hover:text-white"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

// Layout Component
const Layout = () => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
};

// Login Page
const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (isLogin) {
        // Login logic
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
          login(user);
          toast.success('Login successful!');
          navigate('/dashboard');
        } else {
          toast.error('Invalid credentials');
        }
      } else {
        // Register logic
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const existingUser = users.find(u => u.username === username);
        
        if (existingUser) {
          toast.error('Username already exists');
          return;
        }
        
        const newUser = {
          id: Date.now(),
          username,
          password,
          name,
          role: 'admin' // Default role
        };
        
        localStorage.setItem('users', JSON.stringify([...users, newUser]));
        toast.success('Account created successfully! Please login.');
        setIsLogin(true);
        setUsername('');
        setPassword('');
        setName('');
      }
    } catch (error) {
      toast.error(isLogin ? 'Login failed' : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
            <Clock className="text-blue-600" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">{isLogin ? 'Sign In' : 'Create Account'}</h1>
          <p className="text-gray-600 mt-2">{isLogin ? 'Sign in to your account' : 'Create a new account'}</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required={!isLogin}
              />
            </div> 
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-gray-500"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
          
          <div className="text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              {isLogin ? "Don't have an account? Create one" : "Already have an account? Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Dashboard Page
const DashboardPage = () => {
  const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
  const suspendedStudents = JSON.parse(localStorage.getItem('suspendedStudents') || '[]');
  const students = JSON.parse(localStorage.getItem('students') || '[]');
  const navigate = useNavigate();
  
  // Statistics
  const totalPermissions = permissions.length;
  const activePermissions = permissions.filter(p => !p.returnTime).length;
  const returnedStudents = permissions.filter(p => p.returnTime).length;
  const lateReturns = permissions.filter(p => {
    if (!p.returnTime) return false;
    const expected = new Date(p.expectedReturn);
    const actual = new Date(p.returnTime);
    return actual > expected;
  }).length;
  
  const totalStudents = students.length;

  const stats = [
    { name: 'Total Permissions', value: totalPermissions, icon: FileText, onClick: () => navigate('/history') },
    { name: 'Active Permissions', value: activePermissions, icon: Clock, onClick: () => navigate('/history') },
    { name: 'Returned Students', value: returnedStudents, icon: CheckCircle, onClick: () => navigate('/history') },
    { name: 'Late Returns', value: lateReturns, icon: AlertTriangle, onClick: () => navigate('/history') },
    { name: 'Suspended Students', value: suspendedStudents.length, icon: XCircle, onClick: () => navigate('/suspended') },
    { name: 'Total Students', value: totalStudents, icon: Users, onClick: () => navigate('/students') },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600">Overview of school permission activities</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <div 
            key={index} 
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
            onClick={stat.onClick}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">{stat.name}</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stat.value}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <stat.icon className="text-blue-600" size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Permissions</h2>
          <div className="space-y-4">
            {permissions.slice(-3).reverse().map((permission) => (
              <div key={permission.id} className="border-l-4 border-blue-500 pl-4 py-2">
                <p className="font-medium">{permission.studentName}</p>
                <p className="text-sm text-gray-600">{permission.reason}</p>
                <p className="text-xs text-gray-500">
                  {new Date(permission.leaveTime).toLocaleString()}
                </p>
              </div>
            ))}
            {permissions.length === 0 && (
              <p className="text-gray-500 text-center py-4">No permissions granted yet</p>
            )}
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Suspended Students</h2>
          <div className="space-y-4">
            {suspendedStudents.slice(-3).map((student) => (
              <div key={student.id} className="border-l-4 border-red-500 pl-4 py-2">
                <p className="font-medium">{student.name}</p>
                <p className="text-sm text-gray-600">Suspended on {new Date(student.date).toLocaleDateString()}</p>
              </div>
            ))}
            {suspendedStudents.length === 0 && (
              <p className="text-gray-500 text-center py-4">No suspended students</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Permission Page
const PermissionPage = () => {
  const [studentName, setStudentName] = useState('');
  const [reason, setReason] = useState('');
  const [leaveTime, setLeaveTime] = useState('');
  const [expectedReturn, setExpectedReturn] = useState('');
  const [className, setClassName] = useState('');
  const [parentNumber, setParentNumber] = useState('');
  const [address, setAddress] = useState('');
  const [disciplineMaster, setDisciplineMaster] = useState('Mr. Johnson');
  const students = JSON.parse(localStorage.getItem('students') || '[]');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!studentName || !reason || !leaveTime || !expectedReturn || !className || !parentNumber || !address) {
      toast.error('Please fill all fields');
      return;
    }
    
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const newPermission = {
      id: Date.now(),
      studentName,
      reason,
      className,
      parentNumber,
      address,
      disciplineMaster,
      leaveTime: new Date(leaveTime).toISOString(),
      expectedReturn: new Date(expectedReturn).toISOString(),
      returnTime: null,
      status: 'active'
    };
    
    localStorage.setItem('permissions', JSON.stringify([...permissions, newPermission]));
    toast.success('Permission granted successfully!');
    
    // Print functionality
    const printContent = `
      Student Name: <b> ${studentName} </b>
      Reason for Leaving: <b>${reason} </b>
      Class:<b> ${className}</b>
      Parent Contact:<b> ${parentNumber}</b>
      Address: <b>${address}</b>
      Discipline Master: ${disciplineMaster}
      Leave Time: ${new Date(leaveTime).toLocaleString()}
      Expected Return Time: ${new Date(expectedReturn).toLocaleString()}
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title >Permission Slip</title>
          <style>
            body { font-family: sans-serif; padding: 20px; gap: space-between  }
            .header { text-align: center; margin-bottom: 20px;}
            .content { line-height: 1.6;gap space-between }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>School Permission Slip</h2>
          </div>
          <div class="content">
            <pre>${printContent}</pre>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
    
    // Reset form
    setStudentName('');
    setReason('');
    setLeaveTime('');
    setExpectedReturn('');
    setClassName('');
    setParentNumber('');
    setAddress('');
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Grant Permission</h1>
        <p className="text-gray-600">Fill in the details for student permission to leave school</p>
      </div>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Student Name</label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter student's full name"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
              <select
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select Class</option>
                  <option value="SINIOR 1">SINIOR 1 </option>
                  <option value="SINIOR 2">SINIOR 2 </option>
                  <option value="SINIOR 3">SINIOR 3 </option>
                  <option value="LEVEL 3 SOD">Level 3 SOD</option>
                  <option value="LEVEL 4 SOD">Level 4 SOD</option>
                  <option value="LEVEL 5 SOD">Level 5 SOD</option>
                  <option value="Grade 10B">Level 3 CSA</option>
                  <option value="Grade 11A">Level 4 CSA</option>
                  <option value="Grade 11B">Level  5 CSA</option>
                  <option value="Grade 12A">Level  3 TOR</option>
                  <option value="Grade 12B">Level  4 TOR</option>
                  <option value="Grade 12B">Level  5 TOR</option>
                  <option value="Grade 12B">Level  3 FBO</option>
                  <option value="Grade 12B">Level  4 FBO</option>
                  <option value="Grade 12B">Level  5 FBO</option>
                  <option value="Grade 12B">Level  3 BDC</option>
                  <option value="Grade 12B">Level  4 BDC</option>
                  <option value="Grade 12B">Level  5 BDC</option>
                  <option value="Grade 12B">SINIOR  4 ACC</option>
                  <option value="Grade 12B">SINIOR  5 ACC</option>
                  <option value="Grade 12B">SINIOR  6 ACC</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Leaving</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="3"
              placeholder="Enter the reason for leaving school"
              required
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Parent/Guardian Phone Number</label>
              <input
                type="tel"
                value={parentNumber}
                onChange={(e) => setParentNumber(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter parent phone number"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address/Location</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter destination address"
                required
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Leave Time</label>
              <input
                type="datetime-local"
                value={leaveTime}
                onChange={(e) => setLeaveTime(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expected Return Time</label>
              <input
                type="datetime-local"
                value={expectedReturn}
                onChange={(e) => setExpectedReturn(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Discipline Master</label>
            <input
              type="text"
              value={disciplineMaster}
              onChange={(e) => setDisciplineMaster(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter discipline master name"
            />
          </div>
          
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Plus size={20} />
            Grant Permission & Print
          </button>
        </form>
      </div>
    </div>
  );
};

// History Page
const HistoryPage = () => {
  const [permissions, setPermissions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const storedPermissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    setPermissions(storedPermissions);
  }, []);

  const handleReturn = (id) => {
    const updatedPermissions = permissions.map(perm => {
      if (perm.id === id && !perm.returnTime) {
        return { ...perm, returnTime: new Date().toISOString(), status: 'returned' };
      }
      return perm;
    });
    
    setPermissions(updatedPermissions);
    localStorage.setItem('permissions', JSON.stringify(updatedPermissions));
    toast.success('Return confirmed!');
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this permission record?')) {
      const updatedPermissions = permissions.filter(perm => perm.id !== id);
      setPermissions(updatedPermissions);
      localStorage.setItem('permissions', JSON.stringify(updatedPermissions));
      toast.success('Record deleted successfully!');
    }
  };

  const filteredPermissions = permissions.filter(perm => {
    const matchesSearch = perm.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         perm.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         perm.className.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchesSearch) return false;
    
    if (filter === 'active') return !perm.returnTime;
    if (filter === 'returned') return perm.returnTime;
    if (filter === 'late') {
      if (!perm.returnTime) return false;
      const expected = new Date(perm.expectedReturn);
      const actual = new Date(perm.returnTime);
      return actual > expected;
    }
    return true;
  });

  const getStatus = (perm) => {
    if (perm.returnTime) {
      const expected = new Date(perm.expectedReturn);
      const actual = new Date(perm.returnTime);
      return actual > expected ? 'Late' : 'On Time';
    }
    return 'Active';
  };

  const getStatusColor = (perm) => {
    if (perm.returnTime) {
      const expected = new Date(perm.expectedReturn);
      const actual = new Date(perm.returnTime);
      return actual > expected ? 'text-red-600' : 'text-green-600';
    }
    return 'text-blue-600';
  };

  // Auto notify parents for late returns
  useEffect(() => {
    const checkLateReturns = () => {
      const now = new Date();
      permissions.forEach(perm => {
        if (!perm.returnTime && !perm.parentNotified) {
          const expectedReturn = new Date(perm.expectedReturn);
          if (now > expectedReturn) {
            // Mark as notified and show notification
            const updatedPermissions = permissions.map(p => 
              p.id === perm.id ? { ...p, parentNotified: true } : p
            );
            setPermissions(updatedPermissions);
            localStorage.setItem('permissions', JSON.stringify(updatedPermissions));
            
            toast.info(`Parent notification sent for ${perm.studentName} - Late return!`, {
              autoClose: 5000
            });
          }
        }
      });
    };

    const interval = setInterval(checkLateReturns, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [permissions]);

  return (
    <div>
      <div className="mb-6 w-full overflow-x-hidden">
        <h1 className="text-3xl font-bold text-gray-800">Permission History</h1>
        <p className="text-gray-600">View and manage all granted permissions</p>
      </div>
      
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by name, reason, or class..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg ${filter === 'active' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Active
          </button>
          <button
            onClick={() => setFilter('returned')}
            className={`px-4 py-2 rounded-lg ${filter === 'returned' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Returned
          </button>
          <button
            onClick={() => setFilter('late')}
            className={`px-4 py-2 rounded-lg ${filter === 'late' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Late Returns
          </button>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full">
            <thead className="bg-blue-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expected Return</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Return Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPermissions.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-4 text-center text-gray-500">
                    No permissions found
                  </td>
                </tr>
              ) : (
                filteredPermissions.map((perm) => (
                  <tr key={perm.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{perm.studentName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {perm.className}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{perm.reason}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(perm.leaveTime).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(perm.expectedReturn).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {perm.returnTime ? new Date(perm.returnTime).toLocaleString() : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(perm)}`}>
                        {getStatus(perm)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        {!perm.returnTime ? (
                          <button
                            onClick={() => handleReturn(perm.id)}
                            className="text-blue-600 hover:text-blue-900 font-medium"
                          >
                            Confirm Return
                          </button>
                        ) : (
                          <span className="text-gray-500">Returned</span>
                        )}
                        <button
                          onClick={() => handleDelete(perm.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Suspended Students Page
const SuspendedPage = () => {
  const [suspendedStudents, setSuspendedStudents] = useState([]);
  const [name, setName] = useState('');
  const [reason, setReason] = useState('');
  const [className, setClassName] = useState('');
  const [parentNumber, setParentNumber] = useState('');
  const [address, setAddress] = useState('');
  const [leaveTime, setLeaveTime] = useState('');
  const [expectedReturn, setExpectedReturn] = useState('');
  const students = JSON.parse(localStorage.getItem('students') || '[]');

  useEffect(() => {
    const storedSuspended = JSON.parse(localStorage.getItem('suspendedStudents') || '[]');
    setSuspendedStudents(storedSuspended);
  }, []);

  const handleSuspend = (e) => {
    e.preventDefault();
    
    if (!name || !reason || !className || !parentNumber || !address || !leaveTime || !expectedReturn) {
      toast.error('Please fill all fields');
      return;
    }
    
    const newSuspended = {
      id: Date.now(),
      name,
      reason,
      className,
      parentNumber,
      address,
      leaveTime: new Date(leaveTime).toISOString(),
      expectedReturn: new Date(expectedReturn).toISOString(),
      date: new Date().toISOString()
    };
    
    const updatedSuspended = [...suspendedStudents, newSuspended];
    setSuspendedStudents(updatedSuspended);
    localStorage.setItem('suspendedStudents', JSON.stringify(updatedSuspended));
    
    toast.success('Student suspended successfully!');
    
    // Print suspension notice
    const printContent = `
Dear parent/guardian,

We would like to inform you that your child <b> ${name} </b>has been given a weekend suspension because of <b> ${reason}</b>. 

For this reason, the child is going home on <b> ${new Date(leaveTime).toLocaleDateString()} </b> at <b> ${new Date(leaveTime).toLocaleTimeString()} </b> and is expected to return on <b> ${new Date(expectedReturn).toLocaleDateString()} </b> at <b>${new Date(expectedReturn).toLocaleTimeString()}.</b>

When bringing the child back to school, if you wish to come later than the expected return time, the school administration must be informed before that day.

Class:<b> ${className}</b>
Parent Contact: <b>${parentNumber} </b>
Address: <b>${address}</b>

School Administration
<br>


<b> Dear student you are requested to return suspension notice to discplinary master if you came back </b>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Suspension Notice</title>
          <style>
            body { font-family: sans-serif; padding: 20px; line-height: 1.6; }
            .header { text-align: center; margin-bottom: 20px; }
            .content { margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>Weekend Suspension Notice</h2>
          </div>
          <div class="content">
            ${printContent}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
    
    // Reset form
    setName('');
    setReason('');
    setClassName('');
    setParentNumber('');
    setAddress('');
    setLeaveTime('');
    setExpectedReturn('');
  };

  const handleRemove = (id) => {
    if (window.confirm('Are you sure you want to remove this suspension record?')) {
      const updatedSuspended = suspendedStudents.filter(student => student.id !== id);
      setSuspendedStudents(updatedSuspended);
      localStorage.setItem('suspendedStudents', JSON.stringify(updatedSuspended));
      toast.success('Student removed from suspension list');
    }
  };

  const handleNotifyParent = (student) => {
    toast.success(`Parent notification sent to ${student.parentNumber} for ${student.name}!`);
    const Notifyparentcontent = `
    Dear Parent, 
    We would like to inform you that your child <b> ${name} </b>has been given a weekend suspension because of ${reason}.
     `;
     const notifyWindow = window.open('', '_blank');
     notifyWindow.document.write(`
      <html>
        <head>
          <title>Parent Notification</title>
          <style>
            body { font-family: sans-serif; padding: 20px; line-height: 1.6; }
            .header { text-align: center; margin-bottom: 20px; }
            .content { margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>Parent Notification</h2>
          </div>
          <div class="content">
            <pre>${Notifyparentcontent}</pre>
          </div>
        </body>
      </html>
    `);
    notifyWindow.document.close();
    notifyWindow.print();
    // In a real app, this would send an actual notification
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Suspended Students</h1>
        <p className="text-gray-600">Manage students who have been suspended</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Suspend Student</h2>
          <form onSubmit={handleSuspend} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Student Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter student's name"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                <select
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Class</option>
                  <option value="Grade 7A">SINIOR 1 </option>
                  <option value="Grade 7A">SINIOR 2 </option>
                  <option value="Grade 7A">SINIOR 3 </option>
                  <option value="Grade 9A">Level 3 SOD</option>
                  <option value="Grade 9B">Level 4 SOD</option>
                  <option value="Grade 10A">Level 5 SOD</option>
                  <option value="Grade 10B">Level 3 CSA</option>
                  <option value="Grade 11A">Level 4 CSA</option>
                  <option value="Grade 11B">Level  5 CSA</option>
                  <option value="Grade 12A">Level  3 TOR</option>
                  <option value="Grade 12B">Level  4 TOR</option>
                  <option value="Grade 12B">Level  5 TOR</option>
                  <option value="Grade 12B">Level  3 FBO</option>
                  <option value="Grade 12B">Level  4 FBO</option>
                  <option value="Grade 12B">Level  5 FBO</option>
                  <option value="Grade 12B">Level  3 BDC</option>
                  <option value="Grade 12B">Level  4 BDC</option>
                  <option value="Grade 12B">Level  5 BDC</option>
                  <option value="Grade 12B">SINIOR  4 ACC</option>
                  <option value="Grade 12B">SINIOR  5 ACC</option>
                  <option value="Grade 12B">SINIOR  6 ACC</option>
                  {/* <option value="Grade 12B">Level  ACC</option> */}
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Suspension</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="3"
                placeholder="Enter the reason for suspension"
                required
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Parent/Guardian Phone Number</label>
                <input
                  type="tel"
                  value={parentNumber}
                  onChange={(e) => setParentNumber(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter parent phone number"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address/Location</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter destination address"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Time</label>
                <input
                  type="datetime-local"
                  value={leaveTime}
                  onChange={(e) => setLeaveTime(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expected Return Time</label>
                <input
                  type="datetime-local"
                  value={expectedReturn}
                  onChange={(e) => setExpectedReturn(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
            
            <button
              type="submit"
              className="bg-red-600 text-white px-6 py-2.5 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
            >
              <AlertTriangle size={20} />
              Suspend Student & Print Notice
            </button>
          </form>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Suspended Students List</h2>
          <div className="space-y-4">
            {suspendedStudents.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No suspended students</p>
            ) : (
              suspendedStudents.map((student) => (
                <div key={student.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-800">{student.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">Class: {student.className}</p>
                      <p className="text-sm text-gray-600">{student.reason}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        Suspended on: {new Date(student.date).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        Leave: {new Date(student.leaveTime).toLocaleString()} | 
                        Return: {new Date(student.expectedReturn).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleNotifyParent(student)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Notify Parent"
                      >
                        <Bell size={16} />
                      </button>
                      <button
                        onClick={() => handleRemove(student.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Remove"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Students Page
const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [parentNumber, setParentNumber] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    const storedStudents = JSON.parse(localStorage.getItem('students') || '[]');
    setStudents(storedStudents);
  }, []);

  const handleAddStudent = (e) => {
    e.preventDefault();
    
    if (!name || !className || !parentNumber || !address) {
      toast.error('Please fill all fields');
      return;
    }
    
    const newStudent = {
      id: Date.now(),
      name,
      className,
      parentNumber,
      address,
      dateAdded: new Date().toISOString()
    };
    
    const updatedStudents = [...students, newStudent];
    setStudents(updatedStudents);
    localStorage.setItem('students', JSON.stringify(updatedStudents));
    
    toast.success('Student added successfully!');
    
    // Reset form
    setName('');
    setClassName('');
    setParentNumber('');
    setAddress('');
  };

  const handleDeleteStudent = (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      const updatedStudents = students.filter(student => student.id !== id);
      setStudents(updatedStudents);
      localStorage.setItem('students', JSON.stringify(updatedStudents));
      toast.success('Student deleted successfully');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Students Management</h1>
        <p className="text-gray-600">Register and manage all students with their classes</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Register New Student</h2>
          <form onSubmit={handleAddStudent} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter student's full name"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
              <select
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                  
                 <option value="Grade 7A">SINIOR 1 </option>
                  <option value="Grade 7A">SINIOR 2 </option>
                  <option value="Grade 7A">SINIOR 3 </option>
                  <option value="Grade 9A">Level 3 SOD</option>
                  <option value="Grade 9B">Level 4 SOD</option>
                  <option value="Grade 10A">Level 5 SOD</option>
                  <option value="Grade 10B">Level 3 CSA</option>
                  <option value="Grade 11A">Level 4 CSA</option>
                  <option value="Grade 11B">Level  5 CSA</option>
                  <option value="Grade 12A">Level  3 TOR</option>
                  <option value="Grade 12B">Level  4 TOR</option>
                  <option value="Grade 12B">Level  5 TOR</option>
                  <option value="Grade 12B">Level  3 FBO</option>
                  <option value="Grade 12B">Level  4 FBO</option>
                  <option value="Grade 12B">Level  5 FBO</option>
                  <option value="Grade 12B">Level  3 BDC</option>
                  <option value="Grade 12B">Level  4 BDC</option>
                  <option value="Grade 12B">Level  5 BDC</option>
                  <option value="Grade 12B">SINIOR  4 ACC</option>
                  <option value="Grade 12B">SINIOR  5 ACC</option>
                  <option value="Grade 12B">SINIOR  6 ACC</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Parent/Guardian Phone Number</label>
              <input
                type="tel"
                value={parentNumber}
                onChange={(e) => setParentNumber(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter parent phone number"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter student's address"
                required
              />
            </div>
            
            <button
              type="submit"
              className="bg-green-600 text-white px-6 py-2.5 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
            >
              <Plus size={20} />
              Register Student
            </button>
          </form>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Student List</h2>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {students.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No students registered</p>
            ) : (
              students.map((student) => (
                <div key={student.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-gray-800">{student.name}</h3>
                      <p className="text-sm text-gray-600">Class: {student.className}</p>
                      <p className="text-sm text-gray-600">Parent: {student.parentNumber}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteStudent(student.id)}
                      className="text-red-600 hover:text-red-800 font-medium"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Profile Page
const ProfilePage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  if (!user) {
    return <div className="text-center py-12">Loading profile...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Profile</h1>
        <p className="text-gray-600">Your account information</p>
      </div>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 max-w-2xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center">
            <User className="text-blue-600" size={32} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{user.name}</h2>
            <p className="text-gray-600 capitalize">{user.role} Account</p>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Username:</span>
            <span className="font-medium">{user.username}</span>
          </div>
          
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Account Created:</span>
            <span className="font-medium">
              {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Not available'}
            </span>
          </div>
          
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Role:</span>
            <span className="font-medium capitalize">{user.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Settings Page
const UserSettings = () => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const updatedUsers = users.map(u => 
      u.id === user.id ? { ...u, name } : u
    );
    
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    
    // Update current user in context
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    currentUser.name = name;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    toast.success('Profile updated successfully!');
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const currentUser = users.find(u => u.id === user.id);
    
    if (currentUser.password !== currentPassword) {
      toast.error('Current password is incorrect');
      return;
    }
    
    const updatedUsers = users.map(u => 
      u.id === user.id ? { ...u, password: newPassword } : u
    );
    
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    toast.success('Password changed successfully!');
    
    // Reset form
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
        <p className="text-gray-600">Manage your account settings</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Profile Settings</h2>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input
                type="text"
                value={user?.username || ''}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <input
                type="text"
                value={user?.role || ''}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed capitalize"
              />
            </div>
            
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Update Profile
            </button>
          </form>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Change Password</h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Change Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  return (
    <AuthProvider>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="permission" element={<PermissionPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="suspended" element={<SuspendedPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<UserSettings />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
