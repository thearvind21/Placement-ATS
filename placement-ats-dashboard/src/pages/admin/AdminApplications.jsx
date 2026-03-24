import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from "clsx";
import {
    FileText, Search, Filter, ChevronDown,
    CheckCircle, Clock, XCircle, AlertCircle,
    ArrowUpRight, Loader2, Upload
} from 'lucide-react';
import api from '../../services/api';

const STATUS_OPTIONS = ['All', 'Applied', 'Screening', 'Interview', 'Offer', 'Rejected'];

const statusStyle = {
    Applied: 'bg-blue-50 text-blue-600 border-blue-100',
    Screening: 'bg-purple-50 text-purple-600 border-purple-100',
    Interview: 'bg-orange-50 text-orange-600 border-orange-100',
    Offer: 'bg-green-50 text-green-600 border-green-100',
    Rejected: 'bg-red-50 text-red-600 border-red-100',
};

const statusIcon = {
    Applied: Clock, Screening: AlertCircle,
    Interview: ArrowUpRight, Offer: CheckCircle, Rejected: XCircle,
};

const AdminApplications = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const queryFromUrl = searchParams.get('q') || '';

    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState(queryFromUrl);
    const [statusFilter, setStatusFilter] = useState('All');
    const [updating, setUpdating] = useState(null);
    const [error, setError] = useState('');

    // Sync search state with URL when it changes (e.g. from Global Search)
    useEffect(() => {
        setSearch(queryFromUrl);
    }, [queryFromUrl]);

    const fetchApps = async (isPoll = false) => {
        if (!isPoll) setLoading(true);
        try {
            const params = {};
            if (search) params.q = search;
            if (statusFilter !== 'All') params.status = statusFilter;
            const res = await api.get('/admin/applications/', { params });
            setApps(res.data);
            setError('');
        } catch {
            if (!isPoll) setError('Failed to load applications.');
        } finally {
            if (!isPoll) setLoading(false);
        }
    };

    useEffect(() => {
        fetchApps();
        const interval = setInterval(() => fetchApps(true), 10000); // Polling every 10s
        return () => clearInterval(interval);
    }, [search, statusFilter]);

    const handleSearchChange = (e) => {
        const val = e.target.value;
        setSearch(val);
        setSearchParams(val ? { q: val } : {}, { replace: true });
    };

    const updateStatus = async (id, newStatus) => {
        setUpdating(id);
        const app = apps.find(a => a.id === id);
        try {
            // Using FormData for consistency with file upload requirements
            const formData = new FormData();
            formData.append('status', newStatus);

            const res = await api.patch(`/admin/applications/${id}/`, formData);
            setApps(prev => prev.map(a => a.id === id ? res.data : a));
            setError('');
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
        <div className="p-6 md:p-8 space-y-6 animate-fade-in font-sans transition-colors duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Applications</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Review and update all student job applications</p>
                </div>
                <div className="flex items-center gap-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 shadow-sm w-full md:w-72">
                    <Search size={16} className="text-gray-400" />
                    <input
                        value={search}
                        onChange={handleSearchChange}
                        placeholder="Search student or job..."
                        className="bg-transparent outline-none text-sm flex-1 dark:text-gray-200"
                    />
                </div>
            </div>

            {/* Status Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {STATUS_OPTIONS.slice(1).map(s => {
                    const Icon = statusIcon[s];
                    const isSelected = statusFilter === s;
                    return (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(isSelected ? 'All' : s)}
                            className={`p-4 rounded-2xl border text-left transition-all hover:shadow-md ${isSelected ? statusStyle[s] + ' border-2 ring-2 ring-offset-2 dark:ring-offset-gray-950 ring-indigo-500/20' : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800'}`}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{s}</span>
                                <Icon size={14} className={isSelected ? '' : 'text-gray-400'} />
                            </div>
                            <p className="text-2xl font-bold text-gray-800 dark:text-white">{counts[s] ?? 0}</p>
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
                        className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-colors ${statusFilter === s ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-500/20' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-800 hover:border-indigo-300 dark:hover:border-indigo-700'}`}
                    >
                        {s}
                    </button>
                ))}
            </div>

            {error && (
                <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-xl px-4 py-3 text-sm text-red-600 dark:text-red-400">
                    <AlertCircle size={15} /> {error}
                </div>
            )}

            {/* Table */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider bg-gray-50/50 dark:bg-gray-800/30">
                                <th className="px-6 py-4">Student</th>
                                <th className="px-6 py-4">Job</th>
                                <th className="px-6 py-4">Applied</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Update</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
                            {loading ? (
                                <tr><td colSpan={5} className="py-16 text-center">
                                    <Loader2 size={28} className="animate-spin text-indigo-400 mx-auto" />
                                </td></tr>
                            ) : apps.length === 0 ? (
                                <tr><td colSpan={5} className="py-16 text-center text-gray-400 dark:text-gray-500 font-medium">No applications found.</td></tr>
                            ) : apps.map(app => {
                                const Icon = statusIcon[app.status] || Clock;
                                return (
                                    <tr key={app.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-gray-800 dark:text-gray-200">{app.student_name}</p>
                                            <p className="text-xs text-gray-400 dark:text-gray-500">{app.student_email}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="font-medium text-gray-700 dark:text-gray-300 truncate max-w-[180px]">{app.job_title}</p>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-500 font-medium">{app.applied_at}</td>
                                        <td className="px-6 py-4">
                                            <span className={clsx(
                                                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border",
                                                statusStyle[app.status] || "bg-gray-50 text-gray-500 border-gray-100"
                                            )}>
                                                <Icon size={11} /> {app.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-2">
                                                <div className="relative inline-block w-full max-w-[140px]">
                                                    {updating === app.id ? (
                                                        <div className="flex items-center justify-center py-1.5 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                                            <Loader2 size={14} className="animate-spin text-indigo-500" />
                                                        </div>
                                                    ) : (
                                                        <select
                                                            value={app.status}
                                                            onChange={e => updateStatus(app.id, e.target.value)}
                                                            className="text-xs font-bold bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-lg px-2.5 py-2 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/30 cursor-pointer w-full transition-all appearance-none"
                                                        >
                                                            {STATUS_OPTIONS.slice(1).map(s => (
                                                                <option key={s} value={s}>{s}</option>
                                                            ))}
                                                        </select>
                                                    )}
                                                </div>
                                                {app.status === 'Offer' && (
                                                    <div className="flex flex-col gap-1.5 p-2 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-xl border border-indigo-100/50 dark:border-indigo-900/20">
                                                        <label className="text-[9px] font-black text-indigo-400 dark:text-indigo-500 uppercase tracking-widest">Offer Management</label>
                                                        <div className="flex items-center gap-2">
                                                            {app.offer_letter && (
                                                                <a
                                                                    href={app.offer_letter}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="w-8 h-8 rounded-lg bg-white dark:bg-gray-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-sm hover:scale-110 transition-transform"
                                                                    title="View Offer Letter"
                                                                >
                                                                    <FileText size={14} />
                                                                </a>
                                                            )}
                                                            <div className="relative flex-1 group/upload">
                                                                <input
                                                                    type="file"
                                                                    id={`file-${app.id}`}
                                                                    onChange={async (e) => {
                                                                        const file = e.target.files[0];
                                                                        if (!file) return;
                                                                        const formData = new FormData();
                                                                        formData.append('offer_letter', file);
                                                                        setUpdating(app.id);
                                                                        try {
                                                                            const res = await api.patch(`/admin/applications/${app.id}/`, formData);
                                                                            setApps(prev => prev.map(a => a.id === app.id ? res.data : a));
                                                                            setError('');
                                                                        } catch {
                                                                            setError('Failed to upload offer letter.');
                                                                        } finally {
                                                                            setUpdating(null);
                                                                        }
                                                                    }}
                                                                    className="hidden"
                                                                />
                                                                <label
                                                                    htmlFor={`file-${app.id}`}
                                                                    className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer text-[10px] font-bold transition-colors shadow-sm"
                                                                >
                                                                    <Upload size={12} /> {app.offer_letter ? 'Replace' : 'Upload'}
                                                                </label>
                                                            </div>
                                                        </div>
                                                    </div>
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
        </div>
    );
};


export default AdminApplications;
