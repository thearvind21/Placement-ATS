import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, CheckCircle, Loader2, ChevronDown, ChevronUp,
    Sparkles, Download, Share2, FileText, Clock, Target,
    AlertCircle, Wand2, GripVertical
} from 'lucide-react';

// ─── Steps ───────────────────────────────────────────────────
export const STEPS = [
    { id: 'personal', label: 'Personal Info', num: 1 },
    { id: 'education', label: 'Education', num: 2 },
    { id: 'skills', label: 'Skills', num: 3 },
    { id: 'experience', label: 'Experience', num: 4 },
    { id: 'projects', label: 'Projects', num: 5 },
    { id: 'certifications', label: 'Certifications', num: 6 },
    { id: 'review', label: 'Review & Download', num: 7 },
];

// ─── Template Definitions ────────────────────────────────────
export const TEMPLATES = [
    { id: 'modern', name: 'Modern', accent: '#4F46E5', font: "'Inter', sans-serif" },
    { id: 'corporate', name: 'Corporate', accent: '#1e40af', font: "'Georgia', serif" },
    { id: 'minimal', name: 'Minimal', accent: '#374151', font: "'Inter', sans-serif" },
    { id: 'creative', name: 'Creative', accent: '#7c3aed', font: "'Inter', sans-serif" },
    { id: 'ats_pro', name: 'ATS Pro (Image Format)', accent: '#2563eb', font: "'Georgia', serif" },
];

// ─── Initial Resume Data ─────────────────────────────────────
export const initialResume = {
    personal: { name: '', email: '', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: '' },
    education: [],
    skills: [],
    experience: [],
    projects: [],
    certifications: [],
    sectionOrder: ['personal', 'education', 'skills', 'experience', 'projects', 'certifications'],
    targetRole: '',
    template: 'modern',
};

// ─── AI Suggestions ──────────────────────────────────────────
export const aiBulletSuggestions = {
    'Frontend Developer': [
        'Built responsive web interfaces using React.js and Tailwind CSS, improving user engagement by 25%',
        'Implemented lazy loading and code splitting, reducing initial page load time by 40%',
        'Collaborated with UX designers to convert Figma mockups into pixel-perfect components',
    ],
    'Backend Developer': [
        'Designed and implemented RESTful APIs using Node.js and Express, serving 10K+ daily requests',
        'Optimized database queries reducing response time by 60% across critical endpoints',
        'Implemented JWT-based authentication and role-based access control',
    ],
    'Full Stack Developer': [
        'Developed full-stack applications using React, Node.js, and MongoDB with CI/CD pipelines',
        'Built real-time features using WebSocket, handling 5K+ concurrent connections',
        'Reduced deployment time by 70% by implementing Docker containerization',
    ],
    'Data Analyst': [
        'Analyzed 1M+ data points using Python and Pandas, deriving actionable business insights',
        'Created interactive dashboards in Tableau visualizing KPIs for stakeholder reporting',
        'Automated data pipelines reducing manual processing time by 80%',
    ],
};

export const aiSummarySuggestions = [
    'Results-driven {role} with hands-on experience in building scalable applications. Proficient in {skills}. Passionate about writing clean, maintainable code and delivering exceptional user experiences.',
    'Motivated {role} seeking to leverage technical skills in {skills} to contribute to innovative projects. Strong problem-solving abilities with a focus on performance optimization.',
    'Detail-oriented {role} with a solid foundation in {skills}. Experienced in agile development methodologies with excellent collaboration and communication skills.',
];

// ─── ATS Keywords ────────────────────────────────────────────
export const atsKeywords = {
    'Frontend Developer': ['React', 'JavaScript', 'TypeScript', 'CSS', 'HTML', 'responsive', 'component', 'API', 'testing', 'Git'],
    'Backend Developer': ['Node.js', 'API', 'database', 'SQL', 'NoSQL', 'REST', 'authentication', 'scalable', 'Docker', 'AWS'],
    'Full Stack Developer': ['React', 'Node.js', 'MongoDB', 'API', 'full-stack', 'deployment', 'Docker', 'Git', 'agile', 'TypeScript'],
    'Data Analyst': ['Python', 'SQL', 'Tableau', 'Excel', 'data visualization', 'analytics', 'reporting', 'statistical', 'machine learning', 'ETL'],
};

export const targetRoles = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Analyst', 'DevOps Engineer', 'UI/UX Designer', 'Mobile Developer', 'Cloud Engineer'];

// ─── Profile Data for Import ─────────────────────────────────
export const mockProfileData = {
    personal: { name: 'Alex Johnson', email: 'alex.johnson@university.edu', phone: '+91 98765 43210', location: 'Mumbai, India', linkedin: 'linkedin.com/in/alexjohnson', github: 'github.com/alexjohnson', portfolio: 'alexjohnson.dev', summary: 'Passionate computer science student with a strong foundation in web development and software engineering.' },
    education: [{ id: 1, college: 'Indian Institute of Technology, Mumbai', degree: 'B.Tech', branch: 'Computer Science', cgpa: '8.9', startYear: '2022', endYear: '2026' }],
    skills: ['React.js', 'Node.js', 'TypeScript', 'Python', 'MongoDB', 'Docker', 'AWS', 'Git'],
    experience: [{ id: 1, company: 'TechCorp Solutions', role: 'Frontend Intern', duration: 'Jun 2025 – Aug 2025', bullets: ['Built responsive UI components with React and Tailwind CSS', 'Collaborated with backend team to integrate REST APIs', 'Improved page load performance by 35%'] }],
    projects: [{ id: 1, title: 'Placement Portal Dashboard', description: 'A comprehensive placement management system with ATS analyzer.', techStack: 'React, Node.js, MongoDB', link: 'github.com/alex/placement-portal' }],
    certifications: [{ id: 1, title: 'AWS Cloud Practitioner', issuer: 'Amazon Web Services', date: 'Oct 2025' }],
};

// ─── Shared UI ───────────────────────────────────────────────
export const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-colors bg-white";

export const Toast = ({ message, onClose }) => {
    useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
    return (
        <motion.div initial={{ opacity: 0, y: 50, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-6 left-1/2 z-[100] flex items-center gap-2.5 px-5 py-3 rounded-xl shadow-lg border backdrop-blur-sm bg-emerald-50/95 border-emerald-200">
            <CheckCircle size={18} className="text-emerald-500" />
            <span className="text-sm font-medium text-gray-800">{message}</span>
            <button onClick={onClose} className="ml-2 text-gray-400 hover:text-gray-600"><X size={14} /></button>
        </motion.div>
    );
};

// ─── Compute ATS score ───────────────────────────────────────
export const computeATS = (resume) => {
    let score = 0;
    const p = resume.personal;
    if (p.name) score += 5;
    if (p.email) score += 5;
    if (p.phone) score += 3;
    if (p.summary && p.summary.length > 50) score += 10;
    if (p.linkedin) score += 3;
    if (resume.education.length > 0) score += 12;
    if (resume.skills.length >= 5) score += 12; else if (resume.skills.length > 0) score += 6;
    if (resume.experience.length > 0) score += 18;
    if (resume.projects.length > 0) score += 12;
    if (resume.certifications.length > 0) score += 8;
    if (resume.targetRole) score += 5;
    // Keyword match
    const role = resume.targetRole;
    if (role && atsKeywords[role]) {
        const text = JSON.stringify(resume).toLowerCase();
        const matched = atsKeywords[role].filter(k => text.includes(k.toLowerCase()));
        score += Math.min(7, matched.length);
    }
    return Math.min(100, score);
};

// ─── Compute completion % ────────────────────────────────────
export const computeCompletion = (resume) => {
    let total = 0, filled = 0;
    const checks = [
        [resume.personal.name, 10], [resume.personal.email, 8], [resume.personal.phone, 5],
        [resume.personal.summary && resume.personal.summary.length > 20, 12],
        [resume.education.length > 0, 15], [resume.skills.length >= 3, 12],
        [resume.experience.length > 0, 18], [resume.projects.length > 0, 12],
        [resume.certifications.length > 0, 8],
    ];
    checks.forEach(([v, w]) => { total += w; if (v) filled += w; });
    return Math.round((filled / total) * 100);
};

// ─── Word count ──────────────────────────────────────────────
export const countWords = (resume) => {
    const text = [
        resume.personal.summary,
        ...resume.experience.flatMap(e => e.bullets || []),
        ...resume.projects.map(p => p.description),
    ].filter(Boolean).join(' ');
    return text.split(/\s+/).filter(Boolean).length;
};
