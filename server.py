"""
EduSolve Backend Server
Handles PDF processing and AI-powered question answering using RAG Engine
"""

import os
import logging
from dotenv import load_dotenv
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
import openai
from rag_engine import process_pdf, generate_answer

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Configuration
UPLOAD_FOLDER = 'uploads'
VECTORSTORE_FOLDER = 'vectorstore'
ALLOWED_EXTENSIONS = {'pdf'}

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Ensure directories exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(VECTORSTORE_FOLDER, exist_ok=True)


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route('/')
def dashboard():
    return "EduSolve Dashboard - API Server Running"


# ===============================
# Health Check
# ===============================
@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "message": "EduSolve API is running"})


# ===============================
# Upload Syllabus (PDF)
# ===============================
@app.route('/upload_file', methods=['POST'])
def upload_file():
    """
    Upload and process a PDF syllabus file.
    Expected form data:
    - file: PDF file
    - subject: Subject name for storage
    - apiKey: Optional API key from frontend
    """
    if 'file' not in request.files:
        return jsonify({
            "success": False, 
            "error": "No file provided. Please select a PDF file to upload."
        }), 400
    
    file = request.files['file']
    subject = request.form.get('subject', 'general')
    api_key = request.form.get('apiKey', '')
    
    if file.filename == '':
        return jsonify({
            "success": False, 
            "error": "No file selected. Please select a PDF file."
        }), 400
    
    if not allowed_file(file.filename):
        return jsonify({
            "success": False, 
            "error": "Only PDF files are allowed. Please upload a .pdf file."
        }), 400
    
    # Check if API key is available
    if not api_key and not os.getenv('OPENROUTER_API_KEY'):
        return jsonify({
            "success": False,
            "error": "OpenAI API key not configured. Please enter your API key in the settings panel before uploading a syllabus."
        }), 400
    
    # Set API key if provided from frontend
    if api_key:
        os.environ['OPENROUTER_API_KEY'] = api_key
        logger.info("Using API key from frontend")
    
    try:
        # Save uploaded file
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        logger.info(f"File saved to: {filepath}")
        
        # Process PDF using rag_engine
        process_pdf(filepath, subject)
        
        # Clean up uploaded file
        os.remove(filepath)
        
        return jsonify({
            "success": True,
            "message": "PDF processed successfully! Your syllabus is now ready for Q&A.",
            "subject": subject
        })
        
    except Exception as e:
        error_message = str(e)
        logger.error(f"Error processing PDF: {error_message}")
        
        # Provide more user-friendly error messages
        if "API Configuration Error" in error_message or "API key" in error_message.lower():
            user_message = "OpenAI API key is invalid or not configured. Please check your API key in the settings."
        elif "PDF" in error_message:
            user_message = "Failed to read the PDF file. Please ensure it's a valid PDF."
        else:
            user_message = f"Error processing file: {error_message}"
        
        return jsonify({
            "success": False, 
            "error": user_message
        }), 500


# ===============================
# Ask Doubt
# ===============================
@app.route('/ask_doubt', methods=['POST'])
def ask_doubt():
    """
    Generate an answer to a question using the RAG engine.
    Expected JSON body:
    - question: User's question
    - subject: Subject to search in
    - mode: Learning mode (Beginner, Exam, Advanced, intermediate)
    - apiKey: Optional API key from frontend
    """
    data = request.get_json()
    
    question = data.get('question')
    subject = data.get('subject', 'general')
    mode = data.get('mode', 'intermediate')
    api_key = data.get('apiKey', '')
    
    if not question:
        return jsonify({
            "success": False, 
            "error": "No question provided. Please enter a question."
        }), 400
    
    # Check if API key is available
    if not api_key and not os.getenv('OPENROUTER_API_KEY'):
        return jsonify({
            "success": False,
            "error": "OpenAI API key not configured. Please enter your API key in the settings."
        }), 400
    
    # Set API key if provided from frontend
    if api_key:
        os.environ['OPENROUTER_API_KEY'] = api_key
        logger.info("Using API key from frontend")
    
    try:
        # Generate answer using rag_engine
        answer, confidence, source = generate_answer(question, subject, mode)
        
        return jsonify({
            "success": True,
            "answer": answer,
            "confidence": confidence,
            "source": source
        })
        
    except Exception as e:
        error_message = str(e)
        logger.error(f"Error generating answer: {error_message}")
        
        return jsonify({
            "success": False,
            "answer": f"Error: {error_message}",
            "confidence": 20,
            "source": "System Error"
        }), 500


# ===============================
# Get Subjects (for compatibility)
# ===============================
@app.route('/api/subjects', methods=['GET'])
def get_subjects():
    """Get list of available subjects with vectorstores"""
    subjects = []
    
    if os.path.exists(VECTORSTORE_FOLDER):
        for item in os.listdir(VECTORSTORE_FOLDER):
            item_path = os.path.join(VECTORSTORE_FOLDER, item)
            if os.path.isdir(item_path) and os.listdir(item_path):
                subjects.append({
                    "id": item,
                    "name": item.title(),
                    "hasSyllabus": True
                })
    
    return jsonify({"subjects": subjects})


if __name__ == '__main__':
    print("=" * 50)
    print("🚀 EduSolve Backend Server")
    print("=" * 50)
    print("Server running at: http://localhost:5000")
    print("API Endpoints:")
    print("  - GET  /api/health     - Health check")
    print("  - POST /upload_file   - Upload PDF syllabus")
    print("  - POST /ask_doubt     - Ask a question")
    print("  - GET  /api/subjects  - List subjects")
    print("=" * 50)
    app.run(debug=True, port=5000)
