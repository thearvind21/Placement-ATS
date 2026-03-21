import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from io import BytesIO
from pdfminer.high_level import extract_text as pdf_extract
import docx
import nltk
import logging

try:
    nltk.download('punkt', quiet=True)
    nltk.download('punkt_tab', quiet=True)
    nltk.download('stopwords', quiet=True)
except Exception as e:
    logging.warning(f"Could not download NLTK data: {e}")

def extract_text_from_pdf(file_path):
    try:
        return pdf_extract(file_path)
    except Exception as e:
        return ""

def extract_text_from_docx(file_path):
    try:
        doc = docx.Document(file_path)
        fullText = []
        for para in doc.paragraphs:
            fullText.append(para.text)
        return '\n'.join(fullText)
    except Exception:
        return ""

def preprocess_text(text):
    text = text.lower()
    text = re.sub(r'[^a-zA-Z\s]', ' ', text)
    tokens = word_tokenize(text)
    try:
        stop_words = set(stopwords.words('english'))
        tokens = [word for word in tokens if word not in stop_words]
    except LookupError:
        pass
    return " ".join(tokens)

import google.generativeai as genai
import json
from django.conf import settings

# Setup logging
logger = logging.getLogger(__name__)

# Load API Key from Django settings
GEMINI_API_KEY = getattr(settings, 'GEMINI_API_KEY', None)
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

MODEL_NAME = 'gemini-2.5-flash'

def _get_verdict(score: float) -> str:
    if score >= 75:
        return "Excellent Match"
    elif score >= 50:
        return "Good Match"
    elif score >= 30:
        return "Partial Match"
    else:
        return "Poor Match"

if not GEMINI_API_KEY:
    logger.error("GEMINI_API_KEY is missing or empty in Django settings!")
else:
    logger.info(f"Gemini configured with key ending: ...{GEMINI_API_KEY[-4:]}")

def analyze_resume(resume_text, job_description):
    """
    Analyzes resume relevance against a Job Description using Gemini AI.
    Falls back to TF-IDF cosine similarity if AI is unavailable.
    """
    pre_resume = preprocess_text(resume_text)
    pre_job = preprocess_text(job_description)
    
    if not pre_resume or not pre_job:
        return {
            "score": 0, 
            "missing_keywords": [], 
            "suggestions": ["Empty text provided. Please upload a valid document file."],
            "verdict": "Poor Match"
        }

    # --- 1. Try Gemini AI Evaluation ---
    if GEMINI_API_KEY:
        try:
            model = genai.GenerativeModel(model_name=MODEL_NAME)
            prompt = f"""
You are a strict ATS (Applicant Tracking System) evaluator.
Analyze the resume against the job description below.

Job Description:
{job_description}

Resume:
{resume_text}

Respond ONLY with a raw JSON object. 
No markdown. No explanation. No code blocks. No extra text whatsoever.
Use exactly this structure:
{{
  "score": <number 0-100 representing keyword and skills match percentage>,
  "missing_keywords": [<up to 10 specific technical skills, tools, frameworks, certifications from the JD that are absent in the resume. NEVER include common English words like "required", "majority", "earn", "learn", "work", "good">],
  "suggestions": [<3 to 5 specific actionable improvements the candidate should make to their resume to pass ATS for this exact job role>],
  "verdict": "<one of: Excellent Match, Good Match, Partial Match, Poor Match>"
}}
"""
            response = model.generate_content(prompt)
            raw = response.text.strip()
            
            # Log raw response for debugging
            logger.info(f"Gemini raw response: {raw[:500]}")
            
            # Strip markdown code fences if present
            raw = re.sub(r'^```json\s*|^```\s*|```\s*$', '', raw, flags=re.MULTILINE).strip()
            data = json.loads(raw)
            
            score = float(data.get("score", 0))
            missing = data.get("missing_keywords", [])
            suggestions = data.get("suggestions", [])
            verdict = data.get("verdict", _get_verdict(score))
            
            # Validate missing_keywords — reject common words
            FILLER_WORDS = {
                "majority", "earn", "learn", "assigned", "required", "skill", "skills",
                "technologies", "programming", "work", "good", "well", "able",
                "must", "will", "also", "with", "have", "been", "from", "that",
                "this", "they", "their", "would", "could", "should", "tasks",
                "experience", "knowledge", "using", "years", "team", "strong",
                "solutions", "programs", "vision", "certifications", "management", 
                "ability", "requirements", "business", "excellent", "written", "verbal"
            }
            missing = [
                k for k in missing 
                if isinstance(k, str) and len(k) >= 3 and k.lower() not in FILLER_WORDS
            ]
            
            return {
                "score": score,
                "missing_keywords": missing,
                "suggestions": suggestions if isinstance(suggestions, list) else [suggestions],
                "verdict": verdict
            }
        except json.JSONDecodeError as e:
            logger.error(f"Gemini JSON parse failed: {e}. Raw: {raw[:300]}")
        except Exception as e:
            logger.error(f"Gemini API call failed: {type(e).__name__}: {e}")

    # --- 2. Fallback Standard TF-IDF Matching ---
    try:
        job_words = set(pre_job.split())
        resume_words = set(pre_resume.split())
        
        # Calculate safer overlap proportion for score fallback 
        overlap = job_words.intersection(resume_words)
        if len(job_words) > 0:
            score = round((len(overlap) / len(job_words)) * 100, 2)
        else:
            score = 0
    except Exception:
        score = 0
    
    FILLER_WORDS = {
        "majority", "earn", "learn", "assigned", "required", "skill", "skills",
        "technologies", "programming", "work", "good", "well", "able",
        "must", "will", "also", "with", "have", "been", "from", "that",
        "this", "they", "their", "would", "could", "should", "tasks",
        "experience", "knowledge", "using", "years", "team", "strong",
        "solutions", "programs", "vision", "certifications", "management", 
        "ability", "requirements", "business", "excellent", "written", "verbal"
    }
    
    job_words = set(pre_job.split())
    resume_words = set(pre_resume.split())
    missing = [
        w for w in (job_words - resume_words)
        if len(w) >= 3 and w not in FILLER_WORDS
    ][:10]
    
    verdict = _get_verdict(score)
    
    suggestions_list = (
        [f"Add these missing keywords to your resume: {', '.join(missing[:5])}.",
         "Tailor your resume summary to match the job title.",
         "Ensure your skills section lists tools mentioned in the job description."]
        if missing else
        ["Your resume terms align well with the job description.",
         "Consider quantifying your achievements with numbers and metrics.",
         "Ensure your resume format is ATS-friendly (no tables or columns)."]
    )
    
    return {
        "score": score,
        "missing_keywords": missing,
        "suggestions": suggestions_list,
        "verdict": verdict
    }
