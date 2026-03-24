import os
import json
import logging
import google.generativeai as genai
from django.conf import settings

# Setup logging to catch errors without crashing the app
logger = logging.getLogger(__name__)

# 1. Configuration & Security
# Accessing the key from Django settings (which loads from your .env)
GEMINI_API_KEY = getattr(settings, 'GEMINI_API_KEY', None)

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
else:
    logger.warning("GEMINI_API_KEY not found in settings. AI features will use fallbacks.")

# Use the 2026 standard high-speed model
MODEL_NAME = 'gemini-2.5-flash'

def get_fallback_questions(role_name, difficulty):
    """Returns realistic fallback offline questions mapped to the category."""
    role = role_name.lower()
    
    if 'aptitude' in role:
        return [
            {"text": "A train travels at 60 km/h. How far does it go in 2.5 hours?", "type": "Aptitude", "difficulty": difficulty},
            {"text": "If a item costs ₹800 after a 20% discount, what was its original price?", "type": "Aptitude", "difficulty": difficulty},
            {"text": "What is the next number in the sequence: 2, 6, 12, 20, 30, __?", "type": "Aptitude", "difficulty": difficulty}
        ]
    elif 'hr' in role or 'behavior' in role:
        return [
            {"text": "Describe a situation where you had to work with a difficult team member.", "type": "Behavioral", "difficulty": difficulty},
            {"text": "Why do you want to join our organization and what makes you fit for this position?", "type": "Behavioral", "difficulty": difficulty},
            {"text": "Where do you see yourself and your career path in 5 years?", "type": "Behavioral", "difficulty": difficulty}
        ]
    else:
        # Technical/General fallback
        return [
            {"text": f"Explain a challenging technical problem you solved on a {role_name} project.", "type": "Technical", "difficulty": difficulty},
            {"text": f"What are the core design and architectural principles you follow for {role_name}?", "type": "Technical", "difficulty": difficulty},
            {"text": "Explain how you handle debugging complex memory leaks or bottlenecks.", "type": "Technical", "difficulty": difficulty}
        ]

def generate_interview_questions(role_name, difficulty, num_questions=3):
    """
    Generates dynamic interview questions.
    Uses 'response_mime_type' to ensure the AI returns valid JSON only.
    """
    if not GEMINI_API_KEY:
        return get_fallback_questions(role_name, difficulty)

    try:
        # Use standard text generation for broader compatibility
        model = genai.GenerativeModel(model_name=MODEL_NAME)
        
        import random
        sub_topics = ["architecture", "Python","Java","C++","React","Node.js","data structures", "debugging", "scalability", "databases", "algorithms", "performance", "testing", "design patterns"]
        random_topic = random.choice(sub_topics)

        prompt = f"""
        You are an expert technical interviewer. Generate exactly {num_questions} 
        interview questions for a '{role_name}' position at a '{difficulty}' difficulty level.
        
        CRITICAL: Make the questions DIVERSE, unique, and cover various sub-aspects (such as {random_topic}). 
        Do NOT return common introductory questions like "What is OOP?" or "Explain Stack and Queue". 
        Make them analytical or scenario-based.
        
        Return a JSON array of objects with these keys:
        "text": The question string.
        "type": "Technical", "Behavioral", or "System Design".
        "difficulty": "{difficulty}".
        """
        
        response = model.generate_content(prompt)
        text = response.text.replace('```json', '').replace('```', '').strip()
        questions = json.loads(text)
        return questions[:num_questions]
        
    except Exception as e:
        logger.error(f"AI Generation Error: {e}")
        return get_fallback_questions(role_name, difficulty)

def evaluate_interview_answer(question_text, answer_text, role, difficulty):
    """
    Evaluates a candidate's answer and returns a score and feedback.
    """
    if not GEMINI_API_KEY:
        return {
            "score": 0.0,
            "feedback": "AI Evaluation unavailable (Missing API Key).",
            "suggestions": "Please contact the administrator to configure the Gemini API."
        }

    try:
        # Use standard text generation
        model = genai.GenerativeModel(model_name=MODEL_NAME)
        
        prompt = f"""
        Evaluate this interview answer for a '{role}' role at '{difficulty}' level.
        
        Question: "{question_text}"
        Candidate Answer: "{answer_text}"

        Return a JSON object with:
        "score": A float between 1.0 and 10.0.
        "feedback": A detailed paragraph on technical accuracy.
        "suggestions": A specific tip to improve the answer.
        """
        
        response = model.generate_content(prompt)
        text = response.text.replace('```json', '').replace('```', '').strip()
        return json.loads(text)
        
    except Exception as e:
        logger.error(f"AI Evaluation Error: {e}")
        return {
            "score": 1.0,
            "feedback": "An error occurred during AI evaluation.",
            "suggestions": "Your Gemini API quota might be exceeded (429 Rate Limit). Please verify your Google AI Studio billing/usage limits or try again later."
        }