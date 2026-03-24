import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Plus, MoreHorizontal, MapPin, Loader2, Briefcase, Trash2, ToggleLeft, ToggleRight, Edit3 } from 'lucide-react';
import api from '../../services/api';

const ManageJobs = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const queryFromUrl = searchParams.get('q') || '';
    
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(queryFromUrl);
    const [openMenu, setOpenMenu] = useState(null);
    const [error, setError] = useState('');

    // Sync search state with URL when it changes
    useEffect(() => {
        setSearchTerm(queryFromUrl);
    }, [queryFromUrl]);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const res = await api.get('/admin/jobs/');
            setJobs(res.data);
        } catch {
            setError('Failed to load jobs.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchJobs(); }, []);

    const handleSearchChange = (e) => {
        const val = e.target.value;
        setSearchTerm(val);
        setSearchParams(val ? { q: val } : {}, { replace: true });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this job? All applications will also be removed.')) return;
        try {
            await api.delete(`/admin/jobs/${id}/`);
            setJobs(prev => prev.filter(j => j.id !== id));
        } catch {
            setError('Failed to delete job.');
        } finally {
            setOpenMenu(null);
        }
    };

    const handleToggleActive = async (job) => {
        try {
            const res = await api.patch(`/admin/jobs/${job.id}/`, { is_active: !job.is_active });
            setJobs(prev => prev.map(j => j.id === job.id ? { ...j, is_active: res.data.is_active } : j));
        } catch {
            setError('Failed to update job status.');
        } finally {
            setOpenMenu(null);
        }
    };

    const filtered = jobs.filter(job =>
        job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const timeAgo = (dateStr) => {
        if (!dateStr) return '—';
        const diff = Date.now() - new Date(dateStr).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        if (days < 7) return `${days}d ago`;
        return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    };

    return (
        <div className="p-6 md:p-8 space-y-6 animate-fade-in font-sans transition-colors duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Manage Jobs</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{jobs.length} job{jobs.length !== 1 ? 's' : ''} posted</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                        <input
                            type="text"
                            placeholder="Search jobs..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                            className="pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-400 outline-none bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 w-56 transition-all font-sans"
                        />
                    </div>
                    <Link to="/admin/jobs/new">
                        <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 dark:shadow-none flex items-center gap-2">
                            <Plus size={16} /> Post Job
                        </button>
                    </Link>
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
                                <th className="px-6 py-4">Job Title</th>
                                <th className="px-6 py-4">Company</th>
                                <th className="px-6 py-4">Location</th>
                                <th className="px-6 py-4">Salary</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Posted</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800 text-sm">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center">
                                        <Loader2 size={28} className="animate-spin text-indigo-400 mx-auto" />
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center">
                                        <Briefcase size={40} className="text-gray-300 dark:text-gray-700 mx-auto mb-2" />
                                        <p className="text-gray-400 dark:text-gray-500 font-medium">No jobs found</p>
                                        <Link to="/admin/jobs/new" className="mt-2 inline-block text-indigo-600 dark:text-indigo-400 font-semibold text-sm hover:underline">
                                            Post your first job →
                                        </Link>
                                    </td>
                                </tr>
                            ) : filtered.map((job) => (
                                <tr key={job.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-gray-900 dark:text-white">{job.title}</div>
                                        {job.requirements && (
                                            <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate max-w-[200px]">{job.requirements}</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{job.company_name || '—'}</td>
                                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                        <div className="flex items-center gap-1">
                                            <MapPin size={13} className="text-gray-400 dark:text-gray-500" />
                                            {job.location || '—'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300 font-medium">{job.salary || '—'}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${job.is_active
                                            ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-100 dark:border-green-900/30'
                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700'}`}>
                                            {job.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-400 dark:text-gray-500 text-xs">{timeAgo(job.posted_at)}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="relative inline-block">
                                            <button
                                                onClick={() => setOpenMenu(openMenu === job.id ? null : job.id)}
                                                className="text-gray-400 dark:text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                                            >
                                                <MoreHorizontal size={18} />
                                            </button>
                                            {openMenu === job.id && (
                                                <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 z-10 overflow-hidden">
                                                    <Link
                                                        to={`/admin/jobs/${job.id}/edit`}
                                                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                                                    >
                                                        <Edit3 size={15} className="text-gray-500 dark:text-gray-400" />
                                                        Edit Job
                                                    </Link>
                                                    <button
                                                        onClick={() => handleToggleActive(job)}
                                                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                                                    >
                                                        {job.is_active
                                                            ? <ToggleLeft size={15} className="text-gray-500 dark:text-gray-400" />
                                                            : <ToggleRight size={15} className="text-green-500" />}
                                                        {job.is_active ? 'Deactivate' : 'Activate'}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(job.id)}
                                                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                                                    >
                                                        <Trash2 size={15} /> Delete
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
                        {loading ? 'Loading...' : `${filtered.length} of ${jobs.length} job${jobs.length !== 1 ? 's' : ''}`}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default ManageJobs;
