import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText, Search, Filter, ChevronDown,
    CheckCircle, Clock, XCircle, AlertCircle,
    ArrowUpRight, Loader2
} from 'lucide-react';
import api from '../../services/api';

const STATUS_OPTIONS = ['All', 'Applied', 'Shortlisted', 'Interview', 'Accepted', 'Rejected'];

const statusStyle = {
    Applied:     'bg-blue-50 text-blue-600 border-blue-100',
    Shortlisted: 'bg-purple-50 text-purple-600 border-purple-100',
    Interview:   'bg-orange-50 text-orange-600 border-orange-100',
    Accepted:    'bg-green-50 text-green-600 border-green-100',
    Rejected:    'bg-red-50 text-red-600 border-red-100',
};

const statusIcon = {
    Applied: Clock, Shortlisted: AlertCircle,
    Interview: ArrowUpRight, Accepted: CheckCircle, Rejected: XCircle,
};

const AdminApplications = () => {
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [updating, setUpdating] = useState(null);
    const [error, setError] = useState('');

    const fetchApps = async () => {
        setLoading(true);
        try {
            const params = {};
            if (search) params.q = search;
            if (statusFilter !== 'All') params.status = statusFilter;
            const res = await api.get('/admin/applications/', { params });
            setApps(res.data);
        } catch {
            setError('Failed to load applications.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchApps(); }, [search, statusFilter]);

    const updateStatus = async (id, newStatus) => {
        setUpdating(id);
        try {
            await api.patch(`/admin/applications/${id}/`, { status: newStatus });
            setApps(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
        } catch {
            setError('Failed to update status.');
        } finally {
            setUpdating(null);
        }
    };

    const counts = STATUS_OPTIONS.slice(1).reduce((acc, s) => {
        acc[s] = apps.filter(a => a.status === s).length;
        return acc;
    }, {});

    return (
        <div className="p-6 md:p-8 space-y-6 animate-fade-in font-sans">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
                    <p className="text-gray-500 text-sm mt-0.5">Review and update all student job applications</p>
                </div>
                <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm w-full md:w-72">
                    <Search size={16} className="text-gray-400" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search student or job..."
                        className="bg-transparent outline-none text-sm flex-1"
                    />
                </div>
            </div>

            {/* Status Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {STATUS_OPTIONS.slice(1).map(s => {
                    const Icon = statusIcon[s];
                    return (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(statusFilter === s ? 'All' : s)}
                            className={`p-4 rounded-2xl border text-left transition-all hover:shadow-md ${statusFilter === s ? statusStyle[s] + ' border-2' : 'bg-white border-gray-100'}`}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-semibold text-gray-500">{s}</span>
                                <Icon size={14} />
                            </div>
                            <p className="text-2xl font-bold text-gray-800">{counts[s] ?? 0}</p>
                        </button>
                    );
                })}
            </div>

            {/* Status Filter Tabs */}
            <div className="flex gap-2 flex-wrap">
                {STATUS_OPTIONS.map(s => (
                    <button
                        key={s}
                        onClick={() => setStatusFilter(s)}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-colors ${statusFilter === s ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'}`}
                    >
                        {s}
                    </button>
                ))}
            </div>

            {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">
                    <XCircle size={15} /> {error}
                </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-gray-100 text-left text-xs text-gray-400 uppercase tracking-wider">
                            <th className="px-6 py-4">Student</th>
                            <th className="px-6 py-4">Job</th>
                            <th className="px-6 py-4">Applied</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Update</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {loading ? (
                            <tr><td colSpan={5} className="py-16 text-center">
                                <Loader2 size={28} className="animate-spin text-indigo-400 mx-auto" />
                            </td></tr>
                        ) : apps.length === 0 ? (
                            <tr><td colSpan={5} className="py-16 text-center text-gray-400">No applications found.</td></tr>
                        ) : apps.map(app => {
                            const Icon = statusIcon[app.status] || Clock;
                            return (
                                <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="font-semibold text-gray-800">{app.student_name}</p>
                                        <p className="text-xs text-gray-400">{app.student_email}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="font-medium text-gray-700 truncate max-w-[180px]">{app.job_title}</p>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500">{app.applied_at}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusStyle[app.status]}`}>
                                            <Icon size={11} /> {app.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="relative inline-block">
                                            {updating === app.id ? (
                                                <Loader2 size={16} className="animate-spin text-indigo-400" />
                                            ) : (
                                                <select
                                                    value={app.status}
                                                    onChange={e => updateStatus(app.id, e.target.value)}
                                                    className="text-xs font-semibold bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-indigo-400 cursor-pointer"
                                                >
                                                    {STATUS_OPTIONS.slice(1).map(s => (
                                                        <option key={s} value={s}>{s}</option>
                                                    ))}
                                                </select>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminApplications;
