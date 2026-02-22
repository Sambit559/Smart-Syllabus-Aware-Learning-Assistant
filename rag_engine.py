"""
RAG Engine for EduSolve
Handles PDF processing and answer generation using LangChain
"""

import os
from dotenv import load_dotenv
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

# Lazy imports to avoid initialization errors when no API key
embeddings = None
llm = None


def get_embeddings():
    global embeddings
    if embeddings is None:
        from langchain_openai import OpenAIEmbeddings
        
        # Check if API key is available
        api_key = os.getenv('OPENROUTER_API_KEY', '')
        if not api_key:
            raise ValueError("OpenAI API key not found. Please set OPENROUTER_API_KEY in .env file or configure it in the frontend.")
        
        # Check if using Azure OpenAI (key starts with sk-proj-)
        if api_key.startswith('sk-proj-'):
            # Azure OpenAI configuration
            embeddings = OpenAIEmbeddings(
                model="text-embedding-3-small",
                azure_endpoint=os.getenv('AZURE_OPENAI_ENDPOINT', ''),
                azure_deployment=os.getenv('AZURE_EMBEDDING_DEPLOYMENT', 'text-embedding-3-small'),
                api_key=api_key,
                api_version=os.getenv('AZURE_OPENAI_API_VERSION', '2024-02-01')
            )
        else:
            embeddings = OpenAIEmbeddings()
    return embeddings


def get_llm():
    global llm
    if llm is None:
        from langchain_openai import ChatOpenAI
        
        # Check if API key is available
        api_key = os.getenv('OPENROUTER_API_KEY', '')
        if not api_key:
            raise ValueError("OpenAI API key not found. Please set OPENROUTER_API_KEY in .env file or configure it in the frontend.")
        
        # Check if using Azure OpenAI (key starts with sk-proj-)
        if api_key.startswith('sk-proj-'):
            # Azure OpenAI configuration
            llm = ChatOpenAI(
                temperature=0,
                model=os.getenv('AZURE_OPENAI_DEPLOYMENT', 'gpt-4o-mini'),
                azure_endpoint=os.getenv('AZURE_OPENAI_ENDPOINT', ''),
                azure_deployment=os.getenv('AZURE_OPENAI_DEPLOYMENT', 'gpt-4o-mini'),
                api_key=api_key,
                api_version=os.getenv('AZURE_OPENAI_API_VERSION', '2024-02-01')
            )
        else:
            llm = ChatOpenAI(temperature=0)
    return llm


# ===============================
# 1️⃣ Process PDF and create vectorstore
# ===============================
def process_pdf(filepath, subject):
    """
    Process a PDF file and create a FAISS vectorstore for it.
    
    Args:
        filepath: Path to the PDF file
        subject: Subject name for storing the vectorstore
    
    Returns:
        bool: True if successful
    """
    from langchain_community.document_loaders import PyPDFLoader
    from langchain_text_splitters import RecursiveCharacterTextSplitter
    from langchain_community.vectorstores import FAISS
    
    try:
        logger.info(f"Loading PDF from: {filepath}")
        loader = PyPDFLoader(filepath)
        pages = loader.load()
        logger.info(f"Loaded {len(pages)} pages from PDF")

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=800,
            chunk_overlap=100
        )

        docs = splitter.split_documents(pages)
        logger.info(f"Split into {len(docs)} document chunks")

        # Get embeddings - this will fail if no API key
        logger.info("Creating embeddings...")
        embeddings = get_embeddings()
        
        vector_db = FAISS.from_documents(docs, embeddings)
        logger.info("Vector database created successfully")

        save_path = f"vectorstore/{subject}"
        os.makedirs(save_path, exist_ok=True)
        vector_db.save_local(save_path)
        logger.info(f"Vectorstore saved to: {save_path}")

        return True
        
    except ValueError as e:
        # Re-raise API key errors with clearer message
        logger.error(f"API Key Error: {str(e)}")
        raise Exception(f"API Configuration Error: {str(e)}. Please ensure you have a valid OpenAI API key configured.")
    except Exception as e:
        logger.error(f"Error processing PDF: {str(e)}")
        raise Exception(f"Failed to process PDF: {str(e)}")


# ===============================
# 2️⃣ Generate Answer
# ===============================
def generate_answer(question, subject, mode):
    """
    Generate an answer to a question using the vectorstore context.
    
    Args:
        question: The user's question
        subject: The subject to search in
        mode: Learning mode (Beginner, Exam, Advanced, intermediate)
    
    Returns:
        tuple: (answer, confidence, source)
    """
    from langchain_community.vectorstores import FAISS
    
    try:
        db_path = f"vectorstore/{subject}"
        
        # Check if vectorstore exists
        if not os.path.exists(db_path):
            return (
                "No syllabus has been uploaded for this subject yet. Please upload a PDF syllabus first.",
                20,
                "No syllabus uploaded"
            )
        
        # Check if vectorstore has any files
        if not os.listdir(db_path):
            return (
                "No syllabus has been uploaded for this subject yet. Please upload a PDF syllabus first.",
                20,
                "Empty vectorstore"
            )
        
        vector_db = FAISS.load_local(db_path, get_embeddings(), allow_dangerous_deserialization=True)

        docs = vector_db.similarity_search_with_score(question, k=3)

        if not docs:
            return (
                "This topic is not covered in the uploaded syllabus.",
                30,
                "No matching source"
            )

        context = ""
        best_score = 0

        for doc, score in docs:
            context += doc.page_content + "\n"
            similarity = 1 / (1 + score)
            if similarity > best_score:
                best_score = similarity

        confidence = int(best_score * 100)

        if confidence < 40:
            return (
                "This topic is not covered in the uploaded syllabus.",
                confidence,
                "Low relevance"
            )

        # Adaptive Mode Prompt
        mode_instruction = ""
        if mode == "Beginner":
            mode_instruction = "Explain in simple language with examples."
        elif mode == "Exam":
            mode_instruction = "Provide structured 5 or 7 mark answer."
        elif mode == "Advanced":
            mode_instruction = "Provide deep technical explanation."
        elif mode == "intermediate":
            mode_instruction = "Explain with a balance of simplicity and completeness."

        prompt = f"""
        You are a syllabus-aware AI assistant.

        Answer ONLY from the provided context.
        Do NOT use outside knowledge.

        If answer not found in context, say:
        "This topic is not covered in the uploaded syllabus."

        Context:
        {context}

        Question:
        {question}

        {mode_instruction}
        """

        response = get_llm().predict(prompt)

        return response, confidence, f"{subject} Notes"

    except ValueError as e:
        # API key errors
        logger.error(f"API Key Error: {str(e)}")
        return (
            f"API Configuration Error: {str(e)}. Please configure a valid OpenAI API key in the settings.",
            20,
            "Configuration Error"
        )
    except FileNotFoundError:
        return (
            "No syllabus has been uploaded for this subject yet. Please upload a PDF syllabus first.",
            20,
            "No vectorstore found"
        )
    except Exception as e:
        logger.error(f"Error generating answer: {str(e)}")
        return (
            f"Error generating answer: {str(e)}",
            20,
            "System Error"
        )
