import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, PieChart, LogOut } from 'lucide-react';

const Sidebar = ({ setAuth }) => {
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    setAuth(false);
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Data Upload', path: '/upload', icon: UploadCloud },
    { name: 'Segmentation', path: '/segmentation', icon: PieChart },
  ];

  return (
    <div className="w-64 h-full glass-panel flex flex-col border-r border-white/5 shadow-xl">
      <div className="p-6">
        <h1 className="text-xl font-bold bg-gradient-to-r from-accent to-blue-500 bg-clip-text text-transparent">
          Customer Intel
        </h1>
        <p className="text-xs text-gray-400 mt-1">Premium Analytics</p>
      </div>

      <nav className="flex-1 px-4 mt-6 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-accent/10 text-accent font-medium' 
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={20} className={isActive ? 'text-accent' : ''} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <button 
          onClick={handleLogout}
          className="flex items-center space-x-3 text-gray-400 hover:text-red-400 w-full px-4 py-3 rounded-lg transition-colors hover:bg-red-500/10"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
