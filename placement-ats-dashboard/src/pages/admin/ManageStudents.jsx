import { useState, useEffect } from 'react';
import { Search, MoreHorizontal, Trash2, Loader2, Users } from 'lucide-react';
import api from '../../services/api';

const ManageStudents = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState('');
    const [openMenu, setOpenMenu] = useState(null);

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const params = searchTerm ? { q: searchTerm } : {};
            const res = await api.get('/admin/students/', { params });
            setStudents(res.data);
        } catch {
            setError('Failed to load students.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(fetchStudents, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this student? This cannot be undone.')) return;
        setDeletingId(id);
        try {
            await api.delete(`/admin/student/${id}/`);
            setStudents(prev => prev.filter(s => s.id !== id));
        } catch {
            setError('Failed to delete student.');
        } finally {
            setDeletingId(null);
            setOpenMenu(null);
        }
    };

    const handleSearchChange = (e) => {
        const val = e.target.value;
        setSearchTerm(val);
        setSearchParams(val ? { q: val } : {}, { replace: true });
    };

    return (
        <div className="p-6 md:p-8 space-y-6 animate-fade-in font-sans transition-colors duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Manage Students</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{students.length} student{students.length !== 1 ? 's' : ''} registered</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                    <input
                        type="text"
                        placeholder="Search students..."
                        value={searchTerm}
                        onChange={handleSearchChange}
                        className="pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-400 outline-none w-64 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 transition-all font-sans"
                    />
                </div>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm">{error}</div>
            )}

            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden transition-colors">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 text-xs uppercase text-gray-500 dark:text-gray-400 font-semibold tracking-wider">
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4">Email</th>
                                <th className="px-6 py-4">Username</th>
                                <th className="px-6 py-4">Joined</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800 text-sm">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="py-16 text-center">
                                        <Loader2 size={28} className="animate-spin text-indigo-400 mx-auto" />
                                    </td>
                                </tr>
                            ) : students.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-16 text-center">
                                        <Users size={40} className="text-gray-300 dark:text-gray-700 mx-auto mb-2" />
                                        <p className="text-gray-400 dark:text-gray-500 font-medium">No students found</p>
                                    </td>
                                </tr>
                            ) : students.map((student) => (
                                <tr key={student.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs flex-shrink-0">
                                                {(student.first_name || student.username || 'S').charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-gray-900 dark:text-white">
                                                    {student.first_name && student.last_name
                                                        ? `${student.first_name} ${student.last_name}`
                                                        : student.username}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{student.email}</td>
                                    <td className="px-6 py-4 text-gray-400 dark:text-gray-500 font-mono text-xs">@{student.username}</td>
                                    <td className="px-6 py-4 text-gray-400 dark:text-gray-500 text-xs">
                                        {student.date_joined ? new Date(student.date_joined).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="relative inline-block">
                                            <button
                                                onClick={() => setOpenMenu(openMenu === student.id ? null : student.id)}
                                                className="text-gray-400 dark:text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
                                            >
                                                <MoreHorizontal size={18} />
                                            </button>
                                            {openMenu === student.id && (
                                                <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 z-10 overflow-hidden">
                                                    <button
                                                        onClick={() => handleDelete(student.id)}
                                                        disabled={deletingId === student.id}
                                                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                                                    >
                                                        {deletingId === student.id
                                                            ? <Loader2 size={14} className="animate-spin" />
                                                            : <Trash2 size={14} />}
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-gray-800">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                        {loading ? 'Loading...' : `${students.length} student${students.length !== 1 ? 's' : ''} total`}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default ManageStudents;
