import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
    Clock, Mic, MicOff, ChevronRight, CheckCircle,
    ArrowLeft, SkipForward, XOctagon, Lightbulb,
    Code, Users, Server, Brain, Layers, Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

// ─── Question Banks ───────────────────────────────────────────
const questionBanks = {
    technical: [
        'What is the difference between Stack and Queue in data structures? Explain with examples.',
        'Explain how a hash map works internally. What are collisions and how are they handled?',
        'What is the time complexity of binary search? Explain the algorithm step-by-step.',
        'Explain the concept of dynamic programming with a real-world example.',
        'What is the difference between BFS and DFS? When would you use each?',
    ],
    hr: [
        'Tell me about yourself and your career aspirations.',
        'Describe a challenging situation you faced in a project and how you handled it.',
        'Why do you want to work at our company? What attracts you to this role?',
        'Where do you see yourself in 5 years?',
        'Tell me about a time you had to work with a difficult team member.',
    ],
    system: [
        'Design a URL shortener service like bit.ly. Explain the architecture.',
        'How would you design a real-time chat application like WhatsApp?',
        'Design a notification system for a social media platform.',
        'How would you design a rate limiter for an API gateway?',
        'Design a file storage system like Google Drive. Explain key components.',
    ],
    aptitude: [
        'A train travels at 60 km/h. How far does it go in 2 hours and 30 minutes?',
        'What comes next in the series: 2, 6, 12, 20, 30, __?',
        'If a shirt costs ₹800 after a 20% discount, what was the original price?',
        'Complete the analogy: Book is to Reading as Fork is to ___.',
        'A clock shows 3:15. What is the angle between the hour and minute hand?',
    ],
};

const categoryMeta = {
    technical: { title: 'Technical Interview', icon: Code, gradient: 'from-blue-500 to-indigo-600' },
    hr: { title: 'HR Interview', icon: Users, gradient: 'from-purple-500 to-violet-600' },
    system: { title: 'System Design', icon: Server, gradient: 'from-emerald-500 to-teal-600' },
    aptitude: { title: 'Aptitude', icon: Brain, gradient: 'from-orange-500 to-amber-600' },
};

const tips = [
    'Give clear and structured answers',
    'Use examples when explaining concepts',
    'Keep your answer concise',
    'Explain step-by-step',
    'Manage your time wisely',
];

// ─── Helpers ──────────────────────────────────────────────────
const formatTime = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
};

// ─── Main Component ───────────────────────────────────────────
const InterviewPractice = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const categoryKey = searchParams.get('category') || 'technical';
    const difficultyParam = searchParams.get('difficulty') || 'Intermediate';

    const meta = categoryMeta[categoryKey] || categoryMeta.technical;
    const questions = questionBanks[categoryKey] || questionBanks.technical;
    const CategoryIcon = meta.icon;

    const [currentQ, setCurrentQ] = useState(0);
    const [answer, setAnswer] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [timeLeft, setTimeLeft] = useState(645); // 10:45
    const [answeredSet, setAnsweredSet] = useState(new Set());
    const [apiQuestions, setApiQuestions] = useState([]);
    const [sessionId, setSessionId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [evaluating, setEvaluating] = useState(false);
    const [feedback, setFeedback] = useState(null);

    // Init Session and Fetch Questions
    useEffect(() => {
        const initSession = async () => {
            try {
                const res = await api.post('/mock-interviews/start/', {
                    role: categoryKey,
                    difficulty: difficultyParam
                });
                const sid = res.data.session_id;
                setSessionId(sid);
                
                const qRes = await api.get(`/mock-interviews/questions/${sid}/`);
                setApiQuestions(qRes.data);
            } catch (error) {
                console.error(error);
                // Fallback to static if API fails
                setApiQuestions(questions.slice(0, 3).map((q, i) => ({ id: `fallback-${i}`, question_text: q })));
            } finally {
                setLoading(false);
            }
        };
        initSession();
    }, [categoryKey, difficultyParam, questions]);

    // Countdown timer
    useEffect(() => {
        const interval = setInterval(() => {
            setTimeLeft(t => (t > 0 ? t - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleSubmit = async () => {
        if (answer.trim() && sessionId && apiQuestions[currentQ]) {
            setEvaluating(true);
            try {
                const res = await api.post('/mock-interviews/submit/', {
                    session_id: sessionId,
                    question_id: apiQuestions[currentQ].id,
                    answer: answer
                });
                setFeedback(res.data);
                setSubmitted(true);
                setAnsweredSet(prev => new Set(prev).add(currentQ));
            } catch (err) {
                console.error('Submit failed', err);
                alert("Failed to submit answer, try again.");
            } finally {
                setEvaluating(false);
            }
        }
    };

    const handleNext = () => {
        if (currentQ < apiQuestions.length - 1) {
            setCurrentQ(c => c + 1);
            setAnswer('');
            setSubmitted(false);
            setFeedback(null);
        }
    };

    const handleSkip = () => {
        if (currentQ < apiQuestions.length - 1) {
            setCurrentQ(c => c + 1);
            setAnswer('');
            setSubmitted(false);
            setFeedback(null);
        }
    };

    const handleEnd = () => {
        navigate('/dashboard/interviews');
    };

    const handleGoToQuestion = (idx) => {
        setCurrentQ(idx);
        setAnswer('');
        setSubmitted(false);
        setFeedback(null);
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-50/30 font-sans"><Loader2 className="animate-spin text-blue-600 mb-4" size={40} /></div>;
    }

    const totalQuestions = apiQuestions.length;
    const currentQuestionText = apiQuestions[currentQ]?.question_text || 'Loading...';

    return (
        <div className="min-h-screen bg-gray-50/30 p-6 md:p-8 font-sans">

            {/* ── Page Header ── */}
            <div className="mb-6">
                <button onClick={handleEnd} className="flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors mb-3">
                    <ArrowLeft size={16} /> Back to Mock Interviews
                </button>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">{meta.title} Practice</h1>
                <p className="text-gray-500 font-medium text-sm">Practice real interview questions to improve your skills.</p>
            </div>

            {/* ── Top Info Bar ── */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6">
                <div className="flex flex-wrap items-center gap-4 md:gap-6">
                    {/* Category */}
                    <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-r ${meta.gradient} flex items-center justify-center text-white`}>
                            <CategoryIcon size={18} />
                        </div>
                        <div>
                            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Category</span>
                            <span className="text-sm font-bold text-gray-800">{meta.title}</span>
                        </div>
                    </div>

                    <div className="w-px h-10 bg-gray-100 hidden md:block" />

                    {/* Difficulty */}
                    <div>
                        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Difficulty</span>
                        <span className="text-sm font-bold text-blue-600">{difficultyParam}</span>
                    </div>

                    <div className="w-px h-10 bg-gray-100 hidden md:block" />

                    {/* Timer */}
                    <div className="flex items-center gap-2">
                        <Clock size={18} className={`${timeLeft < 60 ? 'text-red-500' : 'text-blue-500'}`} />
                        <div>
                            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Time Remaining</span>
                            <span className={`font-mono font-bold text-lg ${timeLeft < 60 ? 'text-red-600' : 'text-gray-800'}`}>{formatTime(timeLeft)}</span>
                        </div>
                    </div>

                    <div className="w-px h-10 bg-gray-100 hidden md:block" />

                    {/* Question Counter */}
                    <div>
                        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Progress</span>
                        <span className="text-sm font-bold text-gray-800">Question {currentQ + 1} <span className="text-gray-400 font-medium">of {totalQuestions}</span></span>
                    </div>

                    {/* Progress bar */}
                    <div className="flex-1 hidden lg:block">
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <motion.div
                                animate={{ width: `${((answeredSet.size) / totalQuestions) * 100}%` }}
                                className={`h-full bg-gradient-to-r ${meta.gradient} rounded-full`}
                                transition={{ duration: 0.3 }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Main Content: Two columns ── */}
            <div className="flex flex-col lg:flex-row gap-6">

                {/* ═══ LEFT — Question + Answer ═══ */}
                <div className="flex-1 min-w-0 space-y-6">

                    {/* Question Card */}
                    <motion.div
                        key={currentQ}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                    >
                        <div className={`bg-gradient-to-r ${meta.gradient} px-6 py-3`}>
                            <span className="text-xs font-bold text-white/80 uppercase tracking-wider">Practice Question</span>
                        </div>
                        <div className="p-6 md:p-8">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                                    Q{currentQ + 1}
                                </div>
                                <p className="text-base md:text-lg font-semibold text-gray-800 leading-relaxed">
                                    {currentQuestionText}
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    {/* Answer Section */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        <label className="text-sm font-bold text-gray-700 block mb-3">Your Answer</label>
                        <div className="relative">
                            <textarea
                                value={answer}
                                onChange={e => setAnswer(e.target.value)}
                                placeholder="Write your answer here..."
                                rows={8}
                                className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 transition-all resize-none"
                            />
                            <button
                                onClick={() => setIsRecording(!isRecording)}
                                className={`absolute right-3 top-3 p-2 rounded-lg transition-all ${isRecording
                                    ? 'bg-red-50 text-red-500 border border-red-200'
                                    : 'text-gray-400 hover:text-blue-500 hover:bg-blue-50'
                                    }`}
                                title={isRecording ? 'Stop recording' : 'Voice input'}
                            >
                                {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
                            </button>
                        </div>
                        {isRecording && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex items-center gap-2 mt-2 text-xs text-red-500 font-medium"
                            >
                                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                Recording in progress...
                            </motion.div>
                        )}
                        
                        {feedback && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-blue-50 border border-blue-200">
                                <h4 className="flex items-center gap-2 text-sm font-bold text-blue-800 mb-2 mt-0"><Lightbulb size={16} /> AI Feedback Summary</h4>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xs font-bold bg-blue-200 text-blue-800 px-2 py-1 rounded">Score: {feedback.score}/10</span>
                                </div>
                                <p className="text-sm text-blue-800 whitespace-pre-line">{feedback.feedback}</p>
                            </motion.div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-3 mt-5">
                            {/* Submit */}
                            <button
                                onClick={handleSubmit}
                                disabled={!answer.trim() || submitted || evaluating}
                                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold text-sm hover:shadow-lg hover:shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {evaluating ? <><Loader2 size={15} className="animate-spin" /> Evaluating...</> : <><CheckCircle size={15} /> {submitted ? 'Submitted ✓' : 'Submit Answer'}</>}
                            </button>

                            {/* Next */}
                            <button
                                onClick={handleNext}
                                disabled={currentQ >= totalQuestions - 1}
                                className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-200 transition-colors disabled:opacity-40"
                            >
                                Next Question <ChevronRight size={15} />
                            </button>

                            {/* Skip */}
                            <button
                                onClick={handleSkip}
                                disabled={currentQ >= totalQuestions - 1}
                                className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-500 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors disabled:opacity-40"
                            >
                                <SkipForward size={14} /> Skip Question
                            </button>

                            {/* End Practice */}
                            <button
                                onClick={handleEnd}
                                className="flex items-center gap-2 px-4 py-2.5 border border-red-200 text-red-500 rounded-xl font-semibold text-sm hover:bg-red-50 transition-colors ml-auto"
                            >
                                <XOctagon size={14} /> End Practice
                            </button>
                        </div>
                    </div>
                </div>

                {/* ═══ RIGHT PANEL ═══ */}
                <div className="w-full lg:w-[300px] flex-shrink-0 space-y-6 lg:sticky lg:top-6 lg:self-start">

                    {/* Progress Tracker */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                            <Layers size={16} className="text-blue-500" />
                            <h3 className="font-bold text-gray-800 text-sm">Progress Tracker</h3>
                        </div>
                        <div className="p-4 space-y-1.5">
                            {apiQuestions.map((_, idx) => {
                                const isCurrent = idx === currentQ;
                                const isAnswered = answeredSet.has(idx);

                                return (
                                    <button
                                        key={idx}
                                        onClick={() => handleGoToQuestion(idx)}
                                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-left
                                            ${isCurrent
                                                ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm'
                                                : isAnswered
                                                    ? 'bg-green-50 text-green-700 border border-green-100'
                                                    : 'text-gray-500 hover:bg-gray-50 border border-transparent'
                                            }`}
                                    >
                                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0
                                            ${isCurrent
                                                ? 'bg-blue-600 text-white'
                                                : isAnswered
                                                    ? 'bg-green-500 text-white'
                                                    : 'bg-gray-100 text-gray-400'
                                            }`}>
                                            {isAnswered ? <CheckCircle size={14} /> : idx + 1}
                                        </div>
                                        <span>Question {idx + 1}</span>
                                        {isCurrent && (
                                            <span className="ml-auto text-[10px] font-bold text-blue-500 uppercase tracking-wider">Current</span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* AI Tips */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                            <Lightbulb size={16} className="text-amber-500" />
                            <h3 className="font-bold text-gray-800 text-sm">Interview Tips</h3>
                        </div>
                        <div className="p-5 space-y-3">
                            {tips.map((tip, i) => (
                                <div key={i} className="flex items-start gap-2.5">
                                    <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <CheckCircle size={12} />
                                    </div>
                                    <span className="text-sm text-gray-600 leading-relaxed">{tip}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InterviewPractice;
