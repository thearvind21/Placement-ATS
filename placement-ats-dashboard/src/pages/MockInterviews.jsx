import { useState, useEffect } from 'react';
import {
    Code, Users, Server, Brain, Play, Pause, RotateCcw,
    Clock, Mic, ChevronRight, CheckCircle, XCircle,
    MessageSquare, Award, RefreshCw, Zap, ArrowRight, Loader2, Lightbulb
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

// ─── Data ─────────────────────────────────────────────────────
const categories = [
    { id: 'technical', title: 'Technical Interview', description: 'Learn data structures, algorithms', icon: Code, gradient: 'from-blue-500 to-indigo-600', lightBg: 'bg-blue-50', lightText: 'text-blue-600' },
    { id: 'hr', title: 'HR Interview', description: 'Personality and behavior-based questions', icon: Users, gradient: 'from-purple-500 to-violet-600', lightBg: 'bg-purple-50', lightText: 'text-purple-600' },
    { id: 'aptitude', title: 'Aptitude', description: 'Logical, numerical and analytical questions', icon: Brain, gradient: 'from-orange-500 to-amber-600', lightBg: 'bg-orange-50', lightText: 'text-orange-600' },
];

const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
const scoreBadge = (s) => s >= 7.5 ? 'bg-green-50 text-green-600 border-green-200' : s >= 6 ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-red-50 text-red-600 border-red-200';
const getColor = (s) => s >= 7.5 ? 'bg-green-500' : s >= 6 ? 'bg-amber-500' : 'bg-red-500';

const AttemptsTable = ({ title, data }) => (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden transition-colors">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
                <Award size={17} className="text-blue-500" />
                <h3 className="font-bold text-gray-800 dark:text-gray-200">{title}</h3>
            </div>
            <button className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 transition-colors">View All</button>
        </div>
        <div className="hidden md:grid grid-cols-[1.4fr_0.6fr_0.7fr_2fr_0.6fr] gap-3 px-6 py-3 bg-gray-50/70 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            <span>Role</span><span>Score</span><span>Date</span><span>Difficulty</span><span className="text-right">Action</span>
        </div>
        {data.length === 0 && <div className="p-6 text-sm text-gray-400 dark:text-gray-600 text-center">No past interviews found.</div>}
        {data.map(a => (
            <div key={a.id} className="grid grid-cols-1 md:grid-cols-[1.4fr_0.6fr_0.7fr_2fr_0.6fr] gap-3 px-6 py-3.5 border-b border-gray-50 dark:border-gray-800 hover:bg-blue-50/20 dark:hover:bg-blue-900/10 transition-colors items-center">
                <div className="flex items-center gap-2.5">
                    <span className={`w-2 h-2 rounded-full ${getColor(a.overall_score || 0)}`} />
                    <span className="font-semibold text-gray-800 dark:text-gray-200 text-sm truncate">{a.role_selected}</span>
                </div>
                <span className={`inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full border w-fit ${scoreBadge(a.overall_score || 0)} dark:bg-opacity-20`}>{parseFloat(a.overall_score || 0).toFixed(1)} / 10</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">{new Date(a.started_at).toLocaleDateString()}</span>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{a.difficulty}</p>
                <div className="flex justify-end">
                    <button onClick={() => window.location.href = `/dashboard/interviews/practice?category=technical&difficulty=${a.difficulty}`} className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors">
                        <RefreshCw size={11} /> Retry
                    </button>
                </div>
            </div>
        ))}
    </div>
);

const MockInterviews = () => {
    const navigate = useNavigate();
    const [difficulty, setDifficulty] = useState('Intermediate');
    const [isRunning, setIsRunning] = useState(false);
    const [time, setTime] = useState(0);
    const [answer, setAnswer] = useState('');
    const [history, setHistory] = useState([]);

    // AI Simulator State
    const [loadingQuestions, setLoadingQuestions] = useState(false);
    const [apiQuestions, setApiQuestions] = useState([]);
    const [currentQ, setCurrentQ] = useState(0);
    const [sessionId, setSessionId] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [submittedCount, setSubmittedCount] = useState(0);

    const fetchHistory = async () => {
        try {
            const res = await api.get('/mock-interviews/history/');
            setHistory(res.data);
        } catch (err) {
            console.error("Failed to load interview history:", err);
        }
    };

    useEffect(() => { fetchHistory(); }, []);

    useEffect(() => {
        let interval;
        if (isRunning) interval = setInterval(() => setTime(t => t + 1), 1000);
        return () => clearInterval(interval);
    }, [isRunning]);

    const handleStartSimulation = async () => {
        setLoadingQuestions(true);
        setIsRunning(true);
        setTime(0);
        setCurrentQ(0);
        setFeedback(null);
        setSubmittedCount(0);
        setAnswer('');
        try {
            const res = await api.post('/mock-interviews/start/', {
                role: 'General Simulation',
                difficulty: difficulty
            });
            const sid = res.data.session_id;
            setSessionId(sid);
            const qRes = await api.get(`/mock-interviews/questions/${sid}/`);
            setApiQuestions(qRes.data);
        } catch (err) {
            console.error("Failed to start simulator", err);
            alert("API quota limit reached or connection failed. Using fallback simulation items.");
            setApiQuestions([
                { id: 'f1', question_text: "What are your core strengths when handling complex problems?" },
                { id: 'f2', question_text: "Explain a time when you received constructive criticism layout." }
            ]);
        } finally {
            setLoadingQuestions(false);
        }
    };

    const handleSubmitAnswer = async () => {
        if (!answer.trim() || !sessionId || !apiQuestions[currentQ]) return;
        setSubmitting(true);
        try {
            const res = await api.post('/mock-interviews/submit/', {
                session_id: sessionId,
                question_id: apiQuestions[currentQ].id,
                answer: answer
            });
            setFeedback(res.data);
            setSubmittedCount(c => c + 1);
        } catch (err) {
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleNext = () => {
        if (currentQ < apiQuestions.length - 1) {
            setCurrentQ(c => c + 1);
            setAnswer('');
            setFeedback(null);
        } else {
            // Completed simulation session
            setIsRunning(false);
            fetchHistory(); // refresh bottom feed
            alert(`Simulation completed! Total score submitted. Check your history log.`);
        }
    };

    const currentQuestionText = apiQuestions[currentQ]?.question_text || 'Explain the difference between Stack and Queue.';

    return (
        <div className="min-h-screen bg-gray-50/30 dark:bg-black/20 p-6 md:p-8 font-sans transition-colors duration-300">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Mock Interview Practice</h1>
                <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">Improve your interview skills with AI-powered mock interviews</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 mt-8">
                {/* ═══ LEFT SECTION ═══ */}
                <div className="flex-1 min-w-0 space-y-8">
                    <div>
                        <div className="flex items-center gap-2 mb-5">
                            <Zap size={17} className="text-blue-500" />
                            <h2 className="text-lg font-bold text-gray-800 dark:text-white">Interview Categories</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {categories.map(cat => (
                                <motion.div
                                    key={cat.id} whileHover={{ y: -3, boxShadow: '0 10px 24px -6px rgba(0,0,0,0.10)' }}
                                    className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden transition-colors"
                                >
                                    <div className={`h-1.5 bg-gradient-to-r ${cat.gradient}`} />
                                    <div className="p-5 flex items-start gap-4">
                                        <div className={`w-11 h-11 rounded-xl ${cat.lightBg} dark:bg-opacity-20 ${cat.lightText} flex items-center justify-center`}>
                                            <cat.icon size={22} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-gray-800 dark:text-white text-sm mb-1">{cat.title}</h3>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-3">{cat.description}</p>
                                            <button onClick={() => navigate(`/dashboard/interviews/practice?category=${cat.id}&difficulty=${difficulty}`)} className={`flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg bg-gradient-to-r ${cat.gradient} text-white hover:shadow-md transition-all`}>
                                                <Play size={11} /> Start Practice
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                    <AttemptsTable title="Past Interview Attempts" data={history} />
                </div>

                {/* ═══ RIGHT SECTION (Sticky sidebar) ═══ */}
                <div className="w-full lg:w-[380px] space-y-6 lg:sticky lg:top-6 lg:self-start">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden transition-colors">
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2.5 mb-1">
                                    <MessageSquare size={18} className="text-white/80" />
                                    <h3 className="font-bold text-white text-sm">AI Simulator</h3>
                                </div>
                                <p className="text-[11px] text-white/60">Live interactive mock interviews.</p>
                            </div>
                            {isRunning && (
                                <div className="flex items-center gap-1.5 bg-white/20 px-2 py-1 rounded-lg">
                                    <Clock size={12} className="text-white" />
                                    <span className="font-mono font-bold text-xs text-white">{formatTime(time)}</span>
                                </div>
                            )}
                        </div>

                        <div className="p-5 space-y-4 text-gray-800 dark:text-gray-200">
                            {!isRunning ? (
                                <>
                                    <div>
                                        <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-2">Difficulty</span>
                                        <div className="flex bg-gray-50 dark:bg-gray-800 rounded-xl p-1 border border-gray-100 dark:border-gray-700">
                                            {['Beginner', 'Intermediate', 'Advanced'].map(lvl => (
                                                <button key={lvl} onClick={() => setDifficulty(lvl)} className={`flex-1 text-xs font-semibold py-2 rounded-lg transition-all ${difficulty === lvl ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm border border-blue-100 dark:border-blue-900/50' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}>{lvl}</button>
                                            ))}
                                        </div>
                                    </div>
                                    <button onClick={handleStartSimulation} className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all active:scale-[0.98]">
                                        Start Simulation <ArrowRight size={16} />
                                    </button>
                                </>
                            ) : loadingQuestions ? (
                                <div className="h-48 flex flex-col items-center justify-center gap-2 text-gray-400 dark:text-gray-600">
                                    <Loader2 size={32} className="animate-spin text-blue-500" />
                                    <span className="text-sm font-medium">Generating questions...</span>
                                </div>
                            ) : (
                                <AnimatePresence mode="wait">
                                    <motion.div key={currentQ} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4">
                                        {/* Question card */}
                                        <div className="bg-gradient-to-br from-blue-50/70 to-indigo-50/50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-xl border border-blue-100/60 dark:border-blue-900/30 p-4">
                                            <span className="text-[10px] font-bold text-blue-500 dark:text-blue-400 uppercase tracking-wider">Question {currentQ + 1} of {apiQuestions.length || 3}</span>
                                            <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm mt-1.5 leading-relaxed">{currentQuestionText}</p>
                                        </div>

                                        {/* Answer input */}
                                        <div className="relative">
                                            <textarea
                                                value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Your Answer" rows={4}
                                                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all resize-none"
                                                disabled={feedback !== null || submitting}
                                            />
                                        </div>

                                        {/* Feedback Block if available */}
                                        {feedback && (
                                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-green-50/80 dark:bg-green-900/10 border border-green-100 dark:border-green-900/30 rounded-xl p-3.5">
                                                <p className="text-xs font-bold text-green-700 dark:text-green-400 flex items-center gap-1"><CheckCircle size={14} /> AI Score: <span className="text-sm">{feedback.score}/10</span></p>
                                                <p className="text-xs text-green-800 dark:text-green-300 mt-1">{feedback.feedback}</p>
                                            </motion.div>
                                        )}

                                        {/* Action buttons */}
                                        <div className="flex gap-2">
                                            {!feedback ? (
                                                <button onClick={handleSubmitAnswer} disabled={!answer.trim() || submitting} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold text-xs hover:shadow-md transition-all disabled:opacity-40">
                                                    {submitting ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle size={13} />} Submit Answer
                                                </button>
                                            ) : (
                                                <button onClick={handleNext} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-xs hover:bg-indigo-700 transition-colors">
                                                    Next Question <ChevronRight size={13} />
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>
                                </AnimatePresence>
                            )}
                        </div>
                    </div>

                    {/* Quick tip */}
                    {!isRunning && (
                        <div className="bg-amber-50 dark:bg-amber-900/10 rounded-2xl border border-amber-100 dark:border-amber-900/30 p-4 flex items-start gap-3 transition-colors">
                            <Lightbulb size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
                            <div>
                                <h4 className="text-xs font-bold text-amber-800 dark:text-amber-400">Simulator Tip</h4>
                                <p className="text-[11px] text-amber-700 dark:text-amber-500 mt-0.5">Start a simulator simulation session to take a quick mock review where scores save into your log stats at the left edge grid list.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MockInterviews;
