import { MapPin, Clock, IndianRupee, Bookmark, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const JobCard = ({ job }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.2 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-all group flex flex-col h-full"
        >
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-bold text-gray-800 text-lg group-hover:text-indigo-600 transition-colors mb-1">{job.title}</h3>
                    <div className="flex items-center gap-2 mb-3">
                        <span className={`text-xs font-bold px-2 py-1 rounded ${job.type === 'Full-Time' ? 'bg-purple-100 text-purple-600' :
                                job.type === 'Part-Time' ? 'bg-green-100 text-green-600' :
                                    'bg-blue-100 text-blue-600'
                            }`}>
                            {job.type.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-400">Salary: {job.salary}</span>
                    </div>
                </div>
                <button className="text-gray-400 hover:text-indigo-600 transition-colors">
                    <Bookmark size={20} />
                </button>
            </div>

            <div className="flex items-center gap-3 mb-4">
                <img
                    src={job.logo}
                    alt={job.company}
                    className="w-10 h-10 rounded-lg object-cover border border-gray-100"
                />
                <div>
                    <h4 className="font-semibold text-gray-700 text-sm">{job.company}</h4>
                    <div className="flex items-center gap-1 text-gray-500 text-xs">
                        <MapPin size={10} />
                        {job.location}
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2 mb-6 text-gray-500 text-xs">
                <Users size={14} />
                <span>{job.applicants}+ applicants</span>
            </div>

            <div className="flex gap-3 mt-auto">
                <button className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
                    View details
                </button>
                <button className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
                    Apply now
                </button>
            </div>
        </motion.div>
    );
};

export default JobCard;

