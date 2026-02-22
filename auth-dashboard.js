/**
 * EduSolve - Authentication & Dashboard Module
 * Handles login, signup, and dashboard functionality
 */

// ========================================
// Authentication State
// ========================================

const AuthState = {
    isLoggedIn: false,
    user: null,
    bookmarks: [],
    stats: {
        totalQuestions: 0,
        totalSessions: 0,
        totalTime: 0,
        streak: 0
    }
};

// ========================================
// Auth DOM Elements
// ========================================

const AuthDOM = {
    // Auth buttons & menu
    loginBtn: document.getElementById('loginBtn'),
    userMenu: document.getElementById('userMenu'),
    userMenuBtn: document.getElementById('userMenuBtn'),
    userDropdown: document.getElementById('userDropdown'),
    userName: document.getElementById('userName'),
    userAvatar: document.getElementById('userAvatar'),
    dropdownUserName: document.getElementById('dropdownUserName'),
    dropdownUserEmail: document.getElementById('dropdownUserEmail'),
    logoutBtn: document.getElementById('logoutBtn'),
    
    // Modals
    loginModal: document.getElementById('loginModal'),
    loginCloseBtn: document.getElementById('loginCloseBtn'),
    signupModal: document.getElementById('signupModal'),
    signupCloseBtn: document.getElementById('signupCloseBtn'),
    showSignupBtn: document.getElementById('showSignupBtn'),
    showLoginBtn: document.getElementById('showLoginBtn'),
    
    // Forms
    loginForm: document.getElementById('loginForm'),
    signupForm: document.getElementById('signupForm'),
    loginEmail: document.getElementById('loginEmail'),
    loginPassword: document.getElementById('loginPassword'),
    loginPasswordToggle: document.getElementById('loginPasswordToggle'),
    signupName: document.getElementById('signupName'),
    signupEmail: document.getElementById('signupEmail'),
    signupPassword: document.getElementById('signupPassword'),
    signupPasswordToggle: document.getElementById('signupPasswordToggle'),
    signupConfirmPassword: document.getElementById('signupConfirmPassword'),
    signupConfirmToggle: document.getElementById('signupConfirmToggle'),
    passwordStrength: document.getElementById('passwordStrength'),
    acceptTerms: document.getElementById('acceptTerms'),
    
    // Dashboard
    dashboardSection: document.getElementById('dashboardSection'),
    dashboardUserName: document.getElementById('dashboardUserName'),
    currentDate: document.getElementById('currentDate'),
    totalQuestions: document.getElementById('totalQuestions'),
    totalSessions: document.getElementById('totalSessions'),
    totalTime: document.getElementById('totalTime'),
    currentStreak: document.getElementById('currentStreak'),
    questionsList: document.getElementById('questionsList'),
    bookmarksList: document.getElementById('bookmarksList'),
    questionSearch: document.getElementById('questionSearch'),
    subjectFilter: document.getElementById('subjectFilter'),
    clearBookmarksBtn: document.getElementById('clearBookmarksBtn'),
    
    // Quick action buttons
    newQuestionBtn: document.getElementById('newQuestionBtn'),
    viewHistoryBtn: document.getElementById('viewHistoryBtn'),
    exportDataBtn: document.getElementById('exportDataBtn'),
    shareProgressBtn: document.getElementById('shareProgressBtn'),
    
    // Main content
    mainContent: document.querySelector('.main-content'),
    
    // Nav links
    navLinks: document.querySelectorAll('.nav-link'),
    mobileNavBtns: document.querySelectorAll('.mobile-nav-btn'),
    
    // Social login buttons
    googleLoginBtn: document.getElementById('googleLoginBtn'),
    twitterLoginBtn: document.getElementById('twitterLoginBtn'),
    linkedinLoginBtn: document.getElementById('linkedinLoginBtn'),
    googleSignupBtn: document.getElementById('googleSignupBtn'),
    twitterSignupBtn: document.getElementById('twitterSignupBtn'),
    linkedinSignupBtn: document.getElementById('linkedinSignupBtn')
};

// ========================================
// Authentication Functions
// ========================================

function initAuth() {
    loadAuthState();
    setupAuthEventListeners();
    updateAuthUI();
    updateDashboard();
    setCurrentDate();
}

function loadAuthState() {
    const savedUser = localStorage.getItem('edusolve_user');
    const savedStats = localStorage.getItem('edusolve_stats');
    const savedBookmarks = localStorage.getItem('edusolve_bookmarks');
    
    if (savedUser) {
        AuthState.isLoggedIn = true;
        AuthState.user = JSON.parse(savedUser);
    }
    
    if (savedStats) {
        AuthState.stats = JSON.parse(savedStats);
    }
    
    if (savedBookmarks) {
        AuthState.bookmarks = JSON.parse(savedBookmarks);
    }
}

function saveAuthState() {
    if (AuthState.user) {
        localStorage.setItem('edusolve_user', JSON.stringify(AuthState.user));
    }
    localStorage.setItem('edusolve_stats', JSON.stringify(AuthState.stats));
    localStorage.setItem('edusolve_bookmarks', JSON.stringify(AuthState.bookmarks));
}

function updateAuthUI() {
    if (AuthState.isLoggedIn && AuthState.user) {
        AuthDOM.loginBtn.classList.add('hidden');
        AuthDOM.userMenu.classList.add('visible');
        
        const displayName = AuthState.user.name.split(' ')[0];
        AuthDOM.userName.textContent = displayName;
        AuthDOM.dropdownUserName.textContent = AuthState.user.name;
        AuthDOM.dropdownUserEmail.textContent = AuthState.user.email;
    } else {
        AuthDOM.loginBtn.classList.remove('hidden');
        AuthDOM.userMenu.classList.remove('visible');
    }
}

function setupAuthEventListeners() {
    // Login button
    AuthDOM.loginBtn.addEventListener('click', function() {
        openModal(AuthDOM.loginModal);
    });
    
    // Login close button
    AuthDOM.loginCloseBtn.addEventListener('click', function() {
        closeModal(AuthDOM.loginModal);
    });
    
    // Signup close button
    AuthDOM.signupCloseBtn.addEventListener('click', function() {
        closeModal(AuthDOM.signupModal);
    });
    
    // Show signup from login
    AuthDOM.showSignupBtn.addEventListener('click', function(e) {
        e.preventDefault();
        closeModal(AuthDOM.loginModal);
        setTimeout(function() { openModal(AuthDOM.signupModal); }, 200);
    });
    
    // Show login from signup
    AuthDOM.showLoginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        closeModal(AuthDOM.signupModal);
        setTimeout(function() { openModal(AuthDOM.loginModal); }, 200);
    });
    
    // User menu dropdown toggle
    AuthDOM.userMenuBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        AuthDOM.userDropdown.classList.toggle('active');
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function() {
        AuthDOM.userDropdown.classList.remove('active');
    });
    
    // Logout
    AuthDOM.logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        logout();
    });
    
    // Login form submit
    AuthDOM.loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        handleLogin();
    });
    
    // Signup form submit
    AuthDOM.signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        handleSignup();
    });
    
    // Password visibility toggles
    AuthDOM.loginPasswordToggle.addEventListener('click', function() {
        togglePasswordVisibility(AuthDOM.loginPassword, AuthDOM.loginPasswordToggle);
    });
    
    AuthDOM.signupPasswordToggle.addEventListener('click', function() {
        togglePasswordVisibility(AuthDOM.signupPassword, AuthDOM.signupPasswordToggle);
    });
    
    AuthDOM.signupConfirmToggle.addEventListener('click', function() {
        togglePasswordVisibility(AuthDOM.signupConfirmPassword, AuthDOM.signupConfirmToggle);
    });
    
    // Password strength indicator
    AuthDOM.signupPassword.addEventListener('input', function(e) {
        updatePasswordStrength(e.target.value);
    });
    
    // Navigation links
    AuthDOM.navLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            var page = link.dataset.page;
            navigateTo(page);
            
            AuthDOM.navLinks.forEach(function(l) { l.classList.remove('active'); });
            link.classList.add('active');
        });
    });
    
    // Mobile nav buttons
    AuthDOM.mobileNavBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var page = btn.dataset.page;
            if (page) {
                navigateTo(page);
                AuthDOM.mobileNavBtns.forEach(function(b) { b.classList.remove('active'); });
                btn.classList.add('active');
            }
        });
    });
    
    // Dashboard quick actions
    if (AuthDOM.newQuestionBtn) {
        AuthDOM.newQuestionBtn.addEventListener('click', function() {
            navigateTo('home');
        });
    }
    
    if (AuthDOM.viewHistoryBtn) {
        AuthDOM.viewHistoryBtn.addEventListener('click', function() {
            navigateTo('home');
        });
    }
    
    if (AuthDOM.exportDataBtn) {
        AuthDOM.exportDataBtn.addEventListener('click', function() {
            exportUserData();
        });
    }
    
    if (AuthDOM.shareProgressBtn) {
        AuthDOM.shareProgressBtn.addEventListener('click', function() {
            shareProgress();
        });
    }
    
    if (AuthDOM.clearBookmarksBtn) {
        AuthDOM.clearBookmarksBtn.addEventListener('click', function() {
            if (confirm('Clear all bookmarks?')) {
                AuthState.bookmarks = [];
                saveAuthState();
                renderBookmarks();
            }
        });
    }
    
    // Search and filter
    if (AuthDOM.questionSearch) {
        AuthDOM.questionSearch.addEventListener('input', function(e) {
            filterQuestions(e.target.value, AuthDOM.subjectFilter.value);
        });
    }
    
    if (AuthDOM.subjectFilter) {
        AuthDOM.subjectFilter.addEventListener('change', function(e) {
            filterQuestions(AuthDOM.questionSearch.value, e.target.value);
        });
    }
    
    // Social login handlers
    if (AuthDOM.googleLoginBtn) {
        AuthDOM.googleLoginBtn.addEventListener('click', function() { handleSocialLogin('google'); });
    }
    if (AuthDOM.googleSignupBtn) {
        AuthDOM.googleSignupBtn.addEventListener('click', function() { handleSocialLogin('google'); });
    }
    if (AuthDOM.twitterLoginBtn) {
        AuthDOM.twitterLoginBtn.addEventListener('click', function() { handleSocialLogin('twitter'); });
    }
    if (AuthDOM.twitterSignupBtn) {
        AuthDOM.twitterSignupBtn.addEventListener('click', function() { handleSocialLogin('twitter'); });
    }
    if (AuthDOM.linkedinLoginBtn) {
        AuthDOM.linkedinLoginBtn.addEventListener('click', function() { handleSocialLogin('linkedin'); });
    }
    if (AuthDOM.linkedinSignupBtn) {
        AuthDOM.linkedinSignupBtn.addEventListener('click', function() { handleSocialLogin('linkedin'); });
    }
}

function handleLogin() {
    var email = AuthDOM.loginEmail.value.trim();
    var password = AuthDOM.loginPassword.value;
    
    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    AuthState.isLoggedIn = true;
    AuthState.user = {
        name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, function(l) { return l.toUpperCase(); }),
        email: email
    };
    
    if (AuthState.stats.totalSessions === 0) {
        AuthState.stats.totalSessions = 1;
        AuthState.stats.streak = 1;
    }
    
    saveAuthState();
    updateAuthUI();
    closeModal(AuthDOM.loginModal);
    AuthDOM.loginForm.reset();
    alert('Welcome back, ' + AuthState.user.name + '!');
}

function handleSignup() {
    var name = AuthDOM.signupName.value.trim();
    var email = AuthDOM.signupEmail.value.trim();
    var password = AuthDOM.signupPassword.value;
    var confirmPassword = AuthDOM.signupConfirmPassword.value;
    
    if (!name || !email || !password || !confirmPassword) {
        alert('Please fill in all fields');
        return;
    }
    
    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }
    
    if (password.length < 8) {
        alert('Password must be at least 8 characters');
        return;
    }
    
    if (!AuthDOM.acceptTerms.checked) {
        alert('Please accept the Terms of Service and Privacy Policy');
        return;
    }
    
    AuthState.isLoggedIn = true;
    AuthState.user = {
        name: name,
        email: email
    };
    
    AuthState.stats = {
        totalQuestions: 0,
        totalSessions: 1,
        totalTime: 0,
        streak: 1
    };
    
    saveAuthState();
    updateAuthUI();
    closeModal(AuthDOM.signupModal);
    AuthDOM.signupForm.reset();
    resetPasswordStrength();
    alert('Welcome to EduSolve, ' + name + '!');
}

function handleSocialLogin(provider) {
    var providerNames = {
        google: 'Gmail',
        twitter: 'X',
        linkedin: 'LinkedIn'
    };
    
    AuthState.isLoggedIn = true;
    AuthState.user = {
        name: provider.charAt(0).toUpperCase() + provider.slice(1) + ' User',
        email: 'user@' + provider + '.com',
        provider: provider
    };
    
    AuthState.stats = {
        totalQuestions: 0,
        totalSessions: 1,
        totalTime: 0,
        streak: 1
    };
    
    saveAuthState();
    updateAuthUI();
    closeModal(AuthDOM.loginModal);
    closeModal(AuthDOM.signupModal);
    alert('Welcome! You have logged in with ' + providerNames[provider] + '!');
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        AuthState.isLoggedIn = false;
        AuthState.user = null;
        
        localStorage.removeItem('edusolve_user');
        
        updateAuthUI();
        navigateTo('home');
        
        AuthDOM.navLinks.forEach(function(l) { l.classList.remove('active'); });
        document.querySelector('.nav-link[data-page="home"]').classList.add('active');
    }
}

function togglePasswordVisibility(input, button) {
    var type = input.type === 'password' ? 'text' : 'password';
    input.type = type;
    button.innerHTML = type === 'password' ? '<i data-lucide="eye"></i>' : '<i data-lucide="eye-off"></i>';
    lucide.createIcons();
}

function updatePasswordStrength(password) {
    var strength = 0;
    
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    var fill = AuthDOM.passwordStrength.querySelector('.strength-fill');
    fill.setAttribute('data-strength', Math.min(strength, 4));
}

function resetPasswordStrength() {
    var fill = AuthDOM.passwordStrength.querySelector('.strength-fill');
    fill.setAttribute('data-strength', '0');
}

// ========================================
// Dashboard Functions
// ========================================

function navigateTo(page) {
    // Get page sections
    var howItWorksSection = document.getElementById('howItWorksSection');
    var aboutSection = document.getElementById('aboutSection');
    
    // Hide all page sections first
    AuthDOM.dashboardSection.classList.remove('active');
    AuthDOM.mainContent.classList.remove('dashboard-open');
    
    if (howItWorksSection) howItWorksSection.classList.remove('active');
    if (aboutSection) aboutSection.classList.remove('active');
    
    // Reset main content display - hide it by default for page sections
    AuthDOM.mainContent.style.display = 'none';
    
    if (page === 'dashboard') {
        AuthDOM.dashboardSection.classList.add('active');
        AuthDOM.mainContent.classList.add('dashboard-open');
        AuthDOM.mainContent.style.display = 'flex';
    } else if (page === 'how-it-works') {
        if (howItWorksSection) {
            howItWorksSection.classList.add('active');
        }
    } else if (page === 'about') {
        if (aboutSection) {
            aboutSection.classList.add('active');
        }
    } else {
        // Default to home - show main content
        AuthDOM.mainContent.style.display = 'flex';
    }
}

function updateDashboard() {
    if (AuthDOM.totalQuestions) {
        AuthDOM.totalQuestions.textContent = AuthState.stats.totalQuestions;
    }
    if (AuthDOM.totalSessions) {
        AuthDOM.totalSessions.textContent = AuthState.stats.totalSessions;
    }
    if (AuthDOM.totalTime) {
        AuthDOM.totalTime.textContent = AuthState.stats.totalTime + 'h';
    }
    if (AuthDOM.currentStreak) {
        AuthDOM.currentStreak.textContent = AuthState.stats.streak;
    }
    
    if (AuthState.user && AuthDOM.dashboardUserName) {
        AuthDOM.dashboardUserName.textContent = AuthState.user.name.split(' ')[0];
    }
    
    renderQuestions();
    renderBookmarks();
}

function setCurrentDate() {
    if (AuthDOM.currentDate) {
        var now = new Date();
        var options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        AuthDOM.currentDate.textContent = now.toLocaleDateString('en-US', options);
    }
}

function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Helper function to format timestamps (also used in auth-dashboard)
function formatTimestamp(isoString) {
    if (!isoString) return new Date().toLocaleDateString();
    
    var date = new Date(isoString);
    var now = new Date();
    var diffMs = now - date;
    var diffMins = Math.floor(diffMs / 60000);
    var diffHours = Math.floor(diffMs / 3600000);
    var diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return diffMins + 'm ago';
    if (diffHours < 24) return diffHours + 'h ago';
    if (diffDays < 7) return diffDays + 'd ago';
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function renderQuestions() {
    if (!AuthDOM.questionsList) return;
    
    var userQuestions = [];
    if (typeof AppState !== 'undefined' && AppState.chatHistory) {
        userQuestions = AppState.chatHistory.filter(function(msg) { return msg.role === 'user'; });
    }
    
    if (userQuestions.length === 0) {
        AuthDOM.questionsList.innerHTML = '<div class="empty-state"><i data-lucide="message-circle"></i><p>No questions yet. Start asking!</p></div>';
    } else {
        var html = userQuestions.slice(-10).reverse().map(function(q) {
            var subject = (typeof AppState !== 'undefined' && AppState.context && AppState.context.subject) ? AppState.context.subject : 'General';
            var subjectName = (typeof SYLLABUS_DATA !== 'undefined' && SYLLABUS_DATA[subject]) ? SYLLABUS_DATA[subject].name : subject;
            var timestamp = q.timestamp ? formatTimestamp(q.timestamp) : new Date().toLocaleDateString();
            
            return '<div class="question-item" data-question="' + escapeHtml(q.content) + '">' +
                '<i data-lucide="help-circle"></i>' +
                '<div class="question-content">' +
                '<div class="question-text">' + escapeHtml(q.content) + '</div>' +
                '<div class="question-meta">' +
                '<span class="question-subject">' + subjectName + '</span>' +
                '<span class="question-time"><i data-lucide="clock"></i> ' + timestamp + '</span>' +
                '</div></div>' +
                '<div class="bookmark-actions">' +
                '<button class="bookmark-btn" onclick="toggleBookmark(\'' + escapeHtml(q.content) + '\')">' +
                '<i data-lucide="bookmark"></i></button></div></div>';
        }).join('');
        
        AuthDOM.questionsList.innerHTML = html;
    }
    
    lucide.createIcons();
}

function renderBookmarks() {
    if (!AuthDOM.bookmarksList) return;
    
    if (AuthState.bookmarks.length === 0) {
        AuthDOM.bookmarksList.innerHTML = '<div class="empty-state"><i data-lucide="bookmark"></i><p>No bookmarks yet. Save important questions!</p></div>';
    } else {
        var html = AuthState.bookmarks.map(function(b) {
            return '<div class="bookmark-item">' +
                '<i data-lucide="bookmark"></i>' +
                '<div class="bookmark-content">' +
                '<div class="bookmark-text">' + escapeHtml(b) + '</div>' +
                '<div class="bookmark-meta"><span>Bookmarked</span></div>' +
                '</div>' +
                '<div class="bookmark-actions">' +
                '<button class="bookmark-btn bookmarked" onclick="toggleBookmark(\'' + escapeHtml(b) + '\')">' +
                '<i data-lucide="bookmark"></i></button></div></div>';
        }).join('');
        
        AuthDOM.bookmarksList.innerHTML = html;
    }
    
    lucide.createIcons();
}

function toggleBookmark(question) {
    var index = AuthState.bookmarks.indexOf(question);
    if (index > -1) {
        AuthState.bookmarks.splice(index, 1);
    } else {
        AuthState.bookmarks.push(question);
    }
    saveAuthState();
    renderBookmarks();
    renderQuestions();
}

function filterQuestions(searchText, subject) {
    var items = AuthDOM.questionsList.querySelectorAll('.question-item');
    
    items.forEach(function(item) {
        var text = item.dataset.question.toLowerCase();
        var matchesSearch = !searchText || text.includes(searchText.toLowerCase());
        var matchesSubject = !subject || true;
        
        item.style.display = matchesSearch && matchesSubject ? 'flex' : 'none';
    });
}

function exportUserData() {
    var data = {
        user: AuthState.user,
        stats: AuthState.stats,
        bookmarks: AuthState.bookmarks,
        chatHistory: typeof AppState !== 'undefined' ? AppState.chatHistory : [],
        context: typeof AppState !== 'undefined' ? AppState.context : {},
        exportedAt: new Date().toISOString()
    };
    
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'edusolve_data.json';
    a.click();
    URL.revokeObjectURL(url);
}

function shareProgress() {
    var text = 'My EduSolve Progress:\n\nQuestions: ' + AuthState.stats.totalQuestions + '\nStudy Time: ' + AuthState.stats.totalTime + 'h\nStreak: ' + AuthState.stats.streak + ' days\n\nLearning made easy with @EduSolve!';

    if (navigator.share) {
        navigator.share({
            title: 'My EduSolve Progress',
            text: text
        }).catch(function(err) { console.log('Share cancelled'); });
    } else {
        navigator.clipboard.writeText(text).then(function() {
            alert('Progress copied to clipboard!');
        }).catch(function(err) {
            console.error('Failed to copy:', err);
        });
    }
}

// ========================================
// Modal Helper Functions
// ========================================

function openModal(modal) {
    modal.classList.add('active');
}

function closeModal(modal) {
    modal.classList.remove('active');
}

// Close modals on outside click
document.querySelectorAll('.modal-overlay').forEach(function(overlay) {
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            overlay.classList.remove('active');
        }
    });
});

// Initialize auth when DOM is ready
document.addEventListener('DOMContentLoaded', initAuth);
