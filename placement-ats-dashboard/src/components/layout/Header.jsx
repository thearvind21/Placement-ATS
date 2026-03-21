import { Search, Bell, Mail, Sun, Moon } from 'lucide-react';
import { useState } from 'react';

const Header = ({ toggleSidebar }) => {
    const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
    const [showNotif, setShowNotif] = useState(false);
    const [notifications, setNotifications] = useState([
        { id: 1, title: 'Welcome to PlacementPro', message: 'Your profile is almost complete. Finish setting it up to increase visibility.', time: 'Just now', read: false }
    ]);
    const unreadCount = notifications.filter(n => !n.read).length;

    const toggleDark = () => {
        setIsDark(!isDark);
        if (!isDark) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    };

    return (
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100/50 flex items-center justify-between px-8 sticky top-0 z-10 transition-all">

            {/* Search Bar - Modern & Clean */}
            <div className="flex-1 max-w-2xl">
                <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Search for jobs, companies, skills..."
                        className="w-full bg-gray-50/50 border border-gray-200 rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-sm hover:shadow-md"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <kbd className="hidden md:inline-flex h-6 items-center gap-1 rounded border border-gray-200 bg-gray-50 px-2 text-[10px] font-medium text-gray-500 opacity-100">
                            <span className="text-xs">⌘</span>K
                        </kbd>
                    </div>
                </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 md:gap-4 ml-6">

                {/* Theme Toggle */}
                <button
                    onClick={toggleDark}
                    className="p-2.5 text-gray-500 hover:bg-gray-100 hover:text-indigo-600 rounded-xl transition-all active:scale-95"
                >
                    {isDark ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                {/* Notifications */}
                <div className="relative">
                    <button onClick={() => setShowNotif(!showNotif)} className="relative p-2.5 text-gray-500 hover:bg-gray-100 hover:text-indigo-600 rounded-xl transition-all active:scale-95">
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                        )}
                    </button>
                    {showNotif && (
                        <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 py-3 z-50 transform origin-top-right transition-all">
                            <div className="px-4 pb-2 border-b border-gray-50 flex items-center justify-between">
                                <h3 className="font-bold text-gray-800 text-sm">Notifications</h3>
                                {unreadCount > 0 && (
                                    <span className="text-[10px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">{unreadCount} New</span>
                                )}
                            </div>
                            
                            {notifications.length === 0 ? (
                                <div className="p-4 text-center text-sm text-gray-400">No new notifications</div>
                            ) : (
                                notifications.map(notif => (
                                    <div key={notif.id} className={`px-4 py-3 cursor-pointer transition-colors border-b border-gray-50 ${notif.read ? 'bg-white' : 'hover:bg-indigo-50/50 bg-indigo-50/20'}`}>
                                        <p className="text-sm font-semibold text-gray-800">{notif.title}</p>
                                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{notif.message}</p>
                                        <p className="text-[10px] text-gray-400 font-semibold mt-2">{notif.time}</p>
                                    </div>
                                ))
                            )}

                            {unreadCount > 0 && (
                                <div className="px-4 pt-2 text-center">
                                    <button onClick={() => {
                                        setNotifications(notifications.map(n => ({...n, read: true})));
                                        setShowNotif(false);
                                    }} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">Mark all as read</button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="h-8 w-px bg-gray-200 mx-1 hidden md:block"></div>

                {/* Profile Dropdown */}
                <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-1.5 pr-3 rounded-xl transition-all border border-transparent hover:border-gray-100">
                    <div className="relative">
                        <img
                            src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=100&q=80"
                            alt="Profile"
                            className="w-9 h-9 rounded-full border-2 border-white shadow-sm object-cover"
                        />
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                    </div>

                </div>
            </div>
        </header>
    );
};

export default Header;
