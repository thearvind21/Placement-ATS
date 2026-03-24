import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    Search, MapPin, Briefcase, Filter, ChevronDown, ChevronUp,
    Star, Heart, Share2, Globe, Clock, IndianRupee, CheckCircle,
    Zap, TrendingUp, Sparkles, Building
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import JobApplicationModal from '../../components/jobs/JobApplicationModal';
import api from '../../services/api';

const mockJobs = [
    {
        id: 1,
        title: 'Senior Frontend Engineer',
        company: 'Google',
        logo: 'https://logo.clearbit.com/google.com',
        location: 'Mountain View, CA',
        type: 'Full-Time',
        salary: '₹140k - ₹180k',
        match: 98,
        posted: '2 days ago',
        description: 'We are looking for an experienced Frontend Engineer to join our Core Search team. You will be responsible for building high-performance, scalable web applications used by billions of users.',
        requirements: ['React', 'TypeScript', 'Node.js', 'System Design'],
        benefits: ['Health Insurance', 'Stock Options', 'Free Food', 'Gym'],
        skills: { match: 4, total: 5, missing: ['GraphQL'] }
    },
    {
        id: 2,
        title: 'Product Designer',
        company: 'Airbnb',
        logo: 'https://logo.clearbit.com/airbnb.com',
        location: 'San Francisco, CA',
        type: 'Remote',
        salary: '₹130k - ₹160k',
        match: 85,
        posted: '5 hours ago',
        description: 'Join our design system team to craft beautiful and inclusive experiences. You will collaborate closely with engineering and product to define the future of travel.',
        requirements: ['Figma', 'Prototyping', 'User Research', 'Design Systems'],
        benefits: ['Remote Work', 'Annual Retreats', 'Learning Budget'],
        skills: { match: 3, total: 4, missing: ['Motion Design'] }
    },
    {
        id: 3,
        title: 'Backend Developer',
        company: 'Netflix',
        logo: 'https://logo.clearbit.com/netflix.com',
        location: 'Los Gatos, CA',
        type: 'Full-Time',
        salary: '₹160k - ₹200k',
        match: 72,
        posted: '1 day ago',
        description: 'Help us build the next generation of streaming infrastructure. You will work on high-concurrency systems and optimize content delivery for millions of concurrent viewers.',
        requirements: ['Java', 'Spring Boot', 'Kafka', 'AWS'],
        benefits: ['Top of Market Pay', 'Unlimited PTO', 'Comprehensive Health'],
        skills: { match: 2, total: 4, missing: ['Kafka', 'AWS'] }
    },
    {
        id: 4,
        title: 'Data Scientist',
        company: 'Spotify',
        logo: 'https://logo.clearbit.com/spotify.com',
        location: 'New York, NY',
        type: 'Hybrid',
        salary: '₹135k - ₹170k',
        match: 92,
        posted: 'Just now',
        description: 'Leverage data to personalize the listening experience for millions. You will build machine learning models to improve recommendation algorithms.',
        requirements: ['Python', 'PyTorch', 'SQL', 'Deep Learning'],
        benefits: ['Music Subscription', 'Wellness Budget', 'Parental Leave'],
        skills: { match: 4, total: 4, missing: [] }
    },
    {
        id: 5,
        title: 'DevOps Engineer',
        company: 'Microsoft',
        logo: 'https://logo.clearbit.com/microsoft.com',
        location: 'Redmond, WA',
        type: 'Full-Time',
        salary: '₹125k - ₹155k',
        match: 65,
        posted: '3 days ago',
        description: 'Build and maintain our Azure cloud infrastructure. You will automate deployment pipelines and ensure 99.99% uptime for critical services.',
        requirements: ['Azure', 'Kubernetes', 'Terraform', 'CI/CD'],
        benefits: ['401k Match', 'Product Discounts', 'Education Reimbursement'],
        skills: { match: 2, total: 4, missing: ['Azure', 'Terraform'] }
    }
];

const JobCardCompact = ({ job, isSelected, onClick }) => (
    <motion.div
        layoutId={`card-${job.id}`}
        onClick={onClick}
        whileHover={{ scale: 1.01 }}
        className={`p-4 rounded-xl border cursor-pointer transition-all relative ${isSelected
            ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 shadow-sm'
            : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 hover:border-indigo-100 dark:hover:border-indigo-800 hover:shadow-sm'}`}
    >
        {job.match >= 90 && (
            <div className="absolute top-2 right-2 flex items-center gap-1 bg-gradient-to-r from-green-400 to-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                <Sparkles size={10} />
                <span>Top Match</span>
            </div>
        )}

        <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 flex items-center justify-center overflow-hidden p-2 shadow-sm relative">
                {job.logo ? (
                    <img
                        src={job.logo}
                        alt={job.company}
                        className="w-full h-full object-contain dark:brightness-90"
                        onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                        }}
                    />
                ) : null}
                <span className={`w-full h-full bg-indigo-50 dark:bg-indigo-900/30 items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm ${job.logo ? 'hidden' : 'flex'}`}>
                    {job.company.charAt(0).toUpperCase()}
                </span>
            </div>
            <div className="flex-1 min-w-0">
                <h3 className={`font-bold text-sm truncate pr-16 ${isSelected ? 'text-indigo-900 dark:text-indigo-300' : 'text-gray-800 dark:text-gray-200'}`}>{job.title}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-2">{job.company}</p>

                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                        <MapPin size={12} />
                        <span className="truncate max-w-[80px]">{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1 font-medium text-green-600 dark:text-green-400">
                        <IndianRupee size={12} />
                        {typeof job.salary === 'string' ? job.salary.split(' - ')[0] : job.salary}
                    </div>
                </div>
            </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-md">
                    <Clock size={10} />
                    {job.posted}
                </div>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                <div className="w-16 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${job.match}%` }}
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                    />
                </div>
                <span>{job.match}%</span>
            </div>
        </div>
    </motion.div>
);

const JobDetailView = ({ job, onApply }) => (
    <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        key={job.id}
        className="h-full flex flex-col bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden transition-colors"
    >
        {/* Banner/Header */}
        <div className="h-32 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 relative">
            <div className="absolute bottom-0 left-8 transform translate-y-1/2">
                <div className="w-20 h-20 bg-white dark:bg-gray-800 rounded-2xl border-2 border-white dark:border-gray-700 shadow-md flex items-center justify-center overflow-hidden p-3 relative">
                    {job.logo ? (
                        <img
                            src={job.logo}
                            alt={job.company}
                            className="w-full h-full object-contain dark:brightness-90"
                            onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                            }}
                        />
                    ) : null}
                    <span className={`w-full h-full bg-indigo-50 dark:bg-indigo-900/30 items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-2xl ${job.logo ? 'hidden' : 'flex'}`}>
                        {job.company.charAt(0).toUpperCase()}
                    </span>
                </div>
            </div>
            <div className="absolute top-4 right-4 flex gap-2">
                <button className="p-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur rounded-full text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shadow-sm">
                    <Share2 size={18} />
                </button>
                <button className="p-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur rounded-full text-gray-600 dark:text-gray-300 hover:text-red-500 transition-colors shadow-sm">
                    <Heart size={18} />
                </button>
            </div>
        </div>

        <div className="pt-12 px-8 pb-8 flex-1 overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{job.title}</h1>
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm">
                        <Building size={14} />
                        <span className="font-medium text-gray-700 dark:text-gray-300">{job.company}</span>
                        <span>•</span>
                        <MapPin size={14} />
                        <span>{job.location}</span>
                        <span>•</span>
                        <span className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded text-xs font-bold">{job.type}</span>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-lg font-bold text-green-600 dark:text-green-400">{job.salary}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">per year</div>
                </div>
            </div>

            {/* AI Insights Box */}
            <div className="bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/10 dark:to-gray-900 border border-indigo-100 dark:border-indigo-900/30 rounded-xl p-5 mb-8">
                <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="text-indigo-600 dark:text-indigo-400" size={18} />
                    <h3 className="font-bold text-gray-800 dark:text-gray-200">AI Match Insights</h3>
                    <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">{job.match}% Match</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Your profile is a strong match for this role. You have {job.skills.match}/{job.skills.total} top skills required.
                </p>
                <div className="flex flex-wrap gap-2">
                    {job.requirements.map(req => {
                        const isMissing = job.skills.missing.includes(req);
                        return (
                            <span
                                key={req}
                                className={`text-xs font-semibold px-2 py-1 rounded-md flex items-center gap-1 border ${isMissing
                                    ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/30'
                                    : 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900/30'
                                    }`}
                            >
                                {isMissing ? <CheckCircle size={10} className="opacity-0" /> : <CheckCircle size={10} />}
                                {req}
                            </span>
                        );
                    })}
                </div>
            </div>

            {/* Job Description */}
            <div className="space-y-6">
                <section>
                    <h3 className="font-bold text-gray-900 dark:text-white mb-3">About the Role</h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
                        {job.description}
                    </p>
                </section>

                <section>
                    <h3 className="font-bold text-gray-900 dark:text-white mb-3">Requirements</h3>
                    <ul className="space-y-2">
                        {job.requirements.map((req, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                                <div className="min-w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2"></div>
                                {req} experience or equivalent knowledge
                            </li>
                        ))}
                    </ul>
                </section>

                <section>
                    <h3 className="font-bold text-gray-900 dark:text-white mb-3">Benefits</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {job.benefits.map((benefit, i) => (
                            <div key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-2 rounded-lg border border-gray-100 dark:border-gray-700">
                                <CheckCircle size={14} className="text-green-500 dark:text-green-400" />
                                {benefit}
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>

        {/* Sticky Footer Action */}
        <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
            <button
                onClick={onApply}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none transition-all transform active:scale-[0.98] flex items-center justify-center gap-2"
            >
                <Zap size={18} className="fill-current" />
                Apply Now
            </button>
        </div>
    </motion.div>
);

const Jobs = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const queryFromUrl = searchParams.get('q') || '';
    
    const [jobs, setJobs] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState(null);
    const [showApplication, setShowApplication] = useState(false);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState(queryFromUrl);

    // Sync searchQuery with URL q parameter
    useEffect(() => {
        setSearchQuery(queryFromUrl);
    }, [queryFromUrl]);

    useEffect(() => {
        const fetchJobs = async () => {
            setLoading(true);
            try {
                const res = await api.get('/jobs/', { params: { q: searchQuery } });
                // Map backend job to frontend format
                const formattedJobs = res.data.map((j) => ({
                    id: j.id,
                    title: j.title,
                    company: j.company_name || 'Tech Company',
                    logo: null, // placeholder
                    location: j.location,
                    type: j.job_type || 'Full-Time',
                    salary: j.salary || 'Not specified',
                    match: Math.floor(Math.random() * 20) + 75,
                    posted: new Date(j.posted_at).toLocaleDateString(),
                    description: j.description,
                    requirements: j.requirements ? j.requirements.split('\n').filter(Boolean) : ['Requirements not specified'],
                    benefits: ['Health Insurance', 'Flexible Hours', 'Learning Budget'],
                    skills: { match: 3, total: 4, missing: [] }
                }));
                setJobs(formattedJobs);
                if (formattedJobs.length > 0) {
                    setSelectedJobId(formattedJobs[0].id);
                } else {
                    setSelectedJobId(null);
                }
            } catch (error) {
                console.error("Failed to fetch jobs:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, [searchQuery]);

    const selectedJob = jobs.find(j => j.id === selectedJobId) || jobs[0];

    // No need for local filtering since we now fetch based on searchQuery
    const filteredJobs = jobs;

    const handleLocalSearch = (e) => {
        const val = e.target.value;
        setSearchQuery(val);
        // Update URL to keep it in sync
        setSearchParams(val ? { q: val } : {}, { replace: true });
    };

    return (
        <>
            <div className="min-h-screen bg-gray-50/50 dark:bg-black/20 p-4 md:p-6 lg:p-8 font-sans transition-colors duration-300">
                {/* Top Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            Smart Job Discovery <Sparkles className="text-yellow-500" size={20} />
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">AI-powered recommendations based on your profile</p>
                    </div>

                    <div className="flex items-center gap-3 bg-white dark:bg-gray-900 p-1 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm w-full md:w-auto">
                        <Search className="text-gray-400 ml-2" size={20} />
                        <input
                            type="text"
                            placeholder="Search by title, skill, or company..."
                            className="bg-transparent border-none outline-none text-sm w-full md:w-64 text-gray-800 dark:text-gray-200"
                            value={searchQuery}
                            onChange={handleLocalSearch}
                        />
                        <button className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors">
                            <Filter size={18} className="text-gray-600 dark:text-gray-400" />
                        </button>
                    </div>
                </div>

                {/* Quick Filters */}
                <div className="flex gap-2 overflow-x-auto pb-4 mb-2 no-scrollbar">
                    {['Suggested for you', 'Remote', 'Salary > ₹100k', 'Tech Giants', 'Startups'].map((tag, i) => (
                        <button
                            key={tag}
                            className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold border transition-colors ${i === 0 ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-800 hover:border-indigo-300'}`}
                        >
                            {tag}
                        </button>
                    ))}
                </div>

                {/* Master-Detail Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-220px)]">
                    {/* List View (Master) */}
                    <div className="lg:col-span-5 flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar pb-20">
                        <div className="flex items-center justify-between px-1">
                            <h2 className="font-bold text-gray-700 dark:text-gray-300 text-sm">Top Recommendations</h2>
                            <span className="text-xs text-gray-400">Sort by: <span className="text-gray-700 dark:text-gray-200 font-bold cursor-pointer">Relevance</span></span>
                        </div>
                        {loading ? (
                            <div className="p-8 text-center text-gray-500 dark:text-gray-400">Loading jobs...</div>
                        ) : filteredJobs.length === 0 ? (
                            <div className="p-8 text-center text-gray-500 dark:text-gray-400">No jobs found.</div>
                        ) : (
                            filteredJobs.map(job => (
                                <JobCardCompact
                                    key={job.id}
                                    job={job}
                                    isSelected={selectedJobId === job.id}
                                    onClick={() => setSelectedJobId(job.id)}
                                />
                            ))
                        )}
                    </div>

                    {/* Detail View (Detail) */}
                    <div className="hidden lg:col-span-7 lg:block h-full">
                        {loading || !selectedJob ? (
                            <div className="h-full flex items-center justify-center text-gray-400 dark:text-gray-600 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
                                Loading details...
                            </div>
                        ) : (
                            <JobDetailView job={selectedJob} onApply={() => setShowApplication(true)} />
                        )}
                    </div>
                </div>
            </div>

            {/* Job Application Modal */}
            {selectedJob && (
                <JobApplicationModal
                    job={selectedJob}
                    isOpen={showApplication}
                    onClose={() => setShowApplication(false)}
                />
            )}
        </>
    );
};

export default Jobs;
