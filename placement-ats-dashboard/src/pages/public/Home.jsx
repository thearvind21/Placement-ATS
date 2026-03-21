import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Smartphone, Globe, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
    return (
        <div className="min-h-screen bg-white font-sans text-gray-900">

            {/* Navbar */}
            <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200">
                        P
                    </div>
                    <span className="text-xl font-bold tracking-tight">PlacementPro</span>
                </div>
                <div className="flex gap-4">
                    <Link to="/login">
                        <button className="px-5 py-2 text-gray-600 font-medium hover:text-indigo-600 transition-colors">Login</button>
                    </Link>
                    <Link to="/register">
                        <button className="px-5 py-2 bg-gray-900 text-white rounded-xl font-medium hover:bg-indigo-600 transition-colors shadow-lg hover:shadow-indigo-200">
                            Get Started
                        </button>
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="relative pt-20 pb-32 overflow-hidden px-6">
                <div className="max-w-7xl mx-auto text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="inline-block py-1 px-3 rounded-full bg-indigo-50 text-indigo-600 text-sm font-semibold mb-6 border border-indigo-100">
                            New: AI Resume Analysis 🚀
                        </span>
                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
                            Launch Your Career with <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-sky-500">PlacementPro</span>
                        </h1>
                        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
                            The smartest way to find campus placements. Track applications, analyze your resume, and get hired by top companies.
                        </p>

                        {/* <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to="/register">
                                <button className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center gap-2">
                                    Start Applying Now <ArrowRight size={20} />
                                </button>
                            </Link>
                            <Link to="/login">
                                <button className="px-8 py-4 bg-white text-gray-700 border border-gray-200 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all flex items-center gap-2">
                                    Student Login This Way
                                </button>
                            </Link>
                        </div> */}
                    </motion.div>
                </div>

                {/* Background Gradients */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl -z-10 pointer-events-none">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-purple-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>
                    <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-200 rounded-full blur-3xl opacity-30 animate-pulse" style={{ animationDelay: '1s' }}></div>
                </div>
            </header>

            {/* Features Section */}
            <section className="py-24 bg-gray-50 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to get hired</h2>
                        <p className="text-gray-500 max-w-xl mx-auto">We provide the tools to streamline your placement journey.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={Smartphone}
                            title="Mobile Friendly"
                            desc="Access your dashboard and apply to jobs from any device, anywhere."
                        />
                        <FeatureCard
                            icon={Shield}
                            title="Verified Jobs"
                            desc="Apply to 100% verified job listings from top campus recruiters."
                        />
                        <FeatureCard
                            icon={Globe}
                            title="Real-time Tracking"
                            desc="Track your application status in real-time with our advanced timeline."
                        />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-100 py-12 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-gray-500 font-medium">© 2026 PlacementPro Inc.</p>
                    <div className="flex gap-6 text-gray-500">
                        <a href="#" className="hover:text-indigo-600">Privacy</a>
                        <a href="#" className="hover:text-indigo-600">Terms</a>
                        <a href="#" className="hover:text-indigo-600">Contact</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

const FeatureCard = ({ icon: Icon, title, desc }) => (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
        <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
            <Icon size={28} />
        </div>
        <h3 className="text-xl font-bold mb-3 text-gray-800">{title}</h3>
        <p className="text-gray-500 leading-relaxed font-medium">{desc}</p>
    </div>
);

export default Home;
