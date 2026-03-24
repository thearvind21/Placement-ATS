import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Building2, Search, Plus, Briefcase, MapPin,
    CheckCircle, XCircle, Loader2, Edit3
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const BACKEND = 'http://localhost:8000';

const getLogoUrl = (logo) => {
    if (!logo) return null;
    if (logo.startsWith('http')) return logo;
    return `${BACKEND}${logo}`;
};

const AdminCompanies = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [error, setError] = useState('');

    const fetchCompanies = async () => {
        setLoading(true);
        try {
            const res = await api.get('/admin/jobs/');
            const map = {};
            res.data.forEach(job => {
                const name = job.company_name || 'Unknown';
                if (!map[name]) {
                    map[name] = {
                        name,
                        jobs: [],
                        location: job.location,
                        logo: job.company_logo || null,
                    };
                }
                // Prefer a job that has a logo
                if (job.company_logo && !map[name].logo) {
                    map[name].logo = job.company_logo;
                }
                map[name].jobs.push(job);
            });
            setCompanies(Object.values(map));
        } catch {
            setError('Failed to load companies.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCompanies(); }, []);

    const filtered = companies.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="p-6 md:p-8 space-y-6 animate-fade-in font-sans transition-colors duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Companies</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">All companies with active job listings</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 shadow-sm w-full md:w-56 transition-all">
                        <Search size={16} className="text-gray-400 dark:text-gray-500" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search companies..."
                            className="bg-transparent outline-none text-sm flex-1 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
                        />
                    </div>
                    <Link
                        to="/admin/jobs/new"
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        <Plus size={16} /> Post Job
                    </Link>
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-xl px-4 py-3 text-sm text-red-600 dark:text-red-400">
                    <XCircle size={15} /> {error}
                </div>
            )}

            {loading ? (
                <div className="flex items-center justify-center h-48">
                    <Loader2 size={32} className="animate-spin text-indigo-400" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-gray-400 dark:text-gray-600">
                    <Building2 size={48} className="mb-4 opacity-30" />
                    <p className="font-semibold text-lg">No companies found</p>
                    <p className="text-sm mt-1">Post a job with a company name to see it listed here</p>
                    <Link
                        to="/admin/jobs/new"
                        className="mt-4 px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl text-sm hover:bg-indigo-700 transition-colors"
                    >
                        Post First Job
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filtered.map((company, i) => {
                        const logoUrl = getLogoUrl(company.logo);
                        return (
                            <motion.div
                                key={company.name}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.04 }}
                                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-5 hover:shadow-md dark:shadow-none transition-all flex flex-col"
                            >
                                <div className="flex items-start gap-4 mb-4">
                                    {/* Logo or fallback initial */}
                                    <div className="w-14 h-14 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
                                        {logoUrl ? (
                                            <img
                                                src={logoUrl}
                                                alt={`${company.name} logo`}
                                                className="w-full h-full object-contain p-1"
                                                onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                            />
                                        ) : null}
                                        <span
                                            className={`w-full h-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xl ${logoUrl ? 'hidden' : 'flex'}`}
                                        >
                                            {company.name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="font-bold text-gray-900 dark:text-white truncate">{company.name}</h3>
                                            <Link 
                                                to={`/admin/jobs/${company.jobs[0]?.id}/edit`}
                                                className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                                                title="Edit Company Details"
                                            >
                                                <Edit3 size={14} />
                                            </Link>
                                        </div>
                                        {company.location && (
                                            <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1 mt-0.5">
                                                <MapPin size={11} /> {company.location}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 mb-4">
                                    <span className="flex items-center gap-1 text-xs font-semibold bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-full">
                                        <Briefcase size={11} /> {company.jobs.length} Job{company.jobs.length !== 1 ? 's' : ''}
                                    </span>
                                    <span className="flex items-center gap-1 text-xs font-semibold bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-2.5 py-1 rounded-full">
                                        <CheckCircle size={11} /> Active
                                    </span>
                                </div>

                                <div className="mt-auto pt-4 border-t border-gray-50 dark:border-gray-800 flex gap-2">
                                    <Link 
                                        to={`/admin/jobs?search=${encodeURIComponent(company.name)}`}
                                        className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 rounded-xl transition-colors"
                                    >
                                        Manage Jobs
                                    </Link>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AdminCompanies;
