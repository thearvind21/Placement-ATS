import { useState, useEffect } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Loader2 } from 'lucide-react';
import api from '../../services/api';

const COLORS = ['#4f46e5', '#7c3aed', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'];

const AdminAnalytics = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/admin/analytics/')
            .then(r => { setData(r.data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <Loader2 size={32} className="animate-spin text-indigo-400" />
        </div>
    );

    // Transform status_breakdown into pie data
    const statusData = (data?.status_breakdown || []).map((s, i) => ({
        name: s.status,
        value: s.count,
        color: COLORS[i % COLORS.length],
    }));

    const summaryCards = [
        { label: 'Total Students', value: data?.total_students ?? 0, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { label: 'Total Applications', value: data?.total_applications ?? 0, color: 'text-purple-600', bg: 'bg-purple-50' },
        { label: 'Apps This Week', value: data?.applications_this_week ?? 0, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Jobs This Week', value: data?.jobs_posted_this_week ?? 0, color: 'text-orange-600', bg: 'bg-orange-50' },
        { label: 'Placed Students', value: data?.placed_students ?? 0, color: 'text-green-600', bg: 'bg-green-50' },
        { label: 'Placement Rate', value: `${data?.placement_rate ?? 0}%`, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    ];

    return (
        <div className="p-6 md:p-8 space-y-6 animate-fade-in font-sans transition-colors duration-300">
            <div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Placement Analytics</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Real-time insights from your placement data</p>
            </div>

            {/* Summary Row */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {summaryCards.map(c => (
                    <div key={c.label} className={`bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-4 transition-colors`}>
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-500 mb-1">{c.label}</p>
                        <p className={`text-2xl font-bold ${c.color} dark:text-opacity-90`}>{c.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Application Status Breakdown */}
                <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 transition-colors">
                    <h2 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">Application Status Breakdown</h2>
                    {statusData.length === 0 ? (
                        <div className="h-64 flex items-center justify-center text-gray-400 dark:text-gray-600 text-sm">No applications yet</div>
                    ) : (
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={statusData} cx="50%" cy="50%" outerRadius={90} paddingAngle={3} dataKey="value" stroke="none">
                                        {statusData.map((entry, i) => (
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

                {/* Applications Bar Chart */}
                <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 transition-colors">
                    <h2 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">Applications by Status</h2>
                    {statusData.length === 0 ? (
                        <div className="h-64 flex items-center justify-center text-gray-400 dark:text-gray-600 text-sm">No applications yet</div>
                    ) : (
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={statusData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="opacity-10" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                    <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px', border: 'none', backgroundColor: 'rgba(255, 255, 255, 0.95)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    <Bar dataKey="value" name="Count" radius={[6, 6, 0, 0]} barSize={32}>
                                        {statusData.map((entry, i) => (
                                            <Cell key={i} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Summary Panel */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 transition-colors">
                <h2 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">Placement Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-4 bg-indigo-50 dark:bg-indigo-900/10 rounded-2xl">
                        <p className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">{data?.total_students ?? 0}</p>
                        <p className="text-sm font-semibold text-gray-600 dark:text-gray-500 mt-1">Registered Students</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/10 rounded-2xl">
                        <p className="text-4xl font-extrabold text-green-600 dark:text-green-400">{data?.placed_students ?? 0}</p>
                        <p className="text-sm font-semibold text-gray-600 dark:text-gray-500 mt-1">Placed Students</p>
                    </div>
                    <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl">
                        <p className="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">{data?.placement_rate ?? 0}%</p>
                        <p className="text-sm font-semibold text-gray-600 dark:text-gray-500 mt-1">Placement Rate</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminAnalytics;
