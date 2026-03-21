import { motion } from 'framer-motion';
import { TEMPLATES } from './ResumeUtils';

const LivePreview = ({ resume, templateId }) => {
    const template = TEMPLATES.find(t => t.id === templateId) || TEMPLATES[0];
    const accent = template.accent;
    const isSerif = template.font.includes('Georgia');
    const isCreative = templateId === 'creative';
    const isMinimal = templateId === 'minimal';
    const p = resume.personal;

    const sectionTitle = (text) => {
        if (isCreative) return (
            <div className="mb-2 mt-4 first:mt-0">
                <h3 style={{ color: accent, fontFamily: template.font }} className="text-[11px] font-bold uppercase tracking-[2px]">{text}</h3>
                <div className="h-[2px] mt-1 rounded-full" style={{ background: `linear-gradient(90deg, ${accent}, transparent)`, width: '60px' }} />
            </div>
        );
        if (isMinimal) return (
            <div className="mb-2 mt-4 first:mt-0 border-b border-gray-300 pb-1">
                <h3 className="text-[11px] font-bold uppercase tracking-[1.5px] text-gray-700">{text}</h3>
            </div>
        );
        return (
            <div className="mb-2 mt-4 first:mt-0">
                <h3 style={{ color: accent, fontFamily: template.font }} className={`text-[11px] font-bold uppercase tracking-[1.5px] ${isSerif ? '' : ''}`}>{text}</h3>
                <div className="h-[1.5px] mt-0.5" style={{ backgroundColor: accent, opacity: 0.3 }} />
            </div>
        );
    };

    const ordered = (resume.sectionOrder || ['personal', 'education', 'skills', 'experience', 'projects', 'certifications'])
        .filter(s => s !== 'personal');

    const renderSection = (sectionId) => {
        switch (sectionId) {
            case 'education':
                if (resume.education.length === 0) return null;
                return (
                    <div key="education">
                        {sectionTitle('Education')}
                        {resume.education.map((edu, i) => (
                            <div key={i} className="mb-1.5">
                                <div className="flex justify-between items-baseline">
                                    <span className="text-[10px] font-bold text-gray-800">{edu.college || 'University Name'}</span>
                                    <span className="text-[8px] text-gray-500">{edu.startYear} – {edu.endYear}</span>
                                </div>
                                <div className="text-[9px] text-gray-600">{edu.degree} {edu.branch ? `in ${edu.branch}` : ''} {edu.cgpa ? `• CGPA: ${edu.cgpa}` : ''}</div>
                            </div>
                        ))}
                    </div>
                );
            case 'skills':
                if (resume.skills.length === 0) return null;
                return (
                    <div key="skills">
                        {sectionTitle('Skills')}
                        <div className="flex flex-wrap gap-1">
                            {resume.skills.map((s, i) => (
                                <span key={i} className="px-1.5 py-0.5 rounded text-[8px] font-medium"
                                    style={{ backgroundColor: `${accent}12`, color: accent, border: `1px solid ${accent}25` }}>{s}</span>
                            ))}
                        </div>
                    </div>
                );
            case 'experience':
                if (resume.experience.length === 0) return null;
                return (
                    <div key="experience">
                        {sectionTitle('Experience')}
                        {resume.experience.map((exp, i) => (
                            <div key={i} className="mb-2">
                                <div className="flex justify-between items-baseline">
                                    <span className="text-[10px] font-bold text-gray-800">{exp.role || 'Role'}</span>
                                    <span className="text-[8px] text-gray-500">{exp.duration}</span>
                                </div>
                                <div className="text-[9px] font-medium" style={{ color: accent }}>{exp.company || 'Company'}</div>
                                {exp.bullets && exp.bullets.length > 0 && (
                                    <ul className="mt-0.5 space-y-0.5">
                                        {exp.bullets.map((b, j) => b && (
                                            <li key={j} className="text-[8.5px] text-gray-600 flex gap-1">
                                                <span style={{ color: accent }} className="mt-0.5">•</span>
                                                <span>{b}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                );
            case 'projects':
                if (resume.projects.length === 0) return null;
                return (
                    <div key="projects">
                        {sectionTitle('Projects')}
                        {resume.projects.map((proj, i) => (
                            <div key={i} className="mb-1.5">
                                <div className="flex justify-between items-baseline">
                                    <span className="text-[10px] font-bold text-gray-800">{proj.title || 'Project'}</span>
                                    {proj.link && <span className="text-[7px] text-gray-400 truncate max-w-[100px]">{proj.link}</span>}
                                </div>
                                <div className="text-[8.5px] text-gray-600">{proj.description}</div>
                                {proj.techStack && <div className="text-[8px] font-medium mt-0.5" style={{ color: accent }}>Tech: {proj.techStack}</div>}
                            </div>
                        ))}
                    </div>
                );
            case 'certifications':
                if (resume.certifications.length === 0) return null;
                return (
                    <div key="certifications">
                        {sectionTitle('Certifications')}
                        {resume.certifications.map((c, i) => (
                            <div key={i} className="flex justify-between items-baseline mb-0.5">
                                <span className="text-[9px] text-gray-700 font-medium">{c.title}</span>
                                <span className="text-[8px] text-gray-500">{c.issuer} • {c.date}</span>
                            </div>
                        ))}
                    </div>
                );
            default: return null;
        }
    };

    return (
        <motion.div layout className="bg-white shadow-xl rounded-lg overflow-hidden border border-gray-200"
            style={{ width: '100%', aspectRatio: '210/297', fontFamily: template.font, fontSize: '10px' }}>
            <div className="p-5 h-full overflow-y-auto" style={{ lineHeight: 1.5 }}>
                {/* Header */}
                {isCreative ? (
                    <div className="text-center pb-3 mb-1" style={{ borderBottom: `2px solid ${accent}` }}>
                        <h1 className="text-[16px] font-bold text-gray-900 tracking-wide">{p.name || 'Your Name'}</h1>
                        <div className="flex items-center justify-center gap-2 mt-1 text-[8px] text-gray-500 flex-wrap">
                            {p.email && <span>{p.email}</span>}
                            {p.phone && <><span>•</span><span>{p.phone}</span></>}
                            {p.location && <><span>•</span><span>{p.location}</span></>}
                        </div>
                        <div className="flex items-center justify-center gap-2 mt-0.5 text-[8px] flex-wrap" style={{ color: accent }}>
                            {p.linkedin && <span>{p.linkedin}</span>}
                            {p.github && <><span>|</span><span>{p.github}</span></>}
                            {p.portfolio && <><span>|</span><span>{p.portfolio}</span></>}
                        </div>
                    </div>
                ) : (
                    <div className={`pb-3 mb-1 ${isMinimal ? 'border-b-2 border-gray-800' : ''}`} style={!isMinimal ? { borderBottom: `2px solid ${accent}` } : {}}>
                        <h1 className="text-[16px] font-bold text-gray-900"
                            style={isSerif ? { fontFamily: template.font, letterSpacing: '0.5px' } : {}}>{p.name || 'Your Name'}</h1>
                        <div className="flex items-center gap-2 mt-0.5 text-[8px] text-gray-500 flex-wrap">
                            {p.email && <span>{p.email}</span>}
                            {p.phone && <><span>|</span><span>{p.phone}</span></>}
                            {p.location && <><span>|</span><span>{p.location}</span></>}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[8px] flex-wrap" style={{ color: accent }}>
                            {p.linkedin && <span>{p.linkedin}</span>}
                            {p.github && <><span>|</span><span>{p.github}</span></>}
                        </div>
                    </div>
                )}

                {/* Summary */}
                {p.summary && (
                    <div>
                        {sectionTitle('Summary')}
                        <p className="text-[8.5px] text-gray-600 leading-relaxed">{p.summary}</p>
                    </div>
                )}

                {/* Ordered sections */}
                {ordered.map(sId => renderSection(sId))}
            </div>

            {/* Page break indicator */}
            <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-gray-100/50 to-transparent pointer-events-none flex items-end justify-center pb-1">
                <span className="text-[7px] text-gray-400 font-medium">Page 1</span>
            </div>
        </motion.div>
    );
};

export default LivePreview;
