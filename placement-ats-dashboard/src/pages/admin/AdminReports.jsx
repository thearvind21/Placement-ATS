import { useState, useEffect } from 'react';
import {
    FileBarChart, Download, TrendingUp, Users, Briefcase,
    CheckCircle, Clock, XCircle, Loader2, FileText, BarChart2
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../../services/api';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const AdminReports = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            api.get('/admin/dashboard/'),
            api.get('/admin/analytics/'),
        ]).then(([dashRes, analyticsRes]) => {
            setData({ dash: dashRes.data, analytics: analyticsRes.data });
        }).catch(console.error)
          .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <Loader2 size={32} className="animate-spin text-indigo-400" />
        </div>
    );

    const stats = data?.dash || {};
    const analytics = data?.analytics || {};

    const summaryCards = [
        { label: 'Total Students', value: stats.total_students ?? 0, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-100' },
        { label: 'Total Jobs Posted', value: stats.total_jobs ?? 0, icon: Briefcase, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100' },
        { label: 'Total Applications', value: stats.total_applications ?? 0, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
        { label: 'Placements', value: stats.placed_students ?? 0, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100' },
        { label: 'Placement Rate', value: `${analytics.placement_rate ?? 0}%`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
        { label: 'This Week Apps', value: analytics.applications_this_week ?? 0, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-100' },
    ];

    const statusBreakdown = (analytics.status_breakdown || []).map((s, i) => ({
        name: s.status,
        value: s.count,
        color: COLORS[i % COLORS.length],
    }));

    const barData = statusBreakdown;

    const handlePrint = () => window.print();

    return (
        <div className="p-6 md:p-8 space-y-6 animate-fade-in font-sans transition-colors duration-300">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <FileBarChart size={24} className="text-indigo-600 dark:text-indigo-400" />
                        Placement Reports
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Summary of all placement activity</p>
                </div>
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Download size={15} /> Export / Print
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {summaryCards.map((c) => {
                    const Icon = c.icon;
                    return (
                        <div key={c.label} className={`bg-white dark:bg-gray-900 rounded-2xl border ${c.border} dark:border-gray-800 shadow-sm p-4 transition-colors`}>
                            <div className={`w-8 h-8 rounded-xl ${c.bg} dark:bg-gray-800 ${c.color} dark:text-indigo-400 flex items-center justify-center mb-3`}>
                                <Icon size={16} />
                            </div>
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-500">{c.label}</p>
                            <p className={`text-2xl font-bold mt-0.5 ${c.color} dark:text-opacity-90`}>{c.value}</p>
                        </div>
                    );
                })}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Application Status Pie */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 transition-colors">
                    <h2 className="font-bold text-gray-800 dark:text-white mb-1 flex items-center gap-2">
                        <BarChart2 size={18} className="text-indigo-500" /> Application Status Distribution
                    </h2>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Breakdown of all student applications</p>
                    {statusBreakdown.length === 0 ? (
                        <div className="h-56 flex items-center justify-center text-gray-400 dark:text-gray-600 text-sm">No application data yet</div>
                    ) : (
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={statusBreakdown} cx="50%" cy="50%" outerRadius={85} paddingAngle={3} dataKey="value" stroke="none">
                                        {statusBreakdown.map((entry, i) => (
                                            <Cell key={i} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px', border: 'none', backgroundColor: 'rgba(255, 255, 255, 0.95)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    <Legend formatter={(v) => <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{v}</span>} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                {/* Applications Bar */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 transition-colors">
                    <h2 className="font-bold text-gray-800 dark:text-white mb-1 flex items-center gap-2">
                        <BarChart2 size={18} className="text-indigo-500" /> Applications by Status
                    </h2>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Count of applications per stage</p>
                    {barData.length === 0 ? (
                        <div className="h-56 flex items-center justify-center text-gray-400 dark:text-gray-600 text-sm">No data yet</div>
                    ) : (
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="opacity-10" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                    <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px', border: 'none', backgroundColor: 'rgba(255, 255, 255, 0.95)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    <Bar dataKey="value" name="Applications" radius={[6, 6, 0, 0]} barSize={36}>
                                        {barData.map((entry, i) => (
                                            <Cell key={i} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </div>

            {/* Placement Summary Table */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 transition-colors">
                <h2 className="font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                    <FileText size={18} className="text-indigo-500" /> Placement Summary
                </h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs uppercase text-gray-400 dark:text-gray-500 font-semibold tracking-wider">
                                <th className="pb-3 pr-6">Metric</th>
                                <th className="pb-3">Value</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                            {[
                                { metric: 'Total Registered Students', value: stats.total_students ?? 0 },
                                { metric: 'Total Job Listings', value: stats.total_jobs ?? 0 },
                                { metric: 'Total Applications Submitted', value: stats.total_applications ?? 0 },
                                { metric: 'Students Placed (Accepted)', value: stats.placed_students ?? 0 },
                                { metric: 'Students Shortlisted', value: stats.shortlisted ?? 0 },
                                { metric: 'Students in Interview Stage', value: stats.interviews ?? 0 },
                                { metric: 'Overall Placement Rate', value: `${analytics.placement_rate ?? 0}%` },
                                { metric: 'Applications This Week', value: analytics.applications_this_week ?? 0 },
                                { metric: 'Jobs Posted This Week', value: analytics.jobs_posted_this_week ?? 0 },
                            ].map((row, i) => (
                                <tr key={i} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="py-3 pr-6 font-medium text-gray-700 dark:text-gray-300">{row.metric}</td>
                                    <td className="py-3 font-bold text-indigo-600 dark:text-indigo-400">{row.value}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminReports;
