import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, GraduationCap, Zap, Briefcase, Code2, Award, FileCheck,
    ChevronLeft, ChevronRight, Plus, Trash2, X, Check,
    Download, Share2, Sparkles, Wand2, Target, Clock,
    AlertCircle, Upload, Eye, Loader2, GripVertical, History, Copy
} from 'lucide-react';
import {
    STEPS, TEMPLATES, initialResume, inputCls, Toast,
    computeATS, computeCompletion, countWords,
    aiBulletSuggestions, aiSummarySuggestions, atsKeywords, targetRoles,
    mockProfileData
} from './ResumeUtils';
import LivePreview from './LivePreview';
import api from '../../services/api';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';

const stepIcons = [User, GraduationCap, Zap, Briefcase, Code2, Award, FileCheck];

const ResumeBuilder = () => {
    const [resume, setResume] = useState(initialResume);
    const [step, setStep] = useState(0);
    const [toast, setToast] = useState(null);
    const [showTemplates, setShowTemplates] = useState(false);
    const [aiLoading, setAiLoading] = useState(null);
    const [draftSavedAt, setDraftSavedAt] = useState(null);
    const [dragIdx, setDragIdx] = useState(null);
    const [versions, setVersions] = useState([]);
    const [showVersions, setShowVersions] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [isExporting, setIsExporting] = useState(null);
    const resumeRef = useRef(null);

    const atsScore = computeATS(resume);
    const completion = computeCompletion(resume);
    const wordCount = countWords(resume);

    // Auto-save
    useEffect(() => {
        const t = setTimeout(() => { setDraftSavedAt(new Date()); }, 3000);
        return () => clearTimeout(t);
    }, [resume]);

    const setField = (section, key, val) => setResume(r => ({ ...r, [section]: { ...r[section], [key]: val } }));
    const showToast = (msg) => setToast(msg);

    // Version history
    const saveVersion = () => {
        setVersions(v => [{ data: JSON.parse(JSON.stringify(resume)), time: new Date(), label: `v${v.length + 1}` }, ...v].slice(0, 10));
        showToast('Version saved!');
    };
    const restoreVersion = (v) => { setResume(v.data); setShowVersions(false); showToast('Version restored!'); };

    // Import from profile
    const importProfile = async () => {
        setIsImporting(true);
        try {
            const res = await api.get('/student/profile/');
            const p = res.data;
            
            setResume(r => ({
                ...r,
                personal: {
                    ...r.personal,
                    name: p.first_name || p.username || r.personal.name,
                    email: p.email || r.personal.email,
                    location: p.location || r.personal.location,
                    summary: p.about || r.personal.summary,
                    linkedin: p.social?.linkedin || r.personal.linkedin,
                    github: p.social?.github || r.personal.github,
                },
                education: Array.isArray(p.education) ? p.education.map(e => ({
                    id: e.id || Date.now() + Math.random(),
                    college: e.college || '',
                    degree: e.degree || '',
                    branch: e.branch || '',
                    cgpa: e.cgpa || '',
                    startYear: e.startYear || '',
                    endYear: e.endYear || ''
                })) : r.education,
                skills: Array.isArray(p.skills) ? p.skills.map(s => typeof s === 'string' ? s : s.name) : r.skills,
                experience: Array.isArray(p.experience) ? p.experience.map(e => ({
                    id: e.id || Date.now() + Math.random(),
                    company: e.company || '',
                    role: e.role || '',
                    duration: e.duration || '',
                    bullets: typeof e.responsibilities === 'string' ? e.responsibilities.split('\n').filter(Boolean) : []
                })) : r.experience,
                projects: Array.isArray(p.projects) ? p.projects.map(pr => ({
                    id: pr.id || Date.now() + Math.random(),
                    title: pr.title || '',
                    description: pr.description || '',
                    techStack: Array.isArray(pr.techStack) ? pr.techStack.join(', ') : (pr.techStack || ''),
                    link: pr.github || pr.live || ''
                })) : r.projects,
                certifications: Array.isArray(p.achievements) ? p.achievements.map(c => ({
                    id: c.id || Date.now() + Math.random(),
                    title: c.title || '',
                    issuer: c.issuer || '',
                    date: c.date || ''
                })) : r.certifications,
            }));
            showToast('Profile imported successfully!');
        } catch (err) {
            console.error('Import error:', err);
            showToast('Failed to import profile.');
        } finally {
            setIsImporting(false);
        }
    };

    // Export PDF
    const downloadPDF = async () => {
        if (!resumeRef.current) return;
        setIsExporting('pdf');
        try {
            const element = resumeRef.current;
            const canvas = await html2canvas(element, {
                scale: 3, // High quality
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });
            
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`${resume.personal.name || 'Resume'}_PlacementPro.pdf`);
            showToast('PDF downloaded successfully!');
        } catch (err) {
            console.error('PDF error:', err);
            showToast('Failed to generate PDF.');
        } finally {
            setIsExporting(null);
        }
    };

    // Export DOCX
    const downloadDOCX = async () => {
        setIsExporting('docx');
        try {
            const isATS = resume.template === 'ats_pro';
            const accentText = "2563EB"; // Blue from image
            
            const children = [
                // Header
                new Paragraph({
                    text: resume.personal.name || 'Your Name',
                    heading: HeadingLevel.HEADING_1,
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 100 },
                }),
                new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                        new TextRun({ 
                            text: `${resume.personal.phone || ''}   ${resume.personal.email || ''}   ${resume.personal.linkedin ? 'LinkedIn' : ''}   ${resume.personal.github ? 'GitHub' : ''}   ${resume.personal.location || ''}`, 
                            size: 18 
                        }),
                    ],
                    spacing: { after: 200 },
                }),
            ];

            const sectionHeading = (text) => new Paragraph({
                children: [
                    new TextRun({ text: text.toUpperCase(), bold: true, color: isATS ? accentText : "000000", size: 22 }),
                ],
                border: {
                    bottom: { color: "000000", space: 1, style: "single", size: 6 },
                },
                spacing: { before: 200, after: 100 },
            });

            // Summary
            if (resume.personal.summary) {
                children.push(sectionHeading("Summary"));
                children.push(new Paragraph({ text: resume.personal.summary, spacing: { after: 200 } }));
            }

            // Education
            if (resume.education.length > 0) {
                children.push(sectionHeading("Education"));
                resume.education.forEach(edu => {
                    children.push(new Paragraph({
                        children: [
                            new TextRun({ text: edu.college, bold: true, size: 20 }),
                            new TextRun({ text: `\t${isATS ? `CGPA: ${edu.cgpa}/10` : edu.startYear + ' – ' + edu.endYear}`, bold: isATS, break: 0 }),
                        ],
                        tabStops: [{ type: "right", position: 9000 }],
                    }));
                    children.push(new Paragraph({
                        children: [
                            new TextRun({ text: `${edu.degree}${edu.branch ? ' – ' + edu.branch : ''}`, italic: isATS, size: 18 }),
                            new TextRun({ text: `\t${isATS ? edu.startYear + ' – ' + edu.endYear : ''}`, italic: isATS, break: 0 }),
                        ],
                        tabStops: [{ type: "right", position: 9000 }],
                        spacing: { after: 100 },
                    }));
                });
            }

            // Experience / Internship
            if (resume.experience.length > 0) {
                children.push(sectionHeading(isATS ? "Internship" : "Experience"));
                resume.experience.forEach(exp => {
                    children.push(new Paragraph({
                        children: [
                            new TextRun({ text: exp.company, bold: true, size: 20 }),
                            new TextRun({ text: `\t${exp.duration}`, bold: isATS, break: 0 }),
                        ],
                        tabStops: [{ type: "right", position: 9000 }],
                    }));
                    children.push(new Paragraph({
                        children: [
                            new TextRun({ text: exp.role, italic: isATS, bold: !isATS, size: 18 }),
                        ],
                        spacing: { after: 50 }
                    }));
                    (exp.bullets || []).forEach(bullet => {
                        if (bullet) {
                            children.push(new Paragraph({ 
                                text: bullet, 
                                bullet: { level: 0 },
                                spacing: { before: 40 } 
                            }));
                        }
                    });
                    children.push(new Paragraph({ text: "", spacing: { after: 100 } }));
                });
            }

            // Projects
            if (resume.projects.length > 0) {
                children.push(sectionHeading("Projects"));
                resume.projects.forEach(proj => {
                    children.push(new Paragraph({
                        children: [
                            new TextRun({ text: proj.title, bold: true, size: 20 }),
                            new TextRun({ text: `\tLink`, bold: true, color: accentText, break: 0 }),
                        ],
                        tabStops: [{ type: "right", position: 9000 }],
                    }));
                    if (isATS) {
                        children.push(new Paragraph({ text: proj.description.split('\n')[0], italic: true, size: 17 }));
                        if (proj.techStack) {
                            children.push(new Paragraph({ text: `• ${proj.techStack}`, size: 18 }));
                        }
                    } else {
                        children.push(new Paragraph({ text: proj.description, size: 18 }));
                    }
                    children.push(new Paragraph({ text: "", spacing: { after: 100 } }));
                });
            }

            // Achievements
            if (resume.certifications.length > 0) {
                children.push(sectionHeading(isATS ? "Achievements" : "Certifications"));
                resume.certifications.forEach(cert => {
                    children.push(new Paragraph({
                        text: `${cert.title}${cert.issuer ? ' – ' + cert.issuer : ''} ${cert.date ? '(' + cert.date + ')' : ''}`,
                        bullet: { level: 0 },
                    }));
                });
            }

            // Technical Skills
            if (resume.skills.length > 0) {
                children.push(sectionHeading(isATS ? "Technical Skills" : "Skills"));
                if (isATS) {
                    children.push(new Paragraph({
                        children: [
                            new TextRun({ text: "• Skills: ", bold: true }),
                            new TextRun({ text: resume.skills.join(', ') }),
                        ],
                    }));
                } else {
                    children.push(new Paragraph({ text: resume.skills.join(', ') }));
                }
            }

            const doc = new Document({
                sections: [{
                    properties: {},
                    children: children,
                }],
            });

            const blob = await Packer.toBlob(doc);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${resume.personal.name || 'Resume'}_PlacementPro.docx`;
            a.click();
            window.URL.revokeObjectURL(url);
            showToast('DOCX downloaded successfully!');
        } catch (err) {
            console.error('DOCX error:', err);
            showToast('Failed to generate DOCX.');
        } finally {
            setIsExporting(null);
        }
    };

    // AI features
    const aiSuggestBullets = async (expIdx) => {
        setAiLoading(`bullet-${expIdx}`);
        await new Promise(r => setTimeout(r, 1200));
        const role = resume.targetRole || 'Full Stack Developer';
        const suggestions = aiBulletSuggestions[role] || aiBulletSuggestions['Full Stack Developer'];
        setResume(r => {
            const exp = [...r.experience];
            exp[expIdx] = { ...exp[expIdx], bullets: [...(exp[expIdx].bullets || []), ...suggestions.slice(0, 2)] };
            return { ...r, experience: exp };
        });
        setAiLoading(null);
        showToast('AI bullet points added!');
    };

    const aiImproveSummary = async () => {
        setAiLoading('summary');
        await new Promise(r => setTimeout(r, 1000));
        const role = resume.targetRole || 'developer';
        const skills = resume.skills.slice(0, 3).join(', ') || 'modern technologies';
        const tmpl = aiSummarySuggestions[0].replace('{role}', role).replace('{skills}', skills);
        setField('personal', 'summary', tmpl);
        setAiLoading(null);
        showToast('Summary improved with AI!');
    };

    // Section drag reorder
    const handleDragStart = (idx) => setDragIdx(idx);
    const handleDragOver = (e, idx) => {
        e.preventDefault();
        if (dragIdx === null || dragIdx === idx) return;
        setResume(r => {
            const order = [...r.sectionOrder];
            const [moved] = order.splice(dragIdx, 1);
            order.splice(idx, 0, moved);
            return { ...r, sectionOrder: order };
        });
        setDragIdx(idx);
    };
    const handleDragEnd = () => setDragIdx(null);

    // Add/remove helpers
    const addEdu = () => setResume(r => ({ ...r, education: [...r.education, { id: Date.now(), college: '', degree: '', branch: '', cgpa: '', startYear: '', endYear: '' }] }));
    const removeEdu = (idx) => setResume(r => ({ ...r, education: r.education.filter((_, i) => i !== idx) }));
    const updateEdu = (idx, k, v) => setResume(r => ({ ...r, education: r.education.map((e, i) => i === idx ? { ...e, [k]: v } : e) }));

    const addSkill = (name) => {
        if (!name.trim() || resume.skills.includes(name)) return;
        setResume(r => ({ ...r, skills: [...r.skills, name] }));
    };
    const removeSkill = (idx) => setResume(r => ({ ...r, skills: r.skills.filter((_, i) => i !== idx) }));

    const addExp = () => setResume(r => ({ ...r, experience: [...r.experience, { id: Date.now(), company: '', role: '', duration: '', bullets: [''] }] }));
    const removeExp = (idx) => setResume(r => ({ ...r, experience: r.experience.filter((_, i) => i !== idx) }));
    const updateExp = (idx, k, v) => setResume(r => ({ ...r, experience: r.experience.map((e, i) => i === idx ? { ...e, [k]: v } : e) }));
    const updateBullet = (expIdx, bIdx, v) => setResume(r => {
        const exp = [...r.experience];
        const bullets = [...(exp[expIdx].bullets || [])];
        bullets[bIdx] = v;
        exp[expIdx] = { ...exp[expIdx], bullets };
        return { ...r, experience: exp };
    });
    const addBullet = (expIdx) => setResume(r => {
        const exp = [...r.experience]; exp[expIdx] = { ...exp[expIdx], bullets: [...(exp[expIdx].bullets || []), ''] }; return { ...r, experience: exp };
    });
    const removeBullet = (expIdx, bIdx) => setResume(r => {
        const exp = [...r.experience]; exp[expIdx] = { ...exp[expIdx], bullets: exp[expIdx].bullets.filter((_, i) => i !== bIdx) }; return { ...r, experience: exp };
    });

    const addProject = () => setResume(r => ({ ...r, projects: [...r.projects, { id: Date.now(), title: '', description: '', techStack: '', link: '' }] }));
    const removeProject = (idx) => setResume(r => ({ ...r, projects: r.projects.filter((_, i) => i !== idx) }));
    const updateProject = (idx, k, v) => setResume(r => ({ ...r, projects: r.projects.map((p, i) => i === idx ? { ...p, [k]: v } : p) }));

    const addCert = () => setResume(r => ({ ...r, certifications: [...r.certifications, { id: Date.now(), title: '', issuer: '', date: '' }] }));
    const removeCert = (idx) => setResume(r => ({ ...r, certifications: r.certifications.filter((_, i) => i !== idx) }));
    const updateCert = (idx, k, v) => setResume(r => ({ ...r, certifications: r.certifications.map((c, i) => i === idx ? { ...c, [k]: v } : c) }));

    // Missing sections indicator
    const missingSections = [];
    if (!resume.personal.name) missingSections.push('Name');
    if (!resume.personal.email) missingSections.push('Email');
    if (!resume.personal.summary) missingSections.push('Summary');
    if (resume.education.length === 0) missingSections.push('Education');
    if (resume.skills.length < 3) missingSections.push('Skills (min 3)');
    if (resume.experience.length === 0) missingSections.push('Experience');

    const renderStep = () => {
        switch (step) {
            case 0: return <StepPersonal resume={resume} setField={setField} aiImproveSummary={aiImproveSummary} aiLoading={aiLoading} />;
            case 1: return <StepEducation resume={resume} addEdu={addEdu} removeEdu={removeEdu} updateEdu={updateEdu} />;
            case 2: return <StepSkills resume={resume} addSkill={addSkill} removeSkill={removeSkill} />;
            case 3: return <StepExperience resume={resume} addExp={addExp} removeExp={removeExp} updateExp={updateExp}
                updateBullet={updateBullet} addBullet={addBullet} removeBullet={removeBullet}
                aiSuggestBullets={aiSuggestBullets} aiLoading={aiLoading} />;
            case 4: return <StepProjects resume={resume} addProject={addProject} removeProject={removeProject} updateProject={updateProject} />;
            case 5: return <StepCertifications resume={resume} addCert={addCert} removeCert={removeCert} updateCert={updateCert} />;
            case 6: return <StepReview resume={resume} atsScore={atsScore} missingSections={missingSections} wordCount={wordCount}
                sectionOrder={resume.sectionOrder} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}
                saveVersion={saveVersion} />;
            default: return null;
        }
    };

    return (
        <div className="h-[calc(100vh-80px)] flex flex-col">
            <AnimatePresence>{toast && <Toast message={toast} onClose={() => setToast(null)} />}</AnimatePresence>

            {/* Top Bar */}
            <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-100 shrink-0">
                <div className="flex items-center gap-4">
                    <h1 className="text-lg font-bold text-gray-800">Resume Builder</h1>
                    {/* Target Role */}
                    <select value={resume.targetRole} onChange={e => setResume(r => ({ ...r, targetRole: e.target.value }))}
                        className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white">
                        <option value="">🎯 Target Role</option>
                        {targetRoles.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <button onClick={importProfile} disabled={isImporting}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors disabled:opacity-50">
                        {isImporting ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                        Import from Profile
                    </button>
                </div>
                <div className="flex items-center gap-3">
                    {draftSavedAt && (
                        <span className="flex items-center gap-1 text-[11px] text-gray-400">
                            <Clock size={11} /> Draft saved {draftSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    )}
                    <button onClick={() => setShowVersions(!showVersions)}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-500 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <History size={13} /> Versions
                    </button>
                    <button onClick={downloadPDF} disabled={isExporting === 'pdf'}
                        className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-sm hover:shadow transition-all disabled:opacity-70">
                        {isExporting === 'pdf' ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                        PDF
                    </button>
                    <button onClick={downloadDOCX} disabled={isExporting === 'docx'}
                        className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50">
                        {isExporting === 'docx' ? <Loader2 size={13} className="animate-spin" /> : null}
                        DOCX
                    </button>
                    <button onClick={() => { navigator.clipboard?.writeText('https://placementpro.app/resume/alex-johnson'); showToast('Resume link copied!'); }}
                        className="p-2 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"><Share2 size={16} /></button>
                </div>
            </div>

            {/* Version History Panel */}
            <AnimatePresence>
                {showVersions && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        className="bg-gray-50 border-b border-gray-100 px-6 py-3 overflow-hidden shrink-0">
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-semibold text-gray-500">Version History:</span>
                            {versions.length === 0 && <span className="text-xs text-gray-400">No versions saved yet.</span>}
                            {versions.map((v, i) => (
                                <button key={i} onClick={() => restoreVersion(v)}
                                    className="px-3 py-1 text-xs font-medium bg-white rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
                                    {v.label} — {v.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* LEFT PANEL: Steps */}
                <div className="w-[520px] shrink-0 flex flex-col bg-gray-50/50 border-r border-gray-100">
                    {/* Step Nav */}
                    <div className="flex items-center gap-1 px-4 py-3 border-b border-gray-100 bg-white overflow-x-auto shrink-0">
                        {STEPS.map((s, i) => {
                            const Icon = stepIcons[i];
                            const active = step === i;
                            return (
                                <button key={s.id} onClick={() => setStep(i)}
                                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${active ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'}`}>
                                    <Icon size={14} />
                                    <span className="hidden xl:inline">{s.label}</span>
                                    <span className="xl:hidden">{s.num}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Progress Bar */}
                    <div className="px-4 py-2 bg-white border-b border-gray-100 shrink-0">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] font-semibold text-gray-500">Resume Completion</span>
                            <span className="text-[11px] font-bold text-indigo-600">{completion}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <motion.div animate={{ width: `${completion}%` }} transition={{ duration: 0.5 }}
                                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full" />
                        </div>
                    </div>

                    {/* Step Content */}
                    <div className="flex-1 overflow-y-auto px-5 py-4">
                        <AnimatePresence mode="wait">
                            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                                {renderStep()}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Step Navigation */}
                    <div className="flex items-center justify-between px-5 py-3 bg-white border-t border-gray-100 shrink-0">
                        <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${step === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 bg-gray-100 hover:bg-gray-200'}`}>
                            <ChevronLeft size={16} /> Back
                        </button>
                        <div className="flex items-center gap-1">
                            {STEPS.map((_, i) => (
                                <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i === step ? 'bg-indigo-600' : i < step ? 'bg-indigo-300' : 'bg-gray-200'}`} />
                            ))}
                        </div>
                        <button onClick={() => setStep(Math.min(STEPS.length - 1, step + 1))} disabled={step === STEPS.length - 1}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${step === STEPS.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm'}`}>
                            Next <ChevronRight size={16} />
                        </button>
                    </div>
                </div>

                {/* RIGHT PANEL: Preview */}
                <div className="flex-1 flex flex-col bg-gray-100/60 overflow-hidden">
                    {/* Template Toggle */}
                    <div className="flex items-center justify-between px-5 py-3 bg-white border-b border-gray-100 shrink-0">
                        <div className="flex items-center gap-2">
                            <Eye size={15} className="text-gray-400" />
                            <span className="text-xs font-semibold text-gray-500">Live Preview</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            {TEMPLATES.map(t => (
                                <button key={t.id} onClick={() => setResume(r => ({ ...r, template: t.id }))}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${resume.template === t.id ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'text-gray-500 hover:bg-gray-50 border border-transparent'}`}>
                                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.accent }} />
                                    {t.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* ATS + Stats Bar */}
                    <div className="flex items-center gap-4 px-5 py-2 bg-white border-b border-gray-100 shrink-0">
                        <div className="flex items-center gap-2">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${atsScore >= 70 ? 'bg-emerald-500' : atsScore >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}>
                                {atsScore}
                            </div>
                            <span className="text-[11px] font-medium text-gray-500">ATS Score</span>
                        </div>
                        <div className="w-px h-4 bg-gray-200" />
                        <span className="text-[11px] text-gray-500"><span className="font-semibold text-gray-700">{wordCount}</span> words</span>
                        <div className="w-px h-4 bg-gray-200" />
                        {missingSections.length > 0 && (
                            <div className="flex items-center gap-1 text-[11px] text-amber-600">
                                <AlertCircle size={12} />
                                <span>Missing: {missingSections.slice(0, 3).join(', ')}</span>
                            </div>
                        )}
                        {missingSections.length === 0 && <span className="text-[11px] text-emerald-600 font-medium">✓ All sections filled</span>}
                    </div>

                    {/* Preview Area */}
                    <div className="flex-1 overflow-y-auto flex justify-center p-6">
                        <div className="w-full max-w-[420px] relative">
                            <LivePreview resume={resume} templateId={resume.template} previewRef={resumeRef} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════════
   STEP SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════════ */

const StepPersonal = ({ resume, setField, aiImproveSummary, aiLoading }) => (
    <div className="space-y-4">
        <h3 className="text-sm font-bold text-gray-800">Personal Information</h3>
        <input value={resume.personal.name} onChange={e => setField('personal', 'name', e.target.value)}
            className={inputCls} placeholder="Full Name *" autoFocus />
        <div className="grid grid-cols-2 gap-3">
            <input value={resume.personal.email} onChange={e => setField('personal', 'email', e.target.value)} className={inputCls} placeholder="Email *" />
            <input value={resume.personal.phone} onChange={e => setField('personal', 'phone', e.target.value)} className={inputCls} placeholder="Phone" />
        </div>
        <input value={resume.personal.location} onChange={e => setField('personal', 'location', e.target.value)} className={inputCls} placeholder="Location" />
        <div className="grid grid-cols-2 gap-3">
            <input value={resume.personal.linkedin} onChange={e => setField('personal', 'linkedin', e.target.value)} className={inputCls} placeholder="LinkedIn URL" />
            <input value={resume.personal.github} onChange={e => setField('personal', 'github', e.target.value)} className={inputCls} placeholder="GitHub URL" />
        </div>
        <input value={resume.personal.portfolio} onChange={e => setField('personal', 'portfolio', e.target.value)} className={inputCls} placeholder="Portfolio URL" />
        <div className="relative">
            <textarea value={resume.personal.summary} onChange={e => setField('personal', 'summary', e.target.value)}
                className={`${inputCls} resize-none`} rows={4} placeholder="Professional Summary..." />
            <button onClick={aiImproveSummary} disabled={aiLoading === 'summary'}
                className="absolute top-2 right-2 flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold text-purple-600 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors border border-purple-200">
                {aiLoading === 'summary' ? <Loader2 size={11} className="animate-spin" /> : <Sparkles size={11} />}
                AI Improve
            </button>
            <div className="flex justify-between mt-1">
                <span className={`text-[11px] ${(resume.personal.summary?.length || 0) > 400 ? 'text-orange-500' : 'text-gray-400'}`}>{resume.personal.summary?.length || 0}/500</span>
            </div>
        </div>
    </div>
);

const StepEducation = ({ resume, addEdu, removeEdu, updateEdu }) => (
    <div className="space-y-4">
        <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800">Education</h3>
            <button onClick={addEdu} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
                <Plus size={14} /> Add
            </button>
        </div>
        {resume.education.length === 0 && <p className="text-sm text-gray-400 text-center py-8">No education added yet. Click "Add" to get started.</p>}
        {resume.education.map((edu, i) => (
            <motion.div key={edu.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl border border-gray-200 bg-white space-y-3 relative group">
                <button onClick={() => removeEdu(i)} className="absolute top-3 right-3 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                <input value={edu.college} onChange={e => updateEdu(i, 'college', e.target.value)} className={inputCls} placeholder="College / University *" />
                <div className="grid grid-cols-2 gap-3">
                    <input value={edu.degree} onChange={e => updateEdu(i, 'degree', e.target.value)} className={inputCls} placeholder="Degree *" />
                    <input value={edu.branch} onChange={e => updateEdu(i, 'branch', e.target.value)} className={inputCls} placeholder="Branch" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <input value={edu.cgpa} onChange={e => updateEdu(i, 'cgpa', e.target.value)} className={inputCls} placeholder="CGPA" />
                    <input value={edu.startYear} onChange={e => updateEdu(i, 'startYear', e.target.value)} className={inputCls} placeholder="Start Year" />
                    <input value={edu.endYear} onChange={e => updateEdu(i, 'endYear', e.target.value)} className={inputCls} placeholder="End Year" />
                </div>
            </motion.div>
        ))}
    </div>
);

const StepSkills = ({ resume, addSkill, removeSkill }) => {
    const [input, setInput] = useState('');
    const suggestions = ['JavaScript', 'Python', 'React', 'Node.js', 'TypeScript', 'Java', 'C++', 'SQL', 'MongoDB', 'Docker', 'AWS', 'Git', 'Tailwind CSS', 'GraphQL', 'Redis', 'Kubernetes', 'Firebase', 'Figma', 'Next.js', 'Express.js']
        .filter(s => s.toLowerCase().includes(input.toLowerCase()) && !resume.skills.includes(s));

    return (
        <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-800">Skills</h3>
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <input value={input} onChange={e => setInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { addSkill(input); setInput(''); } }}
                        className={inputCls} placeholder="Type a skill and press Enter..." />
                    {input && suggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-20 max-h-40 overflow-y-auto">
                            {suggestions.slice(0, 6).map(s => (
                                <button key={s} onClick={() => { addSkill(s); setInput(''); }}
                                    className="w-full text-left px-4 py-2 text-sm hover:bg-indigo-50 transition-colors text-gray-700">{s}</button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <div className="flex flex-wrap gap-2">
                {resume.skills.map((s, i) => (
                    <motion.span key={s} initial={{ scale: 0 }} animate={{ scale: 1 }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-100">
                        {s}
                        <button onClick={() => removeSkill(i)} className="text-indigo-400 hover:text-red-500 transition-colors"><X size={12} /></button>
                    </motion.span>
                ))}
            </div>
            {resume.skills.length < 3 && <p className="text-[11px] text-amber-500 flex items-center gap-1"><AlertCircle size={12} /> Add at least 3 skills for better ATS score</p>}
        </div>
    );
};

const StepExperience = ({ resume, addExp, removeExp, updateExp, updateBullet, addBullet, removeBullet, aiSuggestBullets, aiLoading }) => (
    <div className="space-y-4">
        <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800">Experience / Internships</h3>
            <button onClick={addExp} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
                <Plus size={14} /> Add
            </button>
        </div>
        {resume.experience.length === 0 && <p className="text-sm text-gray-400 text-center py-8">No experience added yet.</p>}
        {resume.experience.map((exp, i) => (
            <motion.div key={exp.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl border border-gray-200 bg-white space-y-3 relative group">
                <button onClick={() => removeExp(i)} className="absolute top-3 right-3 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                <div className="grid grid-cols-2 gap-3">
                    <input value={exp.company} onChange={e => updateExp(i, 'company', e.target.value)} className={inputCls} placeholder="Company *" />
                    <input value={exp.role} onChange={e => updateExp(i, 'role', e.target.value)} className={inputCls} placeholder="Role *" />
                </div>
                <input value={exp.duration} onChange={e => updateExp(i, 'duration', e.target.value)} className={inputCls} placeholder="Duration (e.g., Jun 2025 – Aug 2025)" />
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-500">Bullet Points</span>
                        <div className="flex gap-1.5">
                            <button onClick={() => aiSuggestBullets(i)} disabled={aiLoading === `bullet-${i}`}
                                className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-purple-600 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors border border-purple-200">
                                {aiLoading === `bullet-${i}` ? <Loader2 size={10} className="animate-spin" /> : <Sparkles size={10} />} AI Suggest
                            </button>
                            <button onClick={() => addBullet(i)} className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"><Plus size={14} /></button>
                        </div>
                    </div>
                    {(exp.bullets || []).map((b, j) => (
                        <div key={j} className="flex gap-2 items-start">
                            <span className="text-gray-300 mt-2.5 text-xs">•</span>
                            <input value={b} onChange={e => updateBullet(i, j, e.target.value)}
                                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 bg-gray-50" placeholder="Describe what you did..." />
                            <button onClick={() => removeBullet(i, j)} className="p-1 mt-1.5 text-gray-300 hover:text-red-500 transition-colors"><X size={14} /></button>
                        </div>
                    ))}
                </div>
            </motion.div>
        ))}
    </div>
);

const StepProjects = ({ resume, addProject, removeProject, updateProject }) => (
    <div className="space-y-4">
        <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800">Projects</h3>
            <button onClick={addProject} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
                <Plus size={14} /> Add
            </button>
        </div>
        {resume.projects.length === 0 && <p className="text-sm text-gray-400 text-center py-8">No projects added yet.</p>}
        {resume.projects.map((proj, i) => (
            <motion.div key={proj.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl border border-gray-200 bg-white space-y-3 relative group">
                <button onClick={() => removeProject(i)} className="absolute top-3 right-3 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                <input value={proj.title} onChange={e => updateProject(i, 'title', e.target.value)} className={inputCls} placeholder="Project Title *" />
                <textarea value={proj.description} onChange={e => updateProject(i, 'description', e.target.value)}
                    className={`${inputCls} resize-none`} rows={2} placeholder="Brief description..." />
                <div className="grid grid-cols-2 gap-3">
                    <input value={proj.techStack} onChange={e => updateProject(i, 'techStack', e.target.value)} className={inputCls} placeholder="Tech Stack" />
                    <input value={proj.link} onChange={e => updateProject(i, 'link', e.target.value)} className={inputCls} placeholder="GitHub / Link" />
                </div>
            </motion.div>
        ))}
    </div>
);

const StepCertifications = ({ resume, addCert, removeCert, updateCert }) => (
    <div className="space-y-4">
        <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800">Certifications & Achievements</h3>
            <button onClick={addCert} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
                <Plus size={14} /> Add
            </button>
        </div>
        {resume.certifications.length === 0 && <p className="text-sm text-gray-400 text-center py-8">No certifications added yet.</p>}
        {resume.certifications.map((cert, i) => (
            <motion.div key={cert.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl border border-gray-200 bg-white space-y-3 relative group">
                <button onClick={() => removeCert(i)} className="absolute top-3 right-3 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                <input value={cert.title} onChange={e => updateCert(i, 'title', e.target.value)} className={inputCls} placeholder="Certification Title *" />
                <div className="grid grid-cols-2 gap-3">
                    <input value={cert.issuer} onChange={e => updateCert(i, 'issuer', e.target.value)} className={inputCls} placeholder="Issuer" />
                    <input value={cert.date} onChange={e => updateCert(i, 'date', e.target.value)} className={inputCls} placeholder="Date" />
                </div>
            </motion.div>
        ))}
    </div>
);

const StepReview = ({ resume, atsScore, missingSections, wordCount, sectionOrder, onDragStart, onDragOver, onDragEnd, saveVersion }) => {
    const sectionLabels = { personal: '👤 Personal Info', education: '🎓 Education', skills: '⚡ Skills', experience: '💼 Experience', projects: '🚀 Projects', certifications: '🏆 Certifications' };
    const roleKeywords = resume.targetRole && atsKeywords[resume.targetRole] ? atsKeywords[resume.targetRole] : [];
    const text = JSON.stringify(resume).toLowerCase();
    const matched = roleKeywords.filter(k => text.includes(k.toLowerCase()));
    const missing = roleKeywords.filter(k => !text.includes(k.toLowerCase()));

    return (
        <div className="space-y-5">
            <h3 className="text-sm font-bold text-gray-800">Review & Download</h3>

            {/* ATS Score Card */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-gray-800">ATS Score</span>
                    <span className={`text-2xl font-bold ${atsScore >= 70 ? 'text-emerald-600' : atsScore >= 40 ? 'text-amber-600' : 'text-red-600'}`}>{atsScore}/100</span>
                </div>
                <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                    <motion.div animate={{ width: `${atsScore}%` }} transition={{ duration: 0.8 }}
                        className={`h-full rounded-full ${atsScore >= 70 ? 'bg-emerald-500' : atsScore >= 40 ? 'bg-amber-500' : 'bg-red-500'}`} />
                </div>
                <p className="text-[11px] text-gray-500 mt-2">{wordCount} words • {atsScore >= 70 ? 'Great ATS compatibility!' : 'Add more content to boost your score.'}</p>
            </div>

            {/* Keyword Match */}
            {roleKeywords.length > 0 && (
                <div className="p-4 rounded-xl border border-gray-200 bg-white">
                    <h4 className="text-xs font-bold text-gray-700 mb-2">🎯 Keyword Optimization — {resume.targetRole}</h4>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                        {matched.map(k => <span key={k} className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-medium border border-emerald-200">✓ {k}</span>)}
                        {missing.map(k => <span key={k} className="px-2 py-0.5 bg-red-50 text-red-600 rounded text-[10px] font-medium border border-red-200">✗ {k}</span>)}
                    </div>
                    <p className="text-[10px] text-gray-500">{matched.length}/{roleKeywords.length} keywords matched</p>
                </div>
            )}

            {/* Missing Sections */}
            {missingSections.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                    <p className="text-xs font-semibold text-amber-700 mb-1">⚠️ Missing Sections</p>
                    <p className="text-[11px] text-amber-600">{missingSections.join(', ')}</p>
                </div>
            )}

            {/* Section Order (Drag & Drop) */}
            <div className="p-4 rounded-xl border border-gray-200 bg-white">
                <h4 className="text-xs font-bold text-gray-700 mb-3">📋 Section Order (drag to reorder)</h4>
                <div className="space-y-1.5">
                    {sectionOrder.map((sId, idx) => (
                        <div key={sId} draggable onDragStart={() => onDragStart(idx)} onDragOver={e => onDragOver(e, idx)} onDragEnd={onDragEnd}
                            className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-100 cursor-grab hover:bg-indigo-50 hover:border-indigo-200 transition-colors text-sm text-gray-700">
                            <GripVertical size={14} className="text-gray-300" />
                            <span>{sectionLabels[sId] || sId}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
                <button onClick={saveVersion}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">
                    <History size={15} /> Save Version
                </button>
            </div>
        </div>
    );
};

export default ResumeBuilder;
