import { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import api from '../services/api';

const ATSAnalyzer = () => {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [file, setFile] = useState(null);
    const [jobDescription, setJobDescription] = useState('');
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const handleAnalyze = async () => {
        if (!file) {
            setError("Please upload a resume file.");
            return;
        }
        if (!jobDescription.trim()) {
            setError("Please paste a job description.");
            return;
        }
        
        setError('');
        setIsAnalyzing(true);
        setResult(null);

        try {
            // 1. Upload Resume
            const formData = new FormData();
            formData.append('title', `ATS Upload ${new Date().toISOString()}`);
            formData.append('file', file);
            
            const resumeRes = await api.post('/resume/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const resumeId = resumeRes.data.id;

            // 2. Analyze
            const analysisRes = await api.post('/ats/analyze/', {
                resume_id: resumeId,
                job_description: jobDescription
            });

            setResult({
                score: analysisRes.data.score || 0,
                missingKeywords: analysisRes.data.missing_keywords || [],
                foundKeywords: [], // Backend doesn't return found keywords currently
                suggestions: analysisRes.data.suggestions || []
            });
        } catch (err) {
            console.error(err);
            setError("Analysis failed. Make sure to upload a valid PDF/DOCX file.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError('');
        }
    };

    const data = result ? [
        { name: 'Match', value: result.score },
        { name: 'Gap', value: 100 - result.score }
    ] : [];

    const getFeedback = (score) => {
        if (score >= 85) return { 
            message: "Excellent Match! Your profile is highly compatible with this role.", 
            color: "text-green-600",
            chartColor: "#10B981"
        };
        if (score >= 60) return { 
            message: "Good Match! You have a strong chance of being shortlisted.", 
            color: "text-indigo-600",
            chartColor: "#4F46E5"
        };
        if (score >= 30) return { 
            message: "Fair Match. Consider adding more keywords from the job description.", 
            color: "text-amber-600", 
            chartColor: "#F59E0B"
        };
        return { 
            message: "Low Match. This resume needs significant optimization for this role.", 
            color: "text-red-600",
            chartColor: "#EF4444"
        };
    };

    const feedback = result ? getFeedback(result.score) : null;
    const COLORS = [feedback?.chartColor || '#4F46E5', '#E5E7EB'];

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-800">ATS Resume Analyzer</h1>
                <p className="text-gray-500 mt-2">Check how well your resume matches the job description.</p>
            </div>

            {/* Upload Section */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                />
                
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed ${file ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'} rounded-xl p-10 hover:border-indigo-500 hover:bg-indigo-50 transition-colors cursor-pointer group`}
                >
                    <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                        {file ? <FileText size={32} /> : <UploadCloud size={32} />}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">
                        {file ? file.name : 'Upload your Resume'}
                    </h3>
                    <p className="text-gray-500 text-sm mt-1">
                        {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'PDF, DOCX up to 5MB'}
                    </p>
                </div>

                <div className="mt-6">
                    <p className="text-sm font-medium text-gray-700 mb-2">Paste Job Description *</p>
                    <textarea
                        className="w-full h-32 p-4 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none"
                        placeholder="Paste the job description here to compare..."
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                    ></textarea>
                </div>

                {error && (
                    <p className="text-red-500 text-sm mt-4 font-medium">{error}</p>
                )}

                <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="mt-6 bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mx-auto min-w-[200px]"
                >
                    {isAnalyzing ? (
                        <>
                            <RefreshCw className="animate-spin" size={20} /> Analyzing...
                        </>
                    ) : (
                        'Analyze Resume'
                    )}
                </button>
            </div>

            {/* Results Section */}
            <AnimatePresence>
                {result && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-6"
                    >
                        {/* Score Card */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
                            <h3 className="text-lg font-bold text-gray-800 mb-2">Match Score</h3>
                            <div className="w-40 h-40 relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={data}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            paddingAngle={5}
                                            dataKey="value"
                                            startAngle={90}
                                            endAngle={-270}
                                        >
                                            {data.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                                    <span className={`text-3xl font-bold ${feedback.color}`}>{result.score}%</span>
                                </div>
                            </div>
                            <p className="text-xs font-semibold text-gray-500 mt-2 px-4 text-center leading-relaxed">{feedback.message}</p>
                        </div>


                        {/* Keywords Analysis */}
                        <div className="md:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                    <AlertCircle size={20} className="text-amber-500" />
                                    Missing Keywords
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {result.missingKeywords.map(keyword => (
                                        <span key={keyword} className="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100 flex items-center gap-1">
                                            <XCircle size={14} /> {keyword}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {result.foundKeywords && result.foundKeywords.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                        <CheckCircle size={20} className="text-green-500" />
                                        Found Keywords
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {result.foundKeywords.map((keyword, i) => (
                                            <span key={i} className="px-3 py-1 bg-green-50 text-green-600 rounded-lg text-sm font-medium border border-green-100 flex items-center gap-1">
                                                <CheckCircle size={14} /> {keyword}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <h3 className="text-lg font-bold text-gray-800 mb-3">Improvement Suggestions</h3>
                                <ul className="list-disc list-inside space-y-1 text-gray-600 text-sm">
                                    {result.suggestions.map((suggestion, i) => (
                                        <li key={i}>{suggestion}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ATSAnalyzer;
