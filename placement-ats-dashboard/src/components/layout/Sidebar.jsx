import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, User, FileText, Briefcase, Bookmark,
    Activity, Video, Target, Bell, Settings, LogOut,
    ChevronLeft, ChevronRight, Layers
} from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { useState, useEffect } from 'react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const [userName, setUserName] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem('access');
            if (token) {
                try {
                    const res = await fetch('http://127.0.0.1:8000/api/student/profile/', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (res.ok) {
                        const data = await res.json();
                        setUserName(data.user.username);
                    }
                } catch (error) {
                    console.error("Error fetching profile", error);
                }
            }
        };
        fetchProfile();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        localStorage.removeItem('role');
        navigate('/login');
    };

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        { name: 'My Profile', icon: User, path: '/dashboard/profile' },
        { name: 'Resume Builder', icon: FileText, path: '/dashboard/resume' },
        { name: 'Jobs', icon: FileText, path: '/dashboard/jobs' },
        { name: 'Applied Jobs', icon: Briefcase, path: '/dashboard/applications' },
        // { name: 'Saved Jobs', icon: Bookmark, path: '/dashboard/saved' },
        { name: 'ATS Score', icon: Activity, path: '/dashboard/ats' },
        { name: 'Mock Interviews', icon: Video, path: '/dashboard/interviews' },
        { name: 'Settings', icon: Settings, path: '/dashboard/settings' },
    ];

    return (
        <motion.div
            initial={{ width: isOpen ? 280 : 80 }}
            animate={{ width: isOpen ? 280 : 80 }}
            transition={{ duration: 0.3, type: 'spring', stiffness: 100 }}
            className="h-screen bg-white/80 backdrop-blur-xl border-r border-gray-100 flex flex-col shadow-2xl shadow-indigo-500/5 relative z-20"
        >
            {/* Logo Section */}
            <div className="h-20 flex items-center justify-center border-b border-gray-100/50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                        <Layers size={24} />
                    </div>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-col"
                        >
                            <span className="font-bold text-gray-800 text-lg tracking-tight">PlacementPro</span>
                            <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-500">Student Portal</span>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Toggle Button */}
            <button
                onClick={toggleSidebar}
                className="absolute -right-3 top-24 bg-white border border-gray-100 rounded-full p-1.5 shadow-lg text-gray-400 hover:text-indigo-600 hover:scale-110 transition-all z-50"
            >
                {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </button>

            {/* Navigation */}
            <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={clsx(
                                "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
                                isActive
                                    ? "bg-gradient-to-r from-indigo-50 to-violet-50 text-indigo-600 font-semibold shadow-sm"
                                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                            )}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-500 to-violet-500"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                />
                            )}

                            <item.icon
                                size={22}
                                className={clsx(
                                    "transition-colors",
                                    isActive ? "text-indigo-600" : "text-gray-400 group-hover:text-gray-600"
                                )}
                            />

                            {isOpen && (
                                <motion.span
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="whitespace-nowrap"
                                >
                                    {item.name}
                                </motion.span>
                            )}

                            {!isOpen && (
                                <div className="absolute left-16 bg-gray-900 text-white text-xs font-medium px-2 py-1.5 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap shadow-xl translate-x-2 group-hover:translate-x-0">
                                    {item.name}
                                </div>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Profile/Logout Footer */}
            <div className="p-4 border-t border-gray-100/50 bg-gray-50/50 mx-4 mb-4 rounded-2xl">
                <div className={`flex items-center gap-3 ${!isOpen && 'justify-center'}`}>
                    <img
                        src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60"
                        alt="Profile"
                        className="w-9 h-9 rounded-full border-2 border-white shadow-sm"
                    />
                    {isOpen && (
                        <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-gray-800 truncate">{userName || 'Student'}</h4>
                            <p className="text-xs text-gray-500 truncate">Student</p>
                        </div>
                    )}
                    {isOpen && (
                        <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer">
                            <LogOut size={18} />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default Sidebar;
