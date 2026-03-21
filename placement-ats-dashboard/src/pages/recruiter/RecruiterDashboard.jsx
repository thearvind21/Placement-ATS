import { Plus, Users, Briefcase, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const RecruiterDashboard = () => {
    return (
        <div className="space-y-8 animate-fade-in p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Recruiter Dashboard</h1>
                    <p className="text-gray-500">Manage your job postings and applications.</p>
                </div>
                <Link to="/recruiter/post-job">
                    <button className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 flex items-center gap-2">
                        <Plus size={20} /> Post New Job
                    </button>
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard icon={Briefcase} title="Active Jobs" value="12" color="bg-blue-50 text-blue-600" />
                <StatCard icon={Users} title="Total Applicants" value="1,240" color="bg-purple-50 text-purple-600" />
                <StatCard icon={FileText} title="Interviews Scheduled" value="45" color="bg-orange-50 text-orange-600" />
            </div>

            {/* Recent Jobs */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-800">Recent Job Postings</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold">
                            <tr>
                                <th className="px-6 py-4">Job Title</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Applicants</th>
                                <th className="px-6 py-4">Posted Date</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {[1, 2, 3].map((i) => (
                                <tr key={i} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">Software Engineer {i}</td>
                                    <td className="px-6 py-4"><span className="px-2 py-1 bg-green-50 text-green-600 rounded-full text-xs border border-green-100">Active</span></td>
                                    <td className="px-6 py-4">45</td>
                                    <td className="px-6 py-4 text-gray-500">Oct 2{i}, 2024</td>
                                    <td className="px-6 py-4 text-right"><button className="text-indigo-600 hover:underline">View</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon: Icon, title, value, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
        <div className={`p-4 rounded-xl ${color}`}>
            <Icon size={24} />
        </div>
        <div>
            <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
    </div>
);

export default RecruiterDashboard;
