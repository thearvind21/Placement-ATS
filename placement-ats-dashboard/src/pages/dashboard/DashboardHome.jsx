import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
    Briefcase, Calendar, CheckCircle, FileText,
    MoreVertical, TrendingUp, Users, Video,
    ArrowUpRight, Clock, MapPin, DollarSign,
    Zap, Award, AlertCircle, Plus, Upload, Target
} from 'lucide-react';
import {
    ResponsiveContainer, PieChart, Pie, Cell,
    BarChart, Bar, XAxis, YAxis, Tooltip
} from 'recharts';
import { motion } from 'framer-motion';
import JobApplicationModal from '../../components/jobs/JobApplicationModal';

const DashboardHome = () => {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [stats, setStats] = useState({
        total_applications: 0,
        shortlisted: 0,
        interviews: 0,
        success_rate: 0,
        recent_applications: []
    });
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [recommendedJobs, setRecommendedJobs] = useState([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Fetch profile
                const profileRes = await api.get('/student/profile/');
                setProfile(profileRes.data);

                // Fetch dashboard stats
                const statsRes = await api.get('/student/dashboard/');
                setStats(statsRes.data);

                // Fetch recommended jobs
                const jobsRes = await api.get('/jobs/');
                // Take top 3 for recommended view
                setRecommendedJobs(jobsRes.data.slice(0, 3));
            } catch (err) {
                console.error("Dashboard fetch error:", err);
            } finally {
                setLoadingProfile(false);
            }
        };

        fetchDashboardData();
    }, []);

    // Derived UI array based on state
    const displayStats = [
        { title: 'Total Applied', value: stats.total_applications, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50', change: '' },
        { title: 'Shortlisted', value: stats.shortlisted, icon: CheckCircle, color: 'text-purple-600', bg: 'bg-purple-50', change: '' },
        { title: 'Interviews', value: stats.interviews, icon: Video, color: 'text-orange-600', bg: 'bg-orange-50', change: '' },
        { title: 'Success Rate', value: `${stats.success_rate}%`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50', change: '' },
    ];

    const upcomingInterviews = [];

    const [showApplication, setShowApplication] = useState(false);
    const [applicationJob, setApplicationJob] = useState(null);

    const handleApply = (job) => {
        setApplicationJob(job);
        setShowApplication(true);
    };

    const skills = [
        { name: 'React', progress: 85, color: 'bg-blue-500' },
        { name: 'DSA', progress: 60, color: 'bg-purple-500' },
        { name: 'System Design', progress: 40, color: 'bg-orange-500' },
    ];

    return (
        <>
            <div className="p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto animate-fade-in text-gray-800">

                {/* 1. Welcome Banner */}
                <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold mb-2">Good Morning, {loadingProfile ? '...' : (profile?.first_name || profile?.username || 'Student')}! 👋</h1>
                            <p className="text-indigo-100 text-lg opacity-90">"Your dream job is just one application away."</p>
                        </div>
                        <div className="flex gap-3">
                            <button className="flex items-center gap-2 bg-white/20 backdrop-blur-md hover:bg-white/30 px-5 py-3 rounded-xl transition-all font-medium border border-white/10">
                                <Upload size={18} /> Upload Resume
                            </button>
                            <button
                                onClick={() => handleApply(recommendedJobs[0])}
                                className="flex items-center gap-2 bg-white text-indigo-700 hover:bg-indigo-50 px-5 py-3 rounded-xl transition-all font-bold shadow-lg"
                            >
                                <Zap size={18} className="fill-indigo-700" /> Apply Now
                            </button>
                        </div>
                    </div>
                </div>

                {/* 2. Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {displayStats.map((stat, index) => (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            key={index}
                            className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-100/50"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                                    <stat.icon size={24} />
                                </div>
                                <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.change.includes('+') ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-500'}`}>
                                    {stat.change}
                                </span>
                            </div>
                            <h3 className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</h3>
                            <p className="text-sm text-gray-500 font-medium">{stat.title}</p>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* 3. Left Column (Main Content) */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Application Tracker */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100/50">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold text-gray-800">Recent Applications</h2>
                                <button className="text-indigo-600 font-semibold text-sm hover:underline">View All</button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-gray-400 text-xs uppercase tracking-wider border-b border-gray-50">
                                            <th className="pb-3 pl-4">Company</th>
                                            <th className="pb-3">Role</th>
                                            <th className="pb-3">Date</th>
                                            <th className="pb-3">Status</th>
                                            <th className="pb-3">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                        {stats.recent_applications.length > 0 ? stats.recent_applications.map((app, i) => (
                                            <tr key={i} className="group hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 text-gray-600">
                                                <td className="py-4 pl-4 font-semibold text-gray-800">{app.company}</td>
                                                <td className="py-4">{app.role}</td>
                                                <td className="py-4">{app.date}</td>
                                                <td className="py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold 
                                                    ${app.status === 'Interview' ? 'bg-orange-50 text-orange-600' :
                                                            app.status === 'Shortlisted' ? 'bg-purple-50 text-purple-600' :
                                                                app.status === 'Applied' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'}`}>
                                                        {app.status}
                                                    </span>
                                                </td>
                                                <td className="py-4">
                                                    <button className="text-gray-400 hover:text-indigo-600 transition-colors">
                                                        <ArrowUpRight size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="5" className="py-6 text-center text-gray-400">No recent applications found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Job Recommendations */}
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold text-gray-800">Recommended for You</h2>
                                <div className="flex gap-2">
                                    <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors"><ArrowUpRight size={20} /></button>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {recommendedJobs.map((job, i) => (
                                    <div key={i} className="bg-white p-5 rounded-2xl shadow-sm hover:shadow-md transition-all border border-gray-100/50 group cursor-pointer">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="w-10 h-10 rounded-lg bg-indigo-50 p-1.5 flex items-center justify-center text-indigo-600 font-bold">
                                                {job.title.charAt(0)}
                                            </div>
                                            <button className="text-gray-300 group-hover:text-indigo-500 transition-colors"><Award size={18} /></button>
                                        </div>
                                        <h3 className="font-bold text-gray-800 mb-1">{job.title}</h3>
                                        <p className="text-xs text-gray-500 font-medium mb-3">Company</p>
                                        <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                                            <span className="flex items-center gap-1"><MapPin size={12} /> {job.location || 'Remote'}</span>
                                            <span className="flex items-center gap-1"><DollarSign size={12} /> {job.salary || 'Negotiable'}</span>
                                        </div>
                                        <button
                                            onClick={() => handleApply(job)}
                                            className="w-full py-2 bg-indigo-50 text-indigo-600 font-bold rounded-lg text-sm hover:bg-indigo-600 hover:text-white transition-colors"
                                        >
                                            View Details
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* 4. Right Column (Widgets) */}
                    <div className="space-y-8">

                        {/* ATS Score Widget */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100/50 relative overflow-hidden">
                            <div className="flex justify-between items-start mb-2">
                                <h2 className="text-lg font-bold text-gray-800">Resume Health</h2>
                                <span className="bg-emerald-50 text-emerald-600 text-xs font-bold px-2 py-1 rounded-full">Good</span>
                            </div>

                            <div className="flex items-center justify-center my-6 relative">
                                {/* Circular Progress Placeholder */}
                                <div className="w-32 h-32 rounded-full border-8 border-gray-100 flex items-center justify-center relative">
                                    <svg className="absolute w-full h-full transform -rotate-90">
                                        <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-indigo-600" strokeDasharray="365" strokeDashoffset="90" />
                                    </svg>
                                    <div className="text-center">
                                        <span className="text-3xl font-bold text-gray-800">75</span>
                                        <span className="block text-xs text-gray-400">/ 100</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 mb-6">
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <AlertCircle size={16} className="text-amber-500" />
                                    <span>3 Keywords missing</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <CheckCircle size={16} className="text-green-500" />
                                    <span>Formatting looks good</span>
                                </div>
                            </div>
                            <button className="w-full py-2.5 bg-gray-900 text-white font-bold rounded-xl text-sm hover:bg-gray-800 transition-colors shadow-lg">
                                Improve Resume
                            </button>
                        </div>

                        {/* Upcoming Interviews */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100/50">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-bold text-gray-800">Upcoming Interviews</h2>
                                <button className="p-1 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-gray-600 transition-colors"><Calendar size={18} /></button>
                            </div>
                            <div className="space-y-4">
                                {upcomingInterviews.map((interview, i) => (
                                    <div key={i} className="flex gap-4 items-start p-3 rounded-xl bg-gray-50 border border-gray-100">
                                        <div className="text-center bg-white p-2 rounded-lg shadow-sm min-w-[50px]">
                                            <div className="text-xs font-bold text-indigo-600 uppercase">Oct</div>
                                            <div className="text-lg font-bold text-gray-800">{interview.date.split(',')[0].split(' ')[1]}</div>
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-bold text-gray-800 text-sm">{interview.company}</h4>
                                            <p className="text-xs text-gray-500 mb-2">{interview.role} • {interview.type}</p>
                                            <button className="text-xs font-bold text-white bg-indigo-600 px-3 py-1 rounded-lg hover:bg-indigo-700 transition-colors w-full">Join Meeting</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Skill Progress */}
                        {/* <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100/50">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-bold text-gray-800">Skill Progress</h2>
                            <button className="text-indigo-600 hover:bg-indigo-50 p-1.5 rounded-lg transition-colors"><Plus size={18} /></button>
                        </div> */}
                        {/* <div className="space-y-5">
                            {skills.map((skill, i) => (
                                <div key={i}>
                                    <div className="flex justify-between text-xs font-bold text-gray-600 mb-1.5">
                                        <span>{skill.name}</span>
                                        <span>{skill.progress}%</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                        <div className={`h-full ${skill.color} rounded-full`} style={{ width: `${skill.progress}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div> */}
                        {/* </div> */}

                    </div>
                </div>
            </div>

            {/* Job Application Modal */}
            <JobApplicationModal
                job={applicationJob}
                isOpen={showApplication}
                onClose={() => setShowApplication(false)}
            />
        </>
    );
};

export default DashboardHome;
