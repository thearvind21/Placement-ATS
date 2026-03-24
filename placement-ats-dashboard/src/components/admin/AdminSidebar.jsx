import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Users, Building2, Briefcase, FileText,
    Video, BarChart3, FileBarChart, Settings, LogOut,
    ChevronLeft, ChevronRight, Shield
} from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

import { useTheme } from "../../context/ThemeContext";

const AdminSidebar = ({ isOpen, toggleSidebar }) => {
    const { theme } = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        localStorage.removeItem('role');
        navigate('/login');
    };

    const menuItems = [
        { name: 'Overview', icon: LayoutDashboard, path: '/admin' },
        { name: 'Students', icon: Users, path: '/admin/students' },
        { name: 'Companies', icon: Building2, path: '/admin/companies' },
        { name: 'Jobs', icon: Briefcase, path: '/admin/jobs' },
        { name: 'Applications', icon: FileText, path: '/admin/applications' },
        { name: 'Analytics', icon: BarChart3, path: '/admin/analytics' },
        { name: 'Reports', icon: FileBarChart, path: '/admin/reports' },
        { name: 'Settings', icon: Settings, path: '/admin/settings' },
    ];

    return (
        <motion.div
            initial={{ width: isOpen ? 260 : 78 }}
            animate={{ width: isOpen ? 260 : 78 }}
            transition={{ duration: 0.3, type: 'spring', stiffness: 100 }}
            className={clsx(
                "h-screen border-r flex flex-col shadow-2xl relative z-20 transition-colors duration-300 flex-shrink-0",
                theme === 'dark' 
                    ? "bg-gray-900 border-gray-800 text-white" 
                    : "bg-white border-gray-100 text-gray-800"
            )}
        >

            {/* Logo */}
            <div className="h-[72px] flex items-center justify-center border-b border-gray-800/50 px-4">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-900/40">
                        <Shield size={20} className="text-white" />
                    </div>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-col"
                        >
                            <span className="font-bold text-white text-base tracking-tight leading-tight">PlacementPro</span>
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-indigo-400">Admin Panel</span>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Toggle */}
            <button
                onClick={toggleSidebar}
                className="absolute -right-3 top-[76px] bg-gray-800 border border-gray-700 rounded-full p-1.5 shadow-lg hover:bg-gray-700 text-gray-400 hover:text-white z-50 transition-all"
            >
                {isOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
            </button>

            {/* Navigation */}
            <nav className="flex-1 py-5 px-3 space-y-1 overflow-y-auto custom-scrollbar">
                {isOpen && (
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[10px] font-bold uppercase tracking-wider text-gray-500 px-3 mb-2 block"
                    >
                        Menu
                    </motion.span>
                )}
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path ||
                        (item.path !== '/admin' && location.pathname.startsWith(item.path));

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={clsx(
                                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative",
                                isActive
                                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium shadow-lg shadow-indigo-900/40"
                                    : theme === 'dark' 
                                        ? "text-gray-400 hover:bg-white/5 hover:text-white"
                                        : "text-gray-500 hover:bg-gray-50 hover:text-indigo-600"
                            )}
                        >
                            <item.icon
                                size={20}
                                className={clsx(
                                    "flex-shrink-0 transition-colors",
                                    isActive ? "text-white" : "text-gray-500 group-hover:text-gray-300"
                                )}
                            />
                            {isOpen && (
                                <motion.span
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="whitespace-nowrap text-sm"
                                >
                                    {item.name}
                                </motion.span>
                            )}
                            {!isOpen && (
                                <div className="absolute left-16 bg-gray-800 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap shadow-xl border border-gray-700">
                                    {item.name}
                                </div>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Admin Profile Footer */}
            <div className={clsx(
                "p-3 border-t transition-colors",
                theme === 'dark' ? "border-gray-800/50" : "border-gray-100"
            )}>
                <div className={clsx(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors",
                    theme === 'dark' ? "bg-white/5" : "bg-gray-50",
                    !isOpen && 'justify-center'
                )}>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        A
                    </div>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex-1 min-w-0"
                        >
                            <p className={clsx(
                                "text-sm font-semibold truncate",
                                theme === 'dark' ? "text-gray-200" : "text-gray-800"
                            )}>Admin User</p>
                            <p className="text-[11px] text-gray-500 truncate">admin@placement.edu</p>
                        </motion.div>
                    )}
                    {isOpen && (
                        <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 transition-colors cursor-pointer">
                            <LogOut size={16} />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default AdminSidebar;
