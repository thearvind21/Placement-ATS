import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import {
    Users, Briefcase, CheckCircle, IndianRupee,
    Plus, Building2, FileBarChart, UserCheck, Calendar,
    FileText, XCircle, ArrowUpRight, Clock, Zap, Loader2
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { motion } from 'framer-motion';
import api from '../../services/api';

// ─── Activity type → icon/colour mapping ──────────────────────
const activityStyle = {
    applied:     { iconComp: FileText,     color: 'bg-blue-50 text-blue-500'   },
    shortlisted: { iconComp: Clock,        color: 'bg-purple-50 text-purple-500' },
    interview:   { iconComp: Calendar,     color: 'bg-orange-50 text-orange-500' },
    accepted:    { iconComp: CheckCircle,  color: 'bg-green-50 text-green-500'  },
    rejected:    { iconComp: XCircle,      color: 'bg-red-50 text-red-500'     },
};

// ─── Sub-components ───────────────────────────────────────────
const SummaryCard = ({ icon: Icon, title, value, change, positive, gradient, iconBg }) => (
    <motion.div
        whileHover={{ y: -4, boxShadow: '0 12px 24px -8px rgba(0,0,0,0.10)' }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 relative overflow-hidden transition-colors"
    >
        <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-15 ${gradient}`} />
        <div className="relative flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-400 dark:text-gray-500 mb-1">{title}</p>
                <h3 className="text-3xl font-extrabold text-gray-800 dark:text-white">{value}</h3>
                <div className="flex items-center gap-1 mt-2">
                    <ArrowUpRight size={13} className={positive ? 'text-green-500' : 'text-red-500'} />
                    <span className={`text-xs font-semibold ${positive ? 'text-green-500' : 'text-red-500'}`}>{change}</span>
                </div>
            </div>
            <div className={`p-3 rounded-xl ${iconBg} dark:bg-opacity-20`}>
                <Icon size={22} strokeWidth={2.2} />
            </div>
        </div>
    </motion.div>
);

const AppStatCard = ({ icon: Icon, title, value, color, bg }) => (
    <div className={`rounded-xl border p-4 ${bg} dark:bg-gray-900 dark:border-gray-800 flex items-center gap-3 transition-colors`}>
        <div className={`p-2 rounded-lg ${color} dark:bg-opacity-20`}><Icon size={18} /></div>
        <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-lg font-bold text-gray-800 dark:text-white">{value}</p>
        </div>
    </div>
);

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg px-4 py-3 text-sm transition-colors">
                <p className="font-bold text-gray-700 dark:text-gray-200 mb-1">{label}</p>
                {payload.map((p, i) => (
                    <p key={i} className="text-gray-500 dark:text-gray-400">
                        <span className="font-semibold" style={{ color: p.color }}>{p.name}:</span> {p.value}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

// ─── Main Component ───────────────────────────────────────────
const AdminDashboard = () => {
    const [stats, setStats] = useState({
        total_students: 0, total_jobs: 0, total_applications: 0,
        placed_students: 0, placement_rate: 0,
    });
    const [analytics, setAnalytics] = useState({
        applications_this_week: 0, jobs_posted_this_week: 0,
        placed_students: 0, placement_rate: 0,
    });
    const [charts, setCharts] = useState({
        recruiter_data: [],
        recent_activities: [],
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const [dashboardRes, analyticsRes, chartsRes] = await Promise.all([
                    api.get('/admin/dashboard/'),
                    api.get('/admin/analytics/'),
                    api.get('/admin/charts/'),
                ]);
                setStats(dashboardRes.data);
                setAnalytics(analyticsRes.data);
                setCharts(chartsRes.data);
            } catch (error) {
                console.error("Failed to fetch admin dashboard stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAdminData();
    }, []);

    const recruiterData = charts.recruiter_data || [];
    const totalHires = recruiterData.reduce((s, r) => s + r.value, 0);
    const recentActivities = charts.recent_activities || [];

    return (
        <div className="p-6 md:p-8 font-sans space-y-8 animate-fade-in transition-colors duration-300">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Admin Dashboard</h1>
                <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">Placement Portal overview and analytics</p>
            </div>

            {/* ── Summary Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <SummaryCard
                    icon={Users} title="Total Students"
                    value={loading ? '—' : stats.total_students.toLocaleString()}
                    change="Registered" positive
                    gradient="bg-gradient-to-br from-blue-400 to-indigo-500"
                    iconBg="bg-blue-50 text-blue-600"
                />
                <SummaryCard
                    icon={Briefcase} title="Total Jobs"
                    value={loading ? '—' : stats.total_jobs.toLocaleString()}
                    change="Currently Active" positive
                    gradient="bg-gradient-to-br from-purple-400 to-violet-500"
                    iconBg="bg-purple-50 text-purple-600"
                />
                <SummaryCard
                    icon={UserCheck} title="Placed Students"
                    value={loading ? '—' : stats.placed_students.toLocaleString()}
                    change={loading ? '—' : `${analytics.placement_rate}% placement rate`} positive
                    gradient="bg-gradient-to-br from-emerald-400 to-green-500"
                    iconBg="bg-green-50 text-green-600"
                />
                <SummaryCard
                    icon={IndianRupee} title="Total Applications"
                    value={loading ? '—' : stats.total_applications.toLocaleString()}
                    change="All time" positive
                    gradient="bg-gradient-to-br from-orange-400 to-amber-500"
                    iconBg="bg-orange-50 text-orange-600"
                />
            </div>

            {/* ── Charts ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Application Status bar chart */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 transition-colors">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="font-bold text-gray-800 dark:text-white">Application Status</h2>
                        <span className="text-xs font-semibold text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-800 px-2.5 py-1 rounded-lg">All Time</span>
                    </div>
                    {loading ? (
                        <div className="h-72 flex items-center justify-center">
                            <Loader2 size={28} className="animate-spin text-indigo-300" />
                        </div>
                    ) : analytics.status_breakdown?.length > 0 ? (
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics.status_breakdown?.map((s, i) => ({
                                    name: s.status, count: s.count,
                                    fill: ['#4f46e5','#10b981','#f59e0b','#ef4444','#8b5cf6'][i % 5]
                                }))} barGap={4}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79,70,229,0.04)' }} />
                                    <Bar dataKey="count" name="Applications" radius={[6, 6, 0, 0]} barSize={36}
                                        fill="#4f46e5"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-72 flex items-center justify-center text-gray-400 text-sm">
                            No applications yet
                        </div>
                    )}
                </div>

                {/* Top Recruiters — Donut Chart */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 transition-colors">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="font-bold text-gray-800 dark:text-white">Top Recruiters</h2>
                        <span className="text-xs font-semibold text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-800 px-2.5 py-1 rounded-lg">By Hires</span>
                    </div>
                    {loading ? (
                        <div className="h-72 flex items-center justify-center">
                            <Loader2 size={28} className="animate-spin text-indigo-300" />
                        </div>
                    ) : recruiterData.length > 0 ? (
                        <>
                            <div className="h-56 relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={recruiterData} cx="50%" cy="50%"
                                            innerRadius={60} outerRadius={95}
                                            paddingAngle={4} dataKey="value" stroke="none"
                                        >
                                            {recruiterData.map((entry, i) => (
                                                <Cell key={i} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(255, 255, 255, 0.95)', border: 'none',
                                                borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px',
                                            }}
                                            itemStyle={{ fontWeight: 'bold' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                                    <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Total Hires</span>
                                    <div className="text-2xl font-extrabold text-gray-800 dark:text-white">{totalHires}</div>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                                {recruiterData.map((r, i) => (
                                    <span key={i} className="flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                                        {r.name}
                                    </span>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="h-72 flex flex-col items-center justify-center text-gray-400 dark:text-gray-600 text-sm gap-2">
                            <Building2 size={36} className="opacity-30" />
                            No placements yet — accept applications to see recruiter data
                        </div>
                    )}
                </div>
            </div>

            {/* ── Application Statistics ── */}
            <div>
                <h2 className="font-bold text-gray-800 dark:text-white mb-4">Application Statistics</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <AppStatCard icon={FileText} title="Total Applications" value={loading ? '—' : stats.total_applications.toLocaleString()} color="bg-blue-100 text-blue-600" bg="bg-white border-gray-100" />
                    <AppStatCard icon={Calendar} title="New This Week"     value={loading ? '—' : analytics.applications_this_week.toLocaleString()} color="bg-purple-100 text-purple-600" bg="bg-white border-gray-100" />
                    <AppStatCard icon={CheckCircle} title="Placed Students" value={loading ? '—' : stats.placed_students.toLocaleString()} color="bg-green-100 text-green-600"  bg="bg-white border-gray-100" />
                    <AppStatCard icon={XCircle} title="Jobs This Week"    value={loading ? '—' : analytics.jobs_posted_this_week.toLocaleString()} color="bg-red-100 text-red-600"    bg="bg-white border-gray-100" />
                </div>
            </div>

            {/* ── Recent Activities + Quick Actions ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Activities */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden transition-colors">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
                        <div className="flex items-center gap-2">
                            <Clock size={17} className="text-indigo-500" />
                            <h3 className="font-bold text-gray-800 dark:text-white">Recent Activities</h3>
                        </div>
                        <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">Last 10 actions</span>
                    </div>
                    <div className="divide-y divide-gray-50 dark:divide-gray-800">
                        {loading ? (
                            <div className="py-10 flex justify-center">
                                <Loader2 size={24} className="animate-spin text-indigo-300" />
                            </div>
                        ) : recentActivities.length === 0 ? (
                            <div className="py-10 text-center text-gray-400 dark:text-gray-600 text-sm">
                                No activity yet — students need to apply for jobs
                            </div>
                        ) : recentActivities.map((a, i) => {
                            const style = activityStyle[a.type] || activityStyle.applied;
                            const Icon = style.iconComp;
                            return (
                                <div key={i} className="flex items-center gap-4 px-6 py-3.5 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                                    <div className={`w-9 h-9 rounded-xl ${style.color} dark:bg-opacity-20 flex items-center justify-center flex-shrink-0`}>
                                        <Icon size={16} />
                                    </div>
                                    <p className="flex-1 text-sm text-gray-600 dark:text-gray-300">{a.text}</p>
                                    <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500 whitespace-nowrap">{a.time}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden transition-colors">
                    <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100 dark:border-gray-800">
                        <Zap size={17} className="text-indigo-500" />
                        <h3 className="font-bold text-gray-800 dark:text-white">Quick Actions</h3>
                    </div>
                    <div className="p-5 space-y-3">
                        {[
                            { label: 'Add Job', icon: Plus, gradient: 'from-blue-600 to-indigo-600', path: '/admin/jobs' },
                            { label: 'Companies', icon: Building2, gradient: 'from-purple-600 to-violet-600', path: '/admin/companies' },
                            { label: 'View Reports', icon: FileBarChart, gradient: 'from-emerald-600 to-teal-600', path: '/admin/reports' },
                            { label: 'Manage Students', icon: Users, gradient: 'from-orange-600 to-amber-600', path: '/admin/students' },
                        ].map((action, i) => (
                            <Link
                                key={i} to={action.path}
                                className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-gradient-to-r ${action.gradient} text-white font-semibold text-sm shadow-sm hover:shadow-md transition-shadow group`}
                            >
                                <motion.div className="flex items-center gap-3 w-full" whileHover={{ x: 5 }}>
                                    <action.icon size={18} />
                                    {action.label}
                                    <ArrowUpRight size={14} className="ml-auto opacity-60" />
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
