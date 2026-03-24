import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, User, FileText, Briefcase, Bookmark,
    Activity, Video, Target, Bell, Settings, LogOut,
    ChevronLeft, ChevronRight, Layers
} from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { useState, useEffect } from 'react';
import { useProfile } from "../../context/ProfileContext";

import { useTheme } from "../../context/ThemeContext";
import NotificationBell from "../common/NotificationBell";
import { Sun, Moon } from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const { profile } = useProfile();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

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
            className="h-screen bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-r border-gray-100 dark:border-gray-800 flex flex-col shadow-2xl shadow-indigo-500/5 relative z-20"
        >
            {/* Logo Section */}
            <div className="h-20 flex items-center justify-center border-b border-gray-100/50 dark:border-gray-800/50">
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
                            <span className="font-bold text-gray-800 dark:text-white text-lg tracking-tight">PlacementPro</span>
                            <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-500">Student Portal</span>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Top Toolbar (Notifications + Theme) */}
            {/* <div className="flex items-center justify-around py-4 border-b border-gray-100/30 dark:border-gray-800/30">
                <NotificationBell />
                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
                    title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
                >
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
            </div> */}

            {/* Toggle Button */}
            <button
                onClick={toggleSidebar}
                className="absolute -right-3 top-24 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-full p-1.5 shadow-lg text-gray-400 hover:text-indigo-600 hover:scale-110 transition-all z-50"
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
                                    ? "bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20 text-indigo-600 dark:text-indigo-400 font-semibold shadow-sm"
                                    : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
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
                                    isActive ? "text-indigo-600 dark:text-indigo-400" : "text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300"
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
                        </Link>
                    );
                })}
            </nav>

            {/* Profile/Logout Footer */}
            <div className="p-4 border-t border-gray-100/50 dark:border-gray-800/50 bg-gray-50/50 dark:bg-gray-800/50 mx-4 mb-4 rounded-2xl">
                <div className={`flex items-center gap-3 ${!isOpen && 'justify-center'}`}>

                    <img
                        src={
                            profile?.profile_image
                                ? (profile.profile_image.startsWith('http') ? profile.profile_image : `http://127.0.0.1:8000${profile.profile_image}`)
                                : "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNTAiIGhlaWdodD0iMTUwIiB2aWV3Qm94PSIwIDAgMTUwIDE1MCI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTUwIiBmaWxsPSIjZWVlIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZpbGw9IiNhYWEiIGR5PSIuM2VtIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIyMCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+VXNlcjwvdGV4dD48L3N2Zz4="
                        }
                        className="w-10 h-10 rounded-xl object-cover border border-gray-100 dark:border-gray-700 shadow-sm"
                        alt="Profile"
                    />
                    {isOpen && (
                        <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-gray-800 dark:text-white truncate">{profile?.first_name || profile?.username || 'Student'}</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Student</p>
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
