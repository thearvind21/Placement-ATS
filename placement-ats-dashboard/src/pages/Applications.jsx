import { useState, useEffect, useMemo } from 'react';
import {
    Search, Filter, ChevronDown, ChevronUp, Eye, XCircle, X,
    Briefcase, Calendar, Award, CheckCircle, Clock, ArrowRight,
    MapPin, IndianRupee, AlertTriangle, Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';


// ─── Mock Data ────────────────────────────────────────────────
const applicationsData = [
    {
        id: 1,
        company: 'Google',
        role: 'Frontend Engineer',
        date: '2024-10-24',
        status: 'Interview',
        logo: 'https://logo.clearbit.com/google.com',
        location: 'Mountain View, CA',
        salary: '₹120k – ₹150k',
        timeline: [
            { step: 'Applied', date: 'Oct 20', done: true },
            { step: 'Screening', date: 'Oct 22', done: true },
            { step: 'Interview', date: 'Oct 24', done: true, current: true },
            { step: 'Offer', date: 'Pending', done: false },
        ],
    },
    {
        id: 2,
        company: 'Microsoft',
        role: 'UX Designer',
        date: '2024-10-18',
        status: 'Applied',
        logo: 'https://logo.clearbit.com/microsoft.com',
        location: 'Redmond, WA',
        salary: '₹115k – ₹140k',
        timeline: [
            { step: 'Applied', date: 'Oct 18', done: true, current: true },
            { step: 'Screening', date: 'Pending', done: false },
            { step: 'Interview', date: 'Pending', done: false },
            { step: 'Offer', date: 'Pending', done: false },
        ],
    },
    {
        id: 3,
        company: 'Netflix',
        role: 'Senior React Developer',
        date: '2024-09-15',
        status: 'Rejected',
        logo: 'https://logo.clearbit.com/netflix.com',
        location: 'Los Gatos, CA',
        salary: '₹180k+',
        timeline: [
            { step: 'Applied', date: 'Sep 15', done: true },
            { step: 'Screening', date: 'Sep 20', done: true },
            { step: 'Interview', date: 'Sep 22', done: true },
            { step: 'Rejected', date: 'Sep 25', done: true, failed: true },
        ],
    },
    {
        id: 4,
        company: 'Amazon',
        role: 'SDE II',
        date: '2024-10-26',
        status: 'Screening',
        logo: 'https://logo.clearbit.com/amazon.com',
        location: 'Seattle, WA',
        salary: '₹130k – ₹160k',
        timeline: [
            { step: 'Applied', date: 'Oct 26', done: true },
            { step: 'Screening', date: 'Oct 28', done: true, current: true },
            { step: 'Interview', date: 'Pending', done: false },
            { step: 'Offer', date: 'Pending', done: false },
        ],
    },
    {
        id: 5,
        company: 'Meta',
        role: 'Product Designer',
        date: '2024-10-28',
        status: 'Applied',
        logo: 'https://logo.clearbit.com/meta.com',
        location: 'Menlo Park, CA',
        salary: '₹140k – ₹170k',
        timeline: [
            { step: 'Applied', date: 'Oct 28', done: true, current: true },
            { step: 'Screening', date: 'Pending', done: false },
            { step: 'Interview', date: 'Pending', done: false },
            { step: 'Offer', date: 'Pending', done: false },
        ],
    },
    {
        id: 6,
        company: 'Spotify',
        role: 'Backend Engineer',
        date: '2024-11-01',
        status: 'Offer',
        logo: 'https://logo.clearbit.com/spotify.com',
        location: 'New York, NY',
        salary: '₹125k – ₹155k',
        timeline: [
            { step: 'Applied', date: 'Oct 10', done: true },
            { step: 'Screening', date: 'Oct 15', done: true },
            { step: 'Interview', date: 'Oct 25', done: true },
            { step: 'Offer', date: 'Nov 01', done: true, current: true },
        ],
    },
    {
        id: 7,
        company: 'Apple',
        role: 'iOS Developer',
        date: '2024-10-05',
        status: 'Interview',
        logo: 'https://logo.clearbit.com/apple.com',
        location: 'Cupertino, CA',
        salary: '₹135k – ₹165k',
        timeline: [
            { step: 'Applied', date: 'Oct 05', done: true },
            { step: 'Screening', date: 'Oct 10', done: true },
            { step: 'Interview', date: 'Oct 18', done: true, current: true },
            { step: 'Offer', date: 'Pending', done: false },
        ],
    },
    {
        id: 8,
        company: 'Stripe',
        role: 'Full Stack Engineer',
        date: '2024-09-28',
        status: 'Screening',
        logo: 'https://logo.clearbit.com/stripe.com',
        location: 'San Francisco, CA',
        salary: '₹145k – ₹175k',
        timeline: [
            { step: 'Applied', date: 'Sep 28', done: true },
            { step: 'Screening', date: 'Oct 03', done: true, current: true },
            { step: 'Interview', date: 'Pending', done: false },
            { step: 'Offer', date: 'Pending', done: false },
        ],
    },
];

// ─── Helpers ──────────────────────────────────────────────────
const STATUS_STYLES = {
    Applied: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200', dot: 'bg-blue-500' },
    Screening: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200', dot: 'bg-purple-500' },
    Interview: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200', dot: 'bg-orange-500' },
    Rejected: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200', dot: 'bg-red-500' },
    Offer: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200', dot: 'bg-green-500' },
};

const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const daysAgo = (iso) => {
    const diff = Date.now() - new Date(iso).getTime();
    return Math.floor(diff / 86400000);
};

// ─── Sub-components ───────────────────────────────────────────

/* Summary Card */
const SummaryCard = ({ title, value, icon: Icon, gradient, iconBg }) => (
    <motion.div
        whileHover={{ y: -4, boxShadow: '0 12px 24px -8px rgba(0,0,0,0.10)' }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden"
    >
        {/* Subtle gradient accent */}
        <div className={`absolute -top-8 -right-8 w-28 h-28 rounded-full opacity-20 ${gradient}`} />

        <div className="relative flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-400 dark:text-gray-500 mb-1">{title}</p>
                <h3 className="text-3xl font-extrabold text-gray-800 dark:text-white">{value}</h3>
            </div>
            <div className={`p-3 rounded-xl ${iconBg}`}>
                <Icon size={22} strokeWidth={2.2} />
            </div>
        </div>
    </motion.div>
);


/* Status Badge */
const StatusBadge = ({ status }) => {
    const s = STATUS_STYLES[status] || STATUS_STYLES.Applied;
    return (
        <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border transition-colors ${s.bg} ${s.text} ${s.border} dark:bg-opacity-10 dark:border-opacity-20`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
            {status}
        </span>
    );
};

/* Custom Select Dropdown */
const SelectDropdown = ({ label, value, onChange, options, icon: Icon }) => (
    <div className="relative">
        <div className="flex items-center gap-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors cursor-pointer shadow-sm">
            {Icon && <Icon size={15} className="text-gray-400" />}
            <select
                value={value}
                onChange={onChange}
                className="bg-transparent border-none outline-none cursor-pointer appearance-none pr-5 text-sm font-bold text-gray-600 dark:text-gray-300"
            >
                {options.map(opt => (
                    <option key={opt.value} value={opt.value} className="bg-white dark:bg-gray-900">{opt.label}</option>
                ))}
            </select>
            <ChevronDown size={14} className="text-gray-400 absolute right-3 pointer-events-none" />
        </div>
    </div>
);


/* Progress Stepper */
const ProgressStepper = ({ timeline }) => {
    const steps = ['Applied', 'Screening', 'Interview', 'Offer'];
    const isRejected = timeline.some(t => t.failed);

    return (
        <div className="flex items-center gap-0 w-full max-w-xl mx-auto py-2">
            {steps.map((step, i) => {
                const entry = timeline.find(t => t.step === step);
                const done = entry?.done || false;
                const current = entry?.current || false;
                const failed = isRejected && !done && i >= timeline.findIndex(t => t.failed);
                const rejectedStep = entry?.failed;

                return (
                    <div key={step} className="flex items-center flex-1 last:flex-0">
                        {/* Node */}
                        <div className="flex flex-col items-center relative">
                            <div
                                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all
                                    ${rejectedStep ? 'bg-red-100 border-red-400 text-red-600'
                                        : done ? 'bg-indigo-500 border-indigo-500 text-white'
                                            : current ? 'bg-indigo-100 border-indigo-400 text-indigo-600'
                                                : 'bg-gray-100 border-gray-200 text-gray-400'}`}
                            >
                                {rejectedStep ? <XCircle size={16} /> : done ? <CheckCircle size={16} /> : (i + 1)}
                            </div>
                            <span className={`text-[11px] font-semibold mt-2 whitespace-nowrap ${rejectedStep ? 'text-red-500' : done ? 'text-indigo-600' : 'text-gray-400'}`}>
                                {rejectedStep ? 'Rejected' : step}
                            </span>
                            <span className="text-[10px] text-gray-400 mt-0.5">
                                {entry?.date || '—'}
                            </span>
                        </div>
                        {/* Connector line */}
                        {i < steps.length - 1 && (
                            <div className={`flex-1 h-0.5 mx-1 rounded-full transition-all ${done && !rejectedStep ? 'bg-indigo-400' : 'bg-gray-200'}`} />
                        )}
                    </div>
                );
            })}
        </div>
    );
};

/* Withdraw Confirmation */
const WithdrawButton = ({ onConfirm }) => {
    const [confirming, setConfirming] = useState(false);

    if (confirming) {
        return (
            <div className="flex items-center gap-2">
                <span className="text-xs text-red-500 font-medium flex items-center gap-1">
                    <AlertTriangle size={13} /> Withdraw?
                </span>
                <button
                    onClick={() => { onConfirm(); setConfirming(false); }}
                    className="text-xs font-semibold px-2.5 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                    Yes
                </button>
                <button
                    onClick={() => setConfirming(false)}
                    className="text-xs font-semibold px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                >
                    No
                </button>
            </div>
        );
    }

    return (
        <button
            onClick={() => setConfirming(true)}
            className="text-xs font-medium text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-red-50"
        >
            <X size={13} /> Withdraw
        </button>
    );
};

// ─── Main Component ───────────────────────────────────────────
const Applications = () => {
    const { theme } = useTheme();
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [companyFilter, setCompanyFilter] = useState('All');
    const [dateFilter, setDateFilter] = useState('All');
    const [expandedId, setExpandedId] = useState(null);

    const fetchApplications = async (isPoll = false) => {
        if (!isPoll) setLoading(true);
        try {
            const res = await api.get('/student/applications/');
            const formattedApps = res.data.map(a => {
                // Ensure salary doesn't have dollar signs and uses Rupee
                let salary = a.job_details?.salary || 'Not Disclosed';
                if (typeof salary === 'string') {
                    salary = salary.replace(/\$/g, '₹');
                }

                return {
                    id: a.id,
                    company: a.job_details?.company_name || 'Placement Company',
                    role: a.job_details?.title || 'Job Role',
                    date: a.applied_at,
                    status: a.status,
                    logo: null,
                    location: a.job_details?.location || 'Remote',
                    salary: salary,
                    offer_letter: a.offer_letter,
                    timeline: [
                        { step: 'Applied', date: new Date(a.applied_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), done: true, current: a.status === 'Applied' },
                        { step: 'Screening', date: 'Pending', done: ['Screening', 'Interview', 'Offer', 'Rejected'].includes(a.status), current: a.status === 'Screening' },
                        { step: 'Interview', date: 'Pending', done: ['Interview', 'Offer', 'Rejected'].includes(a.status), current: a.status === 'Interview' },
                        { step: 'Offer', date: 'Pending', done: a.status === 'Offer', current: a.status === 'Offer', failed: a.status === 'Rejected' },
                    ]
                };
            });
            setApps(formattedApps);
        } catch (error) {
            console.error("Failed to fetch applications:", error);
        } finally {
            if (!isPoll) setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
        const interval = setInterval(() => fetchApplications(true), 10000);
        return () => clearInterval(interval);
    }, []);


    // Unique companies for filter
    const companies = useMemo(() => {
        const set = new Set(apps.map(a => a.company));
        return ['All', ...Array.from(set).sort()];
    }, [apps]);

    // Filtered list
    const filtered = useMemo(() => {
        return apps.filter(a => {
            // Search
            const q = searchQuery.toLowerCase();
            if (q && !a.role.toLowerCase().includes(q) && !a.company.toLowerCase().includes(q)) return false;

            // Status
            if (statusFilter !== 'All' && a.status !== statusFilter) return false;

            // Company
            if (companyFilter !== 'All' && a.company !== companyFilter) return false;

            // Date
            if (dateFilter !== 'All') {
                const d = daysAgo(a.date);
                if (dateFilter === '7' && d > 7) return false;
                if (dateFilter === '30' && d > 30) return false;
                if (dateFilter === '90' && d > 90) return false;
            }

            return true;
        });
    }, [apps, searchQuery, statusFilter, companyFilter, dateFilter]);

    // Stats
    const stats = useMemo(() => ({
        total: apps.length,
        interviews: apps.filter(a => a.status === 'Interview').length,
        offers: apps.filter(a => a.status === 'Offer').length,
        rejected: apps.filter(a => a.status === 'Rejected').length,
    }), [apps]);

    const handleWithdraw = (id) => {
        setApps(prev => prev.filter(a => a.id !== id));
        if (expandedId === id) setExpandedId(null);
    };

    return (
        <div className="min-h-screen bg-gray-50/30 dark:bg-gray-950 p-6 md:p-8 font-sans transition-colors duration-300">

            {/* ── Header ── */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">My Applications</h1>
                <p className="text-gray-500 dark:text-gray-400 font-medium">Track and manage all your job applications in one place</p>
            </div>

            {/* ── Summary Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <SummaryCard
                    title="Total Applications"
                    value={stats.total}
                    icon={Briefcase}
                    gradient="bg-gradient-to-br from-indigo-400 to-blue-400"
                    iconBg="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                />
                <SummaryCard
                    title="Interviews Scheduled"
                    value={stats.interviews}
                    icon={Calendar}
                    gradient="bg-gradient-to-br from-orange-400 to-amber-400"
                    iconBg="bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
                />
                <SummaryCard
                    title="Offers Received"
                    value={stats.offers}
                    icon={Award}
                    gradient="bg-gradient-to-br from-emerald-400 to-green-400"
                    iconBg="bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                />
                <SummaryCard
                    title="Rejected"
                    value={stats.rejected}
                    icon={XCircle}
                    gradient="bg-gradient-to-br from-red-400 to-rose-400"
                    iconBg="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                />
            </div>


            {/* ── Search & Filters Toolbar ── */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-4 mb-6">
                <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">

                    {/* Search */}
                    <div className="relative flex-1 w-full lg:max-w-sm">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by job title or company..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-200 placeholder-gray-400 outline-none focus:border-indigo-300 dark:focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/30 transition-all"
                        />
                    </div>

                    {/* Filters */}
                    <div className="flex flex-wrap items-center gap-3">
                        <SelectDropdown
                            label="Status"
                            icon={Filter}
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                            options={[
                                { value: 'All', label: 'All Status' },
                                { value: 'Applied', label: 'Applied' },
                                { value: 'Screening', label: 'Screening' },
                                { value: 'Interview', label: 'Interview' },
                                { value: 'Offer', label: 'Offer' },
                                { value: 'Rejected', label: 'Rejected' },
                            ]}
                        />
                        <SelectDropdown
                            label="Company"
                            icon={Briefcase}
                            value={companyFilter}
                            onChange={e => setCompanyFilter(e.target.value)}
                            options={companies.map(c => ({ value: c, label: c === 'All' ? 'All Companies' : c }))}
                        />
                        <SelectDropdown
                            label="Date"
                            icon={Calendar}
                            value={dateFilter}
                            onChange={e => setDateFilter(e.target.value)}
                            options={[
                                { value: 'All', label: 'All Time' },
                                { value: '7', label: 'Last 7 days' },
                                { value: '30', label: 'Last 30 days' },
                                { value: '90', label: 'Last 90 days' },
                            ]}
                        />
                    </div>
                </div>
            </div>

            {/* ── Applications Table ── */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">

                {/* Table Header */}
                <div className="hidden md:grid grid-cols-[56px_1.8fr_1fr_1fr_0.9fr_0.9fr_0.8fr_1.1fr] gap-4 px-6 py-3.5 bg-gray-50/80 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                    <span></span>
                    <span>Job Title</span>
                    <span>Company</span>
                    <span>Location</span>
                    <span>Salary</span>
                    <span>Applied Date</span>
                    <span>Status</span>
                    <span className="text-right">Actions</span>
                </div>

                {/* Table Rows */}
                {loading ? (
                    <div className="py-16 text-center text-gray-400 dark:text-gray-500 font-medium italic">
                        Loading applications...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="py-16 text-center text-gray-400 dark:text-gray-500 font-medium">
                        <Search size={40} className="mx-auto mb-3 text-gray-300 dark:text-gray-700" />
                        <p>No applications match your filters.</p>
                    </div>
                ) : (
                    filtered.map((app) => (
                    <div key={app.id}>
                        {/* Row */}
                        <motion.div
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className="grid grid-cols-1 md:grid-cols-[56px_1.8fr_1fr_1fr_0.9fr_0.9fr_0.8fr_1.1fr] gap-4 px-6 py-4 border-b border-gray-50 dark:border-gray-800 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-colors items-center group"
                        >
                            {/* Logo */}
                            <div className="w-10 h-10 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 flex items-center justify-center overflow-hidden p-1.5 shadow-sm relative">
                                {app.logo ? (
                                    <img
                                        src={app.logo}
                                        alt={app.company}
                                        className="w-full h-full object-contain rounded-md"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                            if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                                        }}
                                    />
                                ) : null}
                                <span className={`w-full h-full bg-indigo-50 dark:bg-indigo-900/40 items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold text-xs ${app.logo ? 'hidden' : 'flex'}`}>
                                    {app.company.charAt(0).toUpperCase()}
                                </span>
                            </div>

                            {/* Job Title */}
                            <div>
                                <h4 className="font-bold text-gray-800 dark:text-gray-100 text-sm">{app.role}</h4>
                                <span className="text-xs text-gray-400 md:hidden">{app.company}</span>
                            </div>

                            {/* Company */}
                            <span className="hidden md:block text-sm font-bold text-gray-600 dark:text-gray-400">{app.company}</span>

                            {/* Location */}
                            <span className="hidden md:flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 font-medium">
                                <MapPin size={13} className="text-gray-400 dark:text-gray-500" />{app.location}
                            </span>

                            {/* Salary */}
                            <span className="hidden md:flex items-center gap-1 text-sm font-bold text-gray-600 dark:text-gray-300">
                                <IndianRupee size={13} className="text-gray-400 dark:text-gray-500" />{app.salary}
                            </span>

                            {/* Applied Date */}
                            <span className="hidden md:block text-sm text-gray-500 dark:text-gray-400 font-medium">{formatDate(app.date)}</span>

                            {/* Status */}
                            <div>
                                <StatusBadge status={app.status} />
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-2">
                                <button
                                    onClick={() => setExpandedId(expandedId === app.id ? null : app.id)}
                                    className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                                >
                                    <Eye size={13} />
                                    {expandedId === app.id ? 'Hide' : 'Details'}
                                    {expandedId === app.id ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                </button>
                                {app.status === 'Offer' && (
                                    app.offer_letter ? (
                                        <a 
                                            href={app.offer_letter}
                                            download={`Offer_Letter_${app.company.replace(/\s+/g, '_')}.pdf`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-1.5 text-xs font-black px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all shadow-md shadow-green-500/20"
                                        >
                                            <Briefcase size={13} /> Offer Letter
                                        </a>
                                    ) : (
                                        <button
                                            onClick={() => alert('Offer letter not yet uploaded by admin.')}
                                            className="flex items-center gap-1.5 text-xs font-black px-3 py-1.5 bg-gray-400 text-white rounded-lg cursor-not-allowed"
                                        >
                                            <Briefcase size={13} /> Offer Pending
                                        </button>
                                    )
                                )}
                                <WithdrawButton onConfirm={() => handleWithdraw(app.id)} />
                            </div>
                        </motion.div>


                        {/* Expanded Detail Panel */}
                        <AnimatePresence>
                            {expandedId === app.id && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                                    className="overflow-hidden border-b border-gray-100"
                                >
                                    <div className="px-6 py-8 bg-gradient-to-r from-indigo-50/40 via-white to-purple-50/40 dark:from-indigo-950/20 dark:via-gray-900 dark:to-purple-950/20">
                                        <h5 className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                                            <ArrowRight size={13} className="text-indigo-500" /> Application Journey
                                        </h5>
                                        <ProgressStepper timeline={app.timeline} />

                                        {/* Extra info */}
                                        <div className="flex flex-wrap gap-8 mt-10 pt-8 border-t border-gray-100 dark:border-gray-800">
                                            <div className="space-y-1">
                                                <span className="text-[10px] uppercase font-black text-gray-400 dark:text-gray-600 tracking-widest">Role</span>
                                                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">{app.role}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="text-[10px] uppercase font-black text-gray-400 dark:text-gray-600 tracking-widest">Company</span>
                                                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">{app.company}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="text-[10px] uppercase font-black text-gray-400 dark:text-gray-600 tracking-widest">Location</span>
                                                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">{app.location}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="text-[10px] uppercase font-black text-gray-400 dark:text-gray-600 tracking-widest">Compensation</span>
                                                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">{app.salary}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="text-[10px] uppercase font-black text-gray-400 dark:text-gray-600 tracking-widest">Applied On</span>
                                                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">{formatDate(app.date)}</p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )))}
            </div>

            {/* Results count footer */}
            <div className="mt-6 text-center">
                <span className="text-xs text-gray-400 dark:text-gray-600 font-bold tracking-wide">
                    SHOWING {filtered.length} OF {apps.length} APPLICATIONS
                </span>
            </div>

        </div>
    );
};

export default Applications;
