/**
 * EduSolve - Syllabus-Aware AI Doubt Resolver
 * Application Logic with OpenAI Integration
 */

// ========================================
// Data & Configuration
// ========================================

const SYLLABUS_DATA = {
    math: {
        name: 'Mathematics',
        topics: [
            'Algebra', 'Calculus', 'Geometry', 'Trigonometry', 
            'Statistics', 'Probability', 'Linear Algebra', 'Differential Equations'
        ],
        subtopics: {
            'Algebra': ['Linear Equations', 'Quadratic Equations', 'Polynomials', 'Matrices'],
            'Calculus': ['Limits', 'Derivatives', 'Integrals', 'Applications'],
            'Geometry': ['Lines', 'Circles', 'Triangles', 'Polygons', '3D Shapes'],
            'Trigonometry': ['Trigonometric Ratios', 'Identities', 'Equations', 'Inverse Functions'],
            'Statistics': ['Mean Median Mode', 'Variance', 'Standard Deviation', 'Distribution'],
            'Probability': ['Basic Probability', 'Conditional Probability', 'Bayes Theorem', 'Combinations']
        }
    },
    physics: {
        name: 'Physics',
        topics: [
            'Mechanics', 'Thermodynamics', 'Electromagnetism', 'Waves & Optics',
            'Modern Physics', 'Fluid Mechanics', 'Rotational Motion', 'Gravitation'
        ],
        subtopics: {
            'Mechanics': ['Kinematics', 'Dynamics', 'Work & Energy', 'Momentum'],
            'Thermodynamics': ['Heat', 'Laws of Thermodynamics', 'Heat Transfer', 'Entropy'],
            'Electromagnetism': ['Electric Fields', 'Magnetic Fields', 'Circuits', 'Maxwell Equations'],
            'Waves': ['Wave Properties', 'Sound', 'Light', 'Interference', 'Diffraction'],
            'Modern Physics': ['Relativity', 'Quantum Mechanics', 'Photoelectric Effect', 'Atomic Structure']
        }
    },
    chemistry: {
        name: 'Chemistry',
        topics: [
            'Physical Chemistry', 'Organic Chemistry', 'Inorganic Chemistry',
            'Analytical Chemistry', 'Biochemistry', 'Environmental Chemistry'
        ],
        subtopics: {
            'Physical Chemistry': ['Atomic Structure', 'Chemical Bonding', 'Thermodynamics', 'Kinetics'],
            'Organic Chemistry': ['Hydrocarbons', 'Functional Groups', 'Reactions', 'Stereochemistry'],
            'Inorganic Chemistry': ['Periodic Table', 'Coordination Compounds', 'Metals', 'Non-metals']
        }
    },
    biology: {
        name: 'Biology',
        topics: [
            'Cell Biology', 'Genetics', 'Evolution', 'Ecology',
            'Human Anatomy', 'Plant Biology', 'Microbiology', 'Biotechnology'
        ],
        subtopics: {
            'Cell Biology': ['Cell Structure', 'Cell Division', 'Cellular Respiration', 'Photosynthesis'],
            'Genetics': ['Mendelian Genetics', 'DNA', 'RNA', 'Gene Expression', 'Mutation'],
            'Human Anatomy': ['Circulatory System', 'Nervous System', 'Digestive System', 'Respiratory System']
        }
    },
    cs: {
        name: 'Computer Science',
        topics: [
            'Programming', 'Data Structures', 'Algorithms', 'Database',
            'Operating Systems', 'Computer Networks', 'Web Development', 'Machine Learning'
        ],
        subtopics: {
            'Programming': ['Variables', 'Functions', 'OOP', 'Recursion'],
            'Data Structures': ['Arrays', 'Linked Lists', 'Trees', 'Graphs', 'Hash Tables'],
            'Algorithms': ['Sorting', 'Searching', 'Dynamic Programming', 'Greedy Algorithms']
        }
    },
    english: {
        name: 'English',
        topics: [
            'Grammar', 'Literature', 'Writing', 'Vocabulary',
            'Poetry', 'Prose', 'Drama', 'Communication'
        ],
        subtopics: {
            'Grammar': ['Parts of Speech', 'Tenses', 'Sentence Structure', 'Punctuation'],
            'Literature': ['Shakespeare', 'Poetry Analysis', 'Novels', 'Short Stories']
        }
    },
    history: {
        name: 'History',
        topics: [
            'World History', 'Indian History', 'European History', 'American History',
            'Ancient Civilizations', 'Medieval History', 'Modern History', 'Geopolitics'
        ],
        subtopics: {
            'World History': ['World Wars', 'Cold War', 'Industrial Revolution', 'Renaissance'],
            'Indian History': ['Ancient India', 'Medieval India', 'Modern India', 'Independence Movement']
        }
    }
};

const LEVEL_PROMPTS = {
    beginner: "Explain in very simple terms with everyday examples. Use basic vocabulary. Break down complex ideas into tiny steps. Avoid jargon.",
    intermediate: "Explain with some technical terms but also explain them. Provide examples from textbooks. Balance simplicity with completeness.",
    advanced: "Provide a rigorous and detailed explanation. Use proper technical terminology. Include mathematical formulations where appropriate. Connect to fundamental principles."
};

// ========================================
// Application State
// ========================================

// Backend API URL - Change this to your server URL
const API_BASE_URL = 'http://localhost:5000';

const AppState = {
    context: {
        subject: '',
        topic: '',
        subtopics: [],
        level: 'intermediate',
        learningStyle: 'textual',
        syllabusUploaded: false
    },
    chatHistory: [],
    currentResponse: null,
    apiKey: '',
    claudeApiKey: '',
    provider: 'openai', // 'openai' or 'anthropic'
    useBackend: true   // Use backend API for PDF processing
};

// ========================================
// DOM Elements
// ========================================

const DOM = {
    // Header
    themeToggle: document.getElementById('themeToggle'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    
    // Sidebar
    sidebar: document.getElementById('sidebar'),
    sidebarToggle: document.getElementById('sidebarToggle'),
    subjectSelect: document.getElementById('subjectSelect'),
    fileUpload: document.getElementById('fileUpload'),
    syllabusFile: document.getElementById('syllabusFile'),
    topicTags: document.getElementById('topicTags'),
    setContextBtn: document.getElementById('setContextBtn'),
    apiKeyInput: document.getElementById('apiKeyInput'),
    apiKeyToggle: document.getElementById('apiKeyToggle'),
    saveApiKeyBtn: document.getElementById('saveApiKeyBtn'),
    
    // Provider & Claude
    providerBtns: document.querySelectorAll('.provider-btn'),
    openaiSettings: document.getElementById('openaiSettings'),
    anthropicSettings: document.getElementById('anthropicSettings'),
    claudeApiKeyInput: document.getElementById('claudeApiKeyInput'),
    claudeApiKeyToggle: document.getElementById('claudeApiKeyToggle'),
    saveClaudeApiKeyBtn: document.getElementById('saveClaudeApiKeyBtn'),
    
    // Level & Style selectors
    levelBtns: document.querySelectorAll('.level-btn'),
    styleBtns: document.querySelectorAll('.style-btn'),
    
    // Chat
    chatMessages: document.getElementById('chatMessages'),
    chatInput: document.getElementById('chatInput'),
    sendBtn: document.getElementById('sendBtn'),
    charCount: document.getElementById('charCount'),
    attachBtn: document.getElementById('attachBtn'),
    contextDisplay: document.getElementById('contextDisplay'),
    clearChatBtn: document.getElementById('clearChatBtn'),
    exportChatBtn: document.getElementById('exportChatBtn'),
    suggestionBtns: document.querySelectorAll('.suggestion-btn'),
    
    // Reasoning Panel
    reasoningPanel: document.getElementById('reasoningPanel'),
    reasoningToggle: document.getElementById('reasoningToggle'),
    reasoningContent: document.getElementById('reasoningContent'),
    
    // Modal
    welcomeModal: document.getElementById('welcomeModal'),
    getStartedBtn: document.getElementById('getStartedBtn'),
    
    // Mobile
    mobileNav: document.getElementById('mobileNav'),
    mobileContextBtn: document.getElementById('mobileContextBtn'),
    mobileReasoningBtn: document.getElementById('mobileReasoningBtn'),
    
    // Back to top
    backToTop: document.getElementById('backToTop')
};

// ========================================
// Utility Functions
// ========================================

function generateId() {
    return 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ========================================
// Local Storage
// ========================================

function saveState() {
    localStorage.setItem('edusolve_context', JSON.stringify(AppState.context));
    localStorage.setItem('edusolve_chat', JSON.stringify(AppState.chatHistory));
    localStorage.setItem('edusolve_apikey', AppState.apiKey);
    localStorage.setItem('edusolve_claude_apikey', AppState.claudeApiKey);
    localStorage.setItem('edusolve_provider', AppState.provider);
}

function loadState() {
    const savedContext = localStorage.getItem('edusolve_context');
    const savedChat = localStorage.getItem('edusolve_chat');
    const savedApiKey = localStorage.getItem('edusolve_apikey');
    const savedClaudeApiKey = localStorage.getItem('edusolve_claude_apikey');
    const savedProvider = localStorage.getItem('edusolve_provider');
    
    if (savedContext) {
        AppState.context = JSON.parse(savedContext);
        updateUIFromContext();
    }
    
    if (savedChat) {
        AppState.chatHistory = JSON.parse(savedChat);
    }
    
    if (savedApiKey) {
        AppState.apiKey = savedApiKey;
        DOM.apiKeyInput.value = savedApiKey;
        DOM.saveApiKeyBtn.innerHTML = '<i data-lucide="check"></i> API Key Saved';
        DOM.saveApiKeyBtn.classList.add('saved');
        lucide.createIcons();
    }
    
    if (savedClaudeApiKey) {
        AppState.claudeApiKey = savedClaudeApiKey;
        DOM.claudeApiKeyInput.value = savedClaudeApiKey;
        DOM.saveClaudeApiKeyBtn.innerHTML = '<i data-lucide="check"></i> API Key Saved';
        DOM.saveClaudeApiKeyBtn.classList.add('saved');
        lucide.createIcons();
    }
    
    if (savedProvider) {
        AppState.provider = savedProvider;
        DOM.providerBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.provider === savedProvider);
        });
        if (AppState.provider === 'anthropic') {
            DOM.openaiSettings.classList.add('hidden');
            DOM.anthropicSettings.classList.remove('hidden');
        } else {
            DOM.anthropicSettings.classList.add('hidden');
            DOM.openaiSettings.classList.remove('hidden');
        }
    }
}

function updateUIFromContext() {
    const { subject, level, learningStyle } = AppState.context;
    
    if (subject) {
        DOM.subjectSelect.value = subject;
        updateTopics(subject);
    }
    
    DOM.levelBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.level === level);
    });
    
    DOM.styleBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.style === learningStyle);
    });
    
    updateContextDisplay();
}

// ========================================
// UI Updates
// ========================================

function updateTopics(subject) {
    if (!subject || !SYLLABUS_DATA[subject]) {
        DOM.topicTags.innerHTML = '<span class="topic-hint">Select a subject first</span>';
        return;
    }
    
    const data = SYLLABUS_DATA[subject];
    const topics = data.topics;
    
    DOM.topicTags.innerHTML = topics.map(topic => 
        `<span class="topic-tag ${AppState.context.subtopics.includes(topic) ? 'selected' : ''}" data-topic="${topic}">${topic}</span>`
    ).join('');
    
    // Add click handlers
    DOM.topicTags.querySelectorAll('.topic-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            tag.classList.toggle('selected');
            const topic = tag.dataset.topic;
            if (AppState.context.subtopics.includes(topic)) {
                AppState.context.subtopics = AppState.context.subtopics.filter(t => t !== topic);
            } else {
                AppState.context.subtopics.push(topic);
            }
        });
    });
}

function updateContextDisplay() {
    const { subject, topic } = AppState.context;
    if (subject && SYLLABUS_DATA[subject]) {
        const subjectName = SYLLABUS_DATA[subject].name;
        if (topic) {
            DOM.contextDisplay.textContent = `${subjectName} > ${topic}`;
        } else {
            DOM.contextDisplay.textContent = `${subjectName} (Set your topic)`;
        }
    } else {
        DOM.contextDisplay.textContent = 'Set your context to get syllabus-aware answers';
    }
}

// ========================================
// Chat Functions
// ========================================

function getTimestamp() {
    const now = new Date();
    return now.toISOString();
}

function formatTimestamp(isoString) {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ========================================
// Dashboard Stats Functions
// ========================================

function updateDashboardStats() {
    // Load stats from localStorage or initialize
    let stats = JSON.parse(localStorage.getItem('edusolve_stats')) || {
        totalQuestions: 0,
        totalSessions: 0,
        totalTime: 0,
        streak: 0
    };
    
    // Increment total questions
    stats.totalQuestions = (stats.totalQuestions || 0) + 1;
    
    // Increment sessions if first question of the day
    const lastSessionDate = localStorage.getItem('edusolve_last_session');
    const today = new Date().toDateString();
    
    if (lastSessionDate !== today) {
        stats.totalSessions = (stats.totalSessions || 0) + 1;
        localStorage.setItem('edusolve_last_session', today);
        
        // Update streak
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();
        
        if (lastSessionDate === yesterdayStr) {
            stats.streak = (stats.streak || 0) + 1;
        } else if (lastSessionDate !== today) {
            stats.streak = 1;
        }
    }
    
    // Add some time (estimate 2 minutes per question)
    stats.totalTime = (stats.totalTime || 0) + 2;
    
    // Save to localStorage
    localStorage.setItem('edusolve_stats', JSON.stringify(stats));
    
    // Update AuthState if it exists (for dashboard display)
    if (typeof AuthState !== 'undefined') {
        AuthState.stats = stats;
        if (typeof updateDashboard === 'function') {
            updateDashboard();
        }
    }
    
    return stats;
}

function getDashboardStats() {
    return JSON.parse(localStorage.getItem('edusolve_stats')) || {
        totalQuestions: 0,
        totalSessions: 0,
        totalTime: 0,
        streak: 0
    };
}

// ========================================
// Bookmark Functions for Chat Messages
// ========================================

function isBookmarked(messageContent) {
    const bookmarks = JSON.parse(localStorage.getItem('edusolve_bookmarks')) || [];
    return bookmarks.includes(messageContent);
}

function toggleChatBookmark(messageContent, buttonElement) {
    let bookmarks = JSON.parse(localStorage.getItem('edusolve_bookmarks')) || [];
    const index = bookmarks.indexOf(messageContent);
    
    if (index > -1) {
        // Remove from bookmarks
        bookmarks.splice(index, 1);
        if (buttonElement) {
            buttonElement.classList.remove('bookmarked');
            buttonElement.innerHTML = '<i data-lucide="bookmark"></i>';
        }
    } else {
        // Add to bookmarks
        bookmarks.push(messageContent);
        if (buttonElement) {
            buttonElement.classList.add('bookmarked');
            buttonElement.innerHTML = '<i data-lucide="bookmark-filled"></i>';
        }
    }
    
    localStorage.setItem('edusolve_bookmarks', JSON.stringify(bookmarks));
    
    // Update AuthState if it exists
    if (typeof AuthState !== 'undefined') {
        AuthState.bookmarks = bookmarks;
        if (typeof renderBookmarks === 'function') {
            renderBookmarks();
        }
    }
    
    lucide.createIcons();
    return index > -1; // Returns true if was removed, false if added
}

// ========================================
// Message Functions
// ========================================

function addMessage(content, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    messageDiv.dataset.id = generateId();
    
    const avatarIcon = isUser ? 'user' : 'bot';
    const timestamp = getTimestamp();
    
    // Get message content as string for bookmarking
    let contentText = '';
    if (typeof content === 'string') {
        // Strip HTML tags for bookmark storage
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = content;
        contentText = tempDiv.textContent || tempDiv.innerText || '';
    } else {
        contentText = content.textContent || '';
    }
    
    // Check if this message is bookmarked
    const bookmarked = isBookmarked(contentText);
    
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <i data-lucide="${avatarIcon}"></i>
        </div>
        <div class="message-content">
            ${typeof content === 'string' ? `<p>${content}</p>` : content}
        </div>
        <div class="message-actions">
            <button class="message-action-btn copy-btn" title="Copy" onclick="copyMessage(this, '${escapeHtml(contentText).replace(/'/g, "\\'")}')">
                <i data-lucide="copy"></i>
            </button>
            <button class="message-action-btn bookmark-btn ${bookmarked ? 'bookmarked' : ''}" title="Bookmark" onclick="toggleChatBookmark('${escapeHtml(contentText).replace(/'/g, "\\'")}', this)">
                <i data-lucide="${bookmarked ? 'bookmark-filled' : 'bookmark'}"></i>
            </button>
        </div>
    `;
    
    DOM.chatMessages.appendChild(messageDiv);
    lucide.createIcons({ nodes: [messageDiv] });
    
    // Scroll to bottom
    DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
    
    if (!isUser) {
        AppState.chatHistory.push({ role: 'assistant', content: contentText, id: messageDiv.dataset.id, timestamp: timestamp });
    } else {
        AppState.chatHistory.push({ role: 'user', content: contentText, id: messageDiv.dataset.id, timestamp: timestamp });
    }
    
    saveState();
    return messageDiv;
}

// Copy message to clipboard
function copyMessage(btn, text) {
    navigator.clipboard.writeText(text).then(() => {
        // Show feedback
        const icon = btn.querySelector('i');
        icon.setAttribute('data-lucide', 'check');
        lucide.createIcons({ nodes: [btn] });
        
        setTimeout(() => {
            icon.setAttribute('data-lucide', 'copy');
            lucide.createIcons({ nodes: [btn] });
        }, 1500);
    });
}

// Make functions globally accessible
window.toggleChatBookmark = toggleChatBookmark;
window.copyMessage = copyMessage;

function addTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message typing-message';
    typingDiv.innerHTML = `
        <div class="message-avatar">
            <i data-lucide="bot"></i>
        </div>
        <div class="message-content">
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    
    DOM.chatMessages.appendChild(typingDiv);
    lucide.createIcons({ nodes: [typingDiv] });
    DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
    
    return typingDiv;
}

function removeTypingIndicator() {
    const indicator = DOM.chatMessages.querySelector('.typing-message');
    if (indicator) {
        indicator.remove();
    }
}

// ========================================
// OpenAI API Integration
// ========================================

// Error types for better handling
const API_ERRORS = {
    QUOTA_EXCEEDED: 'quota_exceeded',
    INVALID_API_KEY: 'invalid_api_key',
    RATE_LIMIT: 'rate_limit',
    NETWORK_ERROR: 'network_error',
    UNKNOWN: 'unknown'
};

function detectAPIError(error, provider = 'openai') {
    const errorMessage = error.message?.toLowerCase() || '';
    
    // OpenAI specific error detection
    if (provider === 'openai') {
        if (errorMessage.includes('quota') || errorMessage.includes('exceeded') || errorMessage.includes('billing')) {
            return { type: API_ERRORS.QUOTA_EXCEEDED, message: 'OpenAI API quota exceeded. Please check your billing settings at platform.openai.com' };
        }
        if (errorMessage.includes('invalid api key') || errorMessage.includes('api key') || errorMessage.includes('authentication')) {
            return { type: API_ERRORS.INVALID_API_KEY, message: 'Invalid API key. Please check your OpenAI API key.' };
        }
        if (errorMessage.includes('rate limit') || errorMessage.includes('too many requests')) {
            return { type: API_ERRORS.RATE_LIMIT, message: 'Rate limit exceeded. Please wait a moment and try again.' };
        }
        if (errorMessage.includes('network') || errorMessage.includes('fetch') || errorMessage.includes('connection')) {
            return { type: API_ERRORS.NETWORK_ERROR, message: 'Network error. Please check your internet connection.' };
        }
    }
    
    // Anthropic specific error detection
    if (provider === 'anthropic') {
        if (errorMessage.includes('quota') || errorMessage.includes('exceeded') || errorMessage.includes('billing')) {
            return { type: API_ERRORS.QUOTA_EXCEEDED, message: 'Anthropic API quota exceeded. Please check your billing settings at console.anthropic.com' };
        }
        if (errorMessage.includes('invalid api key') || errorMessage.includes('api key') || errorMessage.includes('authentication')) {
            return { type: API_ERRORS.INVALID_API_KEY, message: 'Invalid Claude API key. Please check your Anthropic API key.' };
        }
        if (errorMessage.includes('rate limit') || errorMessage.includes('too many requests')) {
            return { type: API_ERRORS.RATE_LIMIT, message: 'Rate limit exceeded. Please wait a moment and try again.' };
        }
    }
    
    return { type: API_ERRORS.UNKNOWN, message: error.message || 'An unknown error occurred' };
}

async function callOpenAIAPI(question, context) {
    const { subject, topic, subtopics, level } = context;
    const subjectData = SYLLABUS_DATA[subject];
    const subjectName = subjectData?.name || 'General';
    const topicsList = subjectData?.topics?.join(', ') || '';
    const levelInstruction = LEVEL_PROMPTS[level] || LEVEL_PROMPTS.intermediate;
    
    const systemPrompt = `You are an expert tutor for ${subjectName}. You are helping a student with their school/college syllabus.

CONTEXT INFORMATION:
- Subject: ${subjectName}
- Current Topic: ${topic || 'General'}
- Selected Topics: ${subtopics.join(', ') || topicsList}
- Student Level: ${level} (${levelInstruction})

IMPORTANT INSTRUCTIONS:
1. Always stay within the ${subjectName} curriculum/syllabus
2. If the question is off-topic or not related to ${subjectName}, politely redirect back to the subject
3. Adapt your explanation to the student's level (${level})
4. Provide step-by-step explanations
5. Use examples from the ${subjectName} curriculum
6. If showing formulas, explain each variable
7. Be encouraging and supportive

Remember: You are a syllabus-aware tutor. Always connect your answer to the student's curriculum.`;

    const userPrompt = `Student's Question: ${question}

Please provide a clear, syllabus-aware explanation adapted to ${level} level.`;

    // Check if API key is Azure OpenAI (starts with sk-proj-)
    const isAzureKey = AppState.apiKey.startsWith('sk-proj-');
    
    // If using Azure OpenAI key, route through backend
    if (isAzureKey) {
        try {
            const response = await fetch(`${API_BASE_URL}/ask_doubt`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    question: question,
                    subject: subject,
                    mode: level
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                return data.answer;
            } else {
                const error = new Error(data.error || 'Backend API failed');
                error.errorType = API_ERRORS.UNKNOWN;
                error.provider = 'openai';
                throw error;
            }
        } catch (error) {
            console.error('Backend API Error:', error);
            if (!error.errorType) {
                const errorInfo = detectAPIError(error, 'openai');
                error.errorType = errorInfo.type;
                error.provider = 'openai';
            }
            throw error;
        }
    }
    
    // Standard OpenRouter API call
    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AppState.apiKey}`,
                'HTTP-Referer': window.location.origin,
                'X-Title': 'EduSolve'
            },
            body: JSON.stringify({
                model: 'openai/gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.7,
                max_tokens: 1500
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            const errorInfo = detectAPIError(new Error(errorData.error?.message || 'API request failed'), 'openai');
            const enhancedError = new Error(errorInfo.message);
            enhancedError.errorType = errorInfo.type;
            enhancedError.provider = 'openai';
            throw enhancedError;
        }

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        console.error('OpenRouter API Error:', error);
        if (!error.errorType) {
            const errorInfo = detectAPIError(error, 'openai');
            error.errorType = errorInfo.type;
            error.provider = 'openai';
        }
        throw error;
    }
}

// ========================================
// Anthropic Claude API Integration
// ========================================

async function callClaudeAPI(question, context) {
    const { subject, topic, subtopics, level } = context;
    const subjectData = SYLLABUS_DATA[subject];
    const subjectName = subjectData?.name || 'General';
    const topicsList = subjectData?.topics?.join(', ') || '';
    const levelInstruction = LEVEL_PROMPTS[level] || LEVEL_PROMPTS.intermediate;
    
    const systemPrompt = `You are an expert tutor for ${subjectName}. You are helping a student with their school/college syllabus.

CONTEXT INFORMATION:
- Subject: ${subjectName}
- Current Topic: ${topic || 'General'}
- Selected Topics: ${subtopics.join(', ') || topicsList}
- Student Level: ${level} (${levelInstruction})

IMPORTANT INSTRUCTIONS:
1. Always stay within the ${subjectName} curriculum/syllabus
2. If the question is off-topic or not related to ${subjectName}, politely redirect back to the subject
3. Adapt your explanation to the student's level (${level})
4. Provide step-by-step explanations
5. Use examples from the ${subjectName} curriculum
6. If showing formulas, explain each variable
7. Be encouraging and supportive

Remember: You are a syllabus-aware tutor. Always connect your answer to the student's curriculum.`;

    const userPrompt = `Student's Question: ${question}

Please provide a clear, syllabus-aware explanation adapted to ${level} level.`;

    try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': AppState.claudeApiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-3-haiku-20240307',
                max_tokens: 1500,
                system: systemPrompt,
                messages: [
                    { role: 'user', content: userPrompt }
                ]
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            const errorInfo = detectAPIError(new Error(errorData.error?.message || 'Claude API request failed'), 'anthropic');
            const enhancedError = new Error(errorInfo.message);
            enhancedError.errorType = errorInfo.type;
            enhancedError.provider = 'anthropic';
            throw enhancedError;
        }

        const data = await response.json();
        return data.content[0].text;
    } catch (error) {
        console.error('Claude API Error:', error);
        if (!error.errorType) {
            const errorInfo = detectAPIError(error, 'anthropic');
            error.errorType = errorInfo.type;
            error.provider = 'anthropic';
        }
        throw error;
    }
}

// Generate reasoning steps from the AI response
function generateReasoningSteps(aiResponse, subject) {
    const subjectData = SYLLABUS_DATA[subject];
    const topics = subjectData?.topics || [];
    
    // Split response into logical steps (simple heuristic)
    const sentences = aiResponse.split(/[.!?]+/).filter(s => s.trim().length > 20);
    
    const steps = [];
    
    // Extract key points from response
    sentences.forEach((sentence, index) => {
        if (index < 4 && sentence.trim().length > 30) {
            steps.push({
                title: `Step ${index + 1}: ${extractKeyPhrase(sentence)}`,
                content: sentence.trim() + '.',
                confidence: 95 - (index * 5),
                citation: `${subjectData?.name || 'Syllabus'}`
            });
        }
    });
    
    // Add related topics
    const relatedConcepts = topics.slice(0, 4);
    
    return { steps, relatedConcepts };
}

function extractKeyPhrase(sentence) {
    // Extract first few words as a title
    const words = sentence.trim().split(/\s+/);
    if (words.length > 4) {
        return words.slice(0, 4).join(' ') + '...';
    }
    return words.join(' ');
}

// ========================================
// Backend API Integration
// ========================================

// Upload PDF to backend for processing
async function uploadPDFToBackend(file, subject) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('subject', subject);
    
    // Pass API key to backend if available (for Azure OpenAI keys that need backend processing)
    if (AppState.apiKey && AppState.apiKey.startsWith('sk-proj-')) {
        formData.append('apiKey', AppState.apiKey);
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/upload_file`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            return { success: true, message: data.message };
        } else {
            return { success: false, error: data.error || 'Upload failed' };
        }
    } catch (error) {
        console.error('PDF upload error:', error);
        return { success: false, error: 'Failed to connect to backend. Make sure the server is running.' };
    }
}

// Ask doubt using backend API
async function askDoubtBackend(question, subject, mode) {
    try {
        const response = await fetch(`${API_BASE_URL}/ask_doubt`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                question: question,
                subject: subject,
                mode: mode
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            return {
                success: true,
                answer: data.answer,
                confidence: data.confidence,
                source: data.source
            };
        } else {
            return { success: false, error: data.error || 'Failed to get answer' };
        }
    } catch (error) {
        console.error('Ask doubt error:', error);
        return { success: false, error: 'Failed to connect to backend. Make sure the server is running.' };
    }
}

// ========================================
// Event Handlers
// ========================================

async function handleSendMessage() {
    const question = DOM.chatInput.value.trim();
    if (!question) return;
    
    // Add user message
    addMessage(escapeHtml(question), true);
    DOM.chatInput.value = '';
    DOM.charCount.textContent = '0/500';
    
    // Check if context is set
    const { subject, level } = AppState.context;
    if (!subject) {
        addMessage("Please set your subject context first using the sidebar, then ask your question!");
        return;
    }
    
    // Show typing indicator
    const typingIndicator = addTypingIndicator();
    
    try {
        let aiResponse;
        
        // Check which provider is selected and use appropriate API
        if (AppState.provider === 'anthropic' && AppState.claudeApiKey && AppState.claudeApiKey.startsWith('sk-ant-')) {
            // Use Anthropic Claude API
            aiResponse = await callClaudeAPI(question, AppState.context);
        } else if (AppState.provider === 'openai' && AppState.apiKey && (AppState.apiKey.startsWith('sk-') || AppState.apiKey.startsWith('sk-or-'))) {
            // Use OpenAI API
            aiResponse = await callOpenAIAPI(question, AppState.context);
        } else {
            // Fallback to simulated response if no API key
            await delay(1500 + Math.random() * 1000);
            aiResponse = generateFallbackResponse(question, subject, level);
        }
        
        // Remove typing indicator
        removeTypingIndicator();
        
        // Add AI response
        addMessage(`<p>${escapeHtml(aiResponse).replace(/\n/g, '</p><p>')}</p>`);
        
        // Update dashboard stats after successful question/answer
        updateDashboardStats();
        
        // Generate and display reasoning
        const { steps, relatedConcepts } = generateReasoningSteps(aiResponse, subject);
        renderReasoningSteps(steps, relatedConcepts);
        
        AppState.currentResponse = { steps, relatedConcepts };
        
    } catch (error) {
        removeTypingIndicator();
        
        // Generate helpful error message based on error type
        const errorMessage = generateErrorHelpMessage(error);
        addMessage(errorMessage);
    }
}

// Generate helpful error messages with solutions
function generateErrorHelpMessage(error) {
    const errorType = error.errorType;
    const provider = error.provider;
    let message = '';
    let solutionButtons = '';
    
    switch (errorType) {
        case API_ERRORS.QUOTA_EXCEEDED:
            message = `<p>⚠️ <strong>API Quota Exceeded</strong></p>
            <p>${escapeHtml(error.message)}</p>
            <p>You've used up your API credits for this billing period.</p>`;
            
            // Provide options based on what's available
            if (provider === 'openai' && !AppState.claudeApiKey) {
                solutionButtons = `
                <div class="error-solutions">
                    <p><strong>Solutions:</strong></p>
                    <button class="solution-btn" onclick="switchToProvider('anthropic')">
                        <i data-lucide="sparkles"></i> Try Claude API instead
                    </button>
                    <button class="solution-btn" onclick="open('https://platform.openai.com/account/billing', '_blank')">
                        <i data-lucide="credit-card"></i> Add credits to OpenAI
                    </button>
                </div>`;
            } else if (provider === 'anthropic' && !AppState.apiKey) {
                solutionButtons = `
                <div class="error-solutions">
                    <p><strong>Solutions:</strong></p>
                    <button class="solution-btn" onclick="switchToProvider('openai')">
                        <i data-lucide="brain"></i> Try OpenAI instead
                    </button>
                    <button class="solution-btn" onclick="open('https://console.anthropic.com/settings/billing', '_blank')">
                        <i data-lucide="credit-card"></i> Add credits to Claude
                    </button>
                </div>`;
            } else if (AppState.claudeApiKey && AppState.apiKey) {
                solutionButtons = `
                <div class="error-solutions">
                    <p><strong>Solutions:</strong></p>
                    <button class="solution-btn" onclick="switchToProvider('${provider === 'openai' ? 'anthropic' : 'openai'}')">
                        <i data-lucide="swap"></i> Switch to ${provider === 'openai' ? 'Claude' : 'OpenAI'}
                    </button>
                    <button class="solution-btn" onclick="open('${provider === 'openai' ? 'https://platform.openai.com/account/billing' : 'https://console.anthropic.com/settings/billing'}', '_blank')">
                        <i data-lucide="credit-card"></i> Add credits
                    </button>
                </div>`;
            }
            break;
            
        case API_ERRORS.INVALID_API_KEY:
            message = `<p>⚠️ <strong>Invalid API Key</strong></p>
            <p>${escapeHtml(error.message)}</p>
            <p>Your API key appears to be invalid or has been revoked.</p>`;
            
            if (provider === 'openai') {
                solutionButtons = `
                <div class="error-solutions">
                    <p><strong>Solutions:</strong></p>
                    <button class="solution-btn" onclick="clearApiKey()">
                        <i data-lucide="trash-2"></i> Clear API Key
                    </button>
                    <button class="solution-btn" onclick="open('https://platform.openai.com/api-keys', '_blank')">
                        <i data-lucide="key"></i> Get new OpenAI key
                    </button>
                </div>`;
            } else {
                solutionButtons = `
                <div class="error-solutions">
                    <p><strong>Solutions:</strong></p>
                    <button class="solution-btn" onclick="clearClaudeApiKey()">
                        <i data-lucide="trash-2"></i> Clear API Key
                    </button>
                    <button class="solution-btn" onclick="open('https://console.anthropic.com/keys', '_blank')">
                        <i data-lucide="key"></i> Get new Claude key
                    </button>
                </div>`;
            }
            break;
            
        case API_ERRORS.RATE_LIMIT:
            message = `<p>⚠️ <strong>Rate Limit Exceeded</strong></p>
            <p>${escapeHtml(error.message)}</p>
            <p>You're making too many requests. Please wait a moment.</p>`;
            
            if (AppState.claudeApiKey && AppState.apiKey) {
                solutionButtons = `
                <div class="error-solutions">
                    <button class="solution-btn" onclick="switchToProvider('${provider === 'openai' ? 'anthropic' : 'openai'}')">
                        <i data-lucide="swap"></i> Try ${provider === 'openai' ? 'Claude' : 'OpenAI'} instead
                    </button>
                </div>`;
            }
            break;
            
        case API_ERRORS.NETWORK_ERROR:
            message = `<p>⚠️ <strong>Network Error</strong></p>
            <p>${escapeHtml(error.message)}</p>
            <p>Please check your internet connection and try again.</p>`;
            break;
            
        default:
            message = `<p>⚠️ <strong>Error</strong></p>
            <p>${escapeHtml(error.message)}</p>
            <p>Please check your API key and try again.</p>`;
    }
    
    return `<div class="error-message">${message}${solutionButtons}</div>`;
}

// Helper functions for error solutions
window.switchToProvider = function(provider) {
    AppState.provider = provider;
    DOM.providerBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.provider === provider);
    });
    
    if (provider === 'anthropic') {
        DOM.openaiSettings.classList.add('hidden');
        DOM.anthropicSettings.classList.remove('hidden');
    } else {
        DOM.anthropicSettings.classList.add('hidden');
        DOM.openaiSettings.classList.remove('hidden');
    }
    
    saveState();
    addMessage(`<p>✅ Switched to ${provider === 'openai' ? 'OpenAI' : 'Claude'}. Please try sending your question again.</p>`);
};

window.clearApiKey = function() {
    AppState.apiKey = '';
    DOM.apiKeyInput.value = '';
    DOM.saveApiKeyBtn.innerHTML = '<i data-lucide="save"></i> Save API Key';
    DOM.saveApiKeyBtn.classList.remove('saved');
    saveState();
    addMessage(`<p>✅ OpenAI API key cleared. Please enter a valid key and try again.</p>`);
};

window.clearClaudeApiKey = function() {
    AppState.claudeApiKey = '';
    DOM.claudeApiKeyInput.value = '';
    DOM.saveClaudeApiKeyBtn.innerHTML = '<i data-lucide="save"></i> Save API Key';
    DOM.saveClaudeApiKeyBtn.classList.remove('saved');
    saveState();
    addMessage(`<p>✅ Claude API key cleared. Please enter a valid key and try again.</p>`);
};

function generateFallbackResponse(question, subject, level) {
    const { topic } = AppState.context;
    const subjectData = SYLLABUS_DATA[subject];
    const subjectName = subjectData?.name || 'this subject';
    
    return `[AI Response would appear here with your API key]

Subject: ${subjectName}
Topic: ${topic || 'General'}
Level: ${level}

Question: ${question}

Without an API key, I'm using simulated responses. To get real AI-powered answers, choose a provider:

**OpenAI (GPT):**
1. Go to https://platform.openai.com
2. Create a free account
3. Generate an API key (sk-...)
4. Select "OpenAI" and enter the key

**Anthropic (Claude):**
1. Go to https://console.anthropic.com
2. Create a free account
3. Generate an API key (sk-ant-...)
4. Select "Claude" and enter the key

The AI will then provide detailed, syllabus-aware explanations adapted to ${level} level using the ${subjectName} curriculum.`;
}

function renderReasoningSteps(steps, relatedConcepts) {
    if (!steps || steps.length === 0) {
        DOM.reasoningContent.innerHTML = `
            <div class="reasoning-empty">
                <i data-lucide="lightbulb"></i>
                <p>Ask a question to see the step-by-step reasoning here</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    let html = steps.map((step, index) => `
        <div class="reasoning-step">
            <div class="step-header" data-step="${index}">
                <div class="step-number">${index + 1}</div>
                <div class="step-title">${escapeHtml(step.title)}</div>
                <div class="step-confidence">
                    <span>${step.confidence}%</span>
                    <div class="confidence-bar">
                        <div class="confidence-fill" style="width: ${step.confidence}%"></div>
                    </div>
                </div>
                <i data-lucide="chevron-down" class="step-toggle"></i>
            </div>
            <div class="step-body" data-step-body="${index}">
                <p>${escapeHtml(step.content)}</p>
                ${step.citation ? `
                    <div class="step-citation">
                        <i data-lucide="book-open"></i>
                        <span>${escapeHtml(step.citation)}</span>
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('');
    
    if (relatedConcepts && relatedConcepts.length > 0) {
        html += `
            <div class="related-concepts">
                <h4><i data-lucide="link"></i> Related Concepts</h4>
                <div class="concept-tags">
                    ${relatedConcepts.map(c => `<span class="concept-tag">${escapeHtml(c)}</span>`).join('')}
                </div>
            </div>
        `;
    }
    
    DOM.reasoningContent.innerHTML = html;
    lucide.createIcons();
    
    // Add click handlers for expanding steps
    DOM.reasoningContent.querySelectorAll('.step-header').forEach(header => {
        header.addEventListener('click', () => {
            const stepIndex = header.dataset.step;
            const body = DOM.reasoningContent.querySelector(`[data-step-body="${stepIndex}"]`);
            const toggle = header.querySelector('.step-toggle');
            
            body.classList.toggle('expanded');
            toggle.classList.toggle('expanded');
        });
    });
}

// ========================================
// Event Listeners Setup
// ========================================

function initEventListeners() {
    // Theme toggle
    DOM.themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
    });
    
    // Mobile menu
    DOM.mobileMenuBtn.addEventListener('click', () => {
        DOM.sidebar.classList.toggle('open');
    });
    
    // Sidebar toggle
    DOM.sidebarToggle.addEventListener('click', () => {
        DOM.sidebar.classList.toggle('collapsed');
    });
    
    // Subject select
    DOM.subjectSelect.addEventListener('change', (e) => {
        AppState.context.subject = e.target.value;
        updateTopics(e.target.value);
        saveState();
    });
    
    // File upload
    DOM.fileUpload.addEventListener('click', () => {
        DOM.syllabusFile.click();
    });
    
    DOM.syllabusFile.addEventListener('change', async (e) => {
        if (e.target.files.length > 0) {
            const file = e.target.files[0];
            const subject = AppState.context.subject || 'general';
            
            // Show uploading state
            DOM.fileUpload.innerHTML = `
                <i data-lucide="loader-2"></i>
                <span>Uploading and processing...</span>
            `;
            lucide.createIcons();
            
            // Upload to backend if subject is set
            if (subject && AppState.useBackend) {
                const uploadResult = await uploadPDFToBackend(file, subject);
                
                if (uploadResult.success) {
                    AppState.context.syllabusUploaded = true;
                    DOM.fileUpload.innerHTML = `
                        <i data-lucide="check-circle"></i>
                        <span>${file.name} - Ready!</span>
                    `;
                    addMessage(`✅ Syllabus uploaded and processed for ${SYLLABUS_DATA[subject]?.name || subject}. You can now ask questions about this subject!`);
                } else {
                    DOM.fileUpload.innerHTML = `
                        <i data-lucide="alert-circle"></i>
                        <span>Upload failed - ${uploadResult.error}</span>
                    `;
                    addMessage(`⚠️ Failed to upload syllabus: ${uploadResult.error}`);
                }
            } else {
                // Fallback to local-only
                AppState.context.syllabusUploaded = true;
                DOM.fileUpload.innerHTML = `
                    <i data-lucide="check-circle"></i>
                    <span>${file.name}</span>
                `;
                addMessage(`📄 Syllabus file selected: ${file.name}. Please set a subject and click "Set Context" to enable AI-powered answers.`);
            }
            
            lucide.createIcons();
            saveState();
        }
    });
    
    // Level buttons
    DOM.levelBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            DOM.levelBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            AppState.context.level = btn.dataset.level;
            saveState();
        });
    });
    
    // Style buttons
    DOM.styleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            DOM.styleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            AppState.context.learningStyle = btn.dataset.style;
            saveState();
        });
    });
    
    // API Key toggle visibility
    DOM.apiKeyToggle.addEventListener('click', () => {
        const type = DOM.apiKeyInput.type === 'password' ? 'text' : 'password';
        DOM.apiKeyInput.type = type;
        DOM.apiKeyToggle.innerHTML = type === 'password' ? '<i data-lucide="eye"></i>' : '<i data-lucide="eye-off"></i>';
        lucide.createIcons();
    });
    
    // Provider selector buttons
    DOM.providerBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            DOM.providerBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            AppState.provider = btn.dataset.provider;
            
            // Show/hide appropriate settings
            if (AppState.provider === 'anthropic') {
                DOM.openaiSettings.classList.add('hidden');
                DOM.anthropicSettings.classList.remove('hidden');
            } else {
                DOM.anthropicSettings.classList.add('hidden');
                DOM.openaiSettings.classList.remove('hidden');
            }
            
            saveState();
        });
    });
    
    // Save OpenAI API Key
    DOM.saveApiKeyBtn.addEventListener('click', () => {
        const apiKey = DOM.apiKeyInput.value.trim();
        if (apiKey.startsWith('sk-') || apiKey.startsWith('sk-or-')) {
            AppState.apiKey = apiKey;
            DOM.saveApiKeyBtn.innerHTML = '<i data-lucide="check"></i> API Key Saved';
            DOM.saveApiKeyBtn.classList.add('saved');
            lucide.createIcons();
            saveState();
        } else {
            alert('Please enter a valid OpenAI API key (starts with sk-)');
        }
    });
    
    // Claude API Key toggle visibility
    DOM.claudeApiKeyToggle.addEventListener('click', () => {
        const type = DOM.claudeApiKeyInput.type === 'password' ? 'text' : 'password';
        DOM.claudeApiKeyInput.type = type;
        DOM.claudeApiKeyToggle.innerHTML = type === 'password' ? '<i data-lucide="eye"></i>' : '<i data-lucide="eye-off"></i>';
        lucide.createIcons();
    });
    
    // Save Claude API Key
    DOM.saveClaudeApiKeyBtn.addEventListener('click', () => {
        const apiKey = DOM.claudeApiKeyInput.value.trim();
        if (apiKey.startsWith('sk-ant-')) {
            AppState.claudeApiKey = apiKey;
            DOM.saveClaudeApiKeyBtn.innerHTML = '<i data-lucide="check"></i> API Key Saved';
            DOM.saveClaudeApiKeyBtn.classList.add('saved');
            lucide.createIcons();
            saveState();
        } else {
            alert('Please enter a valid Anthropic Claude API key (starts with sk-ant-)');
        }
    });
    
    // Set context button
    DOM.setContextBtn.addEventListener('click', () => {
        updateContextDisplay();
        saveState();
        
        // Visual feedback
        DOM.setContextBtn.innerHTML = '<i data-lucide="check"></i> Context Set!';
        lucide.createIcons();
        
        setTimeout(() => {
            DOM.setContextBtn.innerHTML = '<i data-lucide="check-circle"></i> Set Context';
            lucide.createIcons();
        }, 2000);
    });
    
    // Chat input
    DOM.chatInput.addEventListener('input', (e) => {
        const length = e.target.value.length;
        DOM.charCount.textContent = `${length}/500`;
    });
    
    DOM.chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    });
    
    DOM.sendBtn.addEventListener('click', handleSendMessage);
    
    // Suggestion buttons
    DOM.suggestionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            DOM.chatInput.value = btn.dataset.question;
            handleSendMessage();
        });
    });
    
    // Clear chat
    DOM.clearChatBtn.addEventListener('click', () => {
        if (confirm('Clear all chat history?')) {
            DOM.chatMessages.innerHTML = `
                <div class="message bot-message">
                    <div class="message-avatar">
                        <i data-lucide="bot"></i>
                    </div>
                    <div class="message-content">
                        <p>Chat cleared! Ask me a new question.</p>
                    </div>
                </div>
            `;
            AppState.chatHistory = [];
            saveState();
            lucide.createIcons();
        }
    });
    
    // Export chat
    DOM.exportChatBtn.addEventListener('click', () => {
        const chatText = AppState.chatHistory.map(msg => 
            `${msg.role === 'user' ? 'You' : 'EduSolve'}: ${msg.content}`
        ).join('\n\n');
        
        const blob = new Blob([chatText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'edusolve_chat.txt';
        a.click();
        URL.revokeObjectURL(url);
    });
    
    // Reasoning panel toggle
    DOM.reasoningToggle.addEventListener('click', () => {
        DOM.reasoningPanel.classList.toggle('collapsed');
    });
    
    // Welcome modal
    DOM.getStartedBtn.addEventListener('click', () => {
        DOM.welcomeModal.classList.remove('active');
        localStorage.setItem('edusolve_welcomed', 'true');
    });
    
    // Mobile navigation
    DOM.mobileContextBtn.addEventListener('click', () => {
        DOM.sidebar.classList.toggle('open');
    });
    
    DOM.mobileReasoningBtn.addEventListener('click', () => {
        DOM.reasoningPanel.classList.toggle('open');
    });
    
    // Back to top
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            DOM.backToTop.classList.add('visible');
        } else {
            DOM.backToTop.classList.remove('visible');
        }
    });
    
    DOM.backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ========================================
// Initialization
// ========================================

function init() {
    // Initialize Lucide icons
    lucide.createIcons();
    
    // Load saved state
    loadState();
    
    // Check if first visit
    const isWelcomed = localStorage.getItem('edusolve_welcomed');
    if (!isWelcomed) {
        DOM.welcomeModal.classList.add('active');
    }
    
    // Set up event listeners
    initEventListeners();
    
    // Initialize topic tags if subject is already set
    if (AppState.context.subject) {
        updateTopics(AppState.context.subject);
    }
    
    // Update context display
    updateContextDisplay();
}

// Start the application
document.addEventListener('DOMContentLoaded', init);
