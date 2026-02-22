# Syllabus-Aware AI Doubt Resolver - Specification

## 1. Project Overview

**Project Name:** EduSolve - Syllabus-Aware AI Doubt Resolver

**Project Type:** Single-page web application

**Core Functionality:** An intelligent doubt resolution system that answers student questions based on their specific syllabus, prior lessons, and learning context. It provides step-by-step reasoning and adapts explanations to the learner's level.

**Target Users:** Students seeking clarification on academic topics within their curriculum

---

## 2. UI/UX Specification

### Layout Structure

**Header:**
- Logo/Brand name on left
- Navigation: Home | How It Works | About
- Theme toggle (light/dark)

**Main Content Area:**
- Left sidebar: Syllabus & Context Panel (collapsible)
- Center: Chat interface for doubt submission and responses
- Right panel: Step-by-step reasoning display

**Footer:**
- Minimal footer with copyright

### Responsive Breakpoints
- Desktop: > 1024px (3-column layout)
- Tablet: 768px - 1024px (2-column, sidebar becomes drawer)
- Mobile: < 768px (single column, bottom navigation)

### Visual Design

**Color Palette:**
- Background Primary: #0F0F1A (deep navy black)
- Background Secondary: #1A1A2E (dark purple-navy)
- Surface: #252542 (muted purple)
- Primary Accent: #FF6B6B (coral red - for CTAs)
- Secondary Accent: #4ECDC4 (teal - for highlights)
- Success: #6BCB77 (mint green)
- Warning: #FFE66D (warm yellow)
- Text Primary: #EAEAEA
- Text Secondary: #A0A0B0
- Border: #3D3D5C

**Typography:**
- Headings: 'Outfit', sans-serif (weights: 600, 700)
- Body: 'DM Sans', sans-serif (weights: 400, 500)
- Code/Technical: 'JetBrains Mono', monospace
- H1: 2.5rem
- H2: 1.75rem
- H3: 1.25rem
- Body: 1rem
- Small: 0.875rem

**Spacing System:**
- Base unit: 8px
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, 2xl: 48px

**Visual Effects:**
- Card shadows: 0 8px 32px rgba(0, 0, 0, 0.3)
- Hover lift: translateY(-2px) with shadow increase
- Glassmorphism on panels: backdrop-filter: blur(10px)
- Gradient accents on buttons
- Animated gradient border on focus states
- Smooth transitions: 0.3s ease

### Components

**1. Syllabus Selector Panel**
- Dropdown for subject selection
- File upload for custom syllabus (PDF/txt)
- Topic tags with checkboxes
- Prior lesson selector
- "Set Context" button

**2. Chat Interface**
- Message bubbles (user: right-aligned coral, AI: left-aligned with avatar)
- Typing indicator animation
- Input field with send button
- Attachment option for screenshots
- Character limit indicator
-


**3. Reasoning Display Panel**
- Collapsible step cards
- Step numbers with connecting lines
- Confidence indicators (progress bars)
- "Show less/more" toggle
- Citation links to syllabus

**4. Learner Profile Card**
- Name input
- Level selector (Beginner/Intermediate/Advanced)
- Learning style preference (Visual/Textual/Mixed)
- History of asked questions

**5. Floating Elements**
- Floating_orbs background animation
- Back to top button
- Help tooltip

---

## 3. Functionality Specification

### Core Features

**A. Context Setup**
1. Select subject from predefined list (Math, Physics, Chemistry, Biology, Computer Science, English, History)
2. Upload syllabus document (simulated parsing)
3. Select current topic/chapter
4. Mark prior completed topics
5. Set learner level

**B. Doubt Submission**
1. Text input for question
2. Optional: Upload image of problem
3. Auto-detect if question is off-syllabus (simulated)
4. Queue management for multiple questions

**C. AI Reasoning Engine (Simulated)**
1. Parse question for key concepts
2. Match against syllabus topics
3. Generate step-by-step solution
4. Include relevant examples from curriculum
5. Adapt explanation depth based on learner level

**D. Response Display**
1. Main answer with formatting
2. Expandable step-by-step reasoning
3. Related concepts suggestions
4. "Was this helpful?" feedback buttons
5. "Show more like this" option

### User Interactions

1. **First Visit:** Welcome modal → Context setup wizard
2. **Returning:** Load saved context → Chat history
3. **Asking Doubt:** Type → Submit → See typing → View response → Expand reasoning
4. **Adjusting Context:** Click sidebar → Modify settings → Auto-save

### Data Handling
- LocalStorage for saving context and chat history
- No backend required (all simulated)
- Export chat as PDF option

### Edge Cases
- Empty question: Show prompt
- Very long question: Truncate with warning
- Off-syllabus question: Warning message with suggestion
- No context set: Prompt to set context first
- Network simulation: Loading states

---

## 4. Acceptance Criteria

### Visual Checkpoints
- [ ] Dark theme with coral/teal accents visible
- [ ] Three-panel layout on desktop
- [ ] Glassmorphism effect on panels
- [ ] Floating animated orbs in background
- [ ] Smooth hover animations on buttons
- [ ] Typing indicator animation works

### Functional Checkpoints
- [ ] Can select subject and topics
- [ ] Can input and submit a question
- [ ] Shows simulated AI response
- [ ] Step-by-step reasoning is expandable
- [ ] Learner level affects explanation depth
- [ ] Context persists in localStorage
- [ ] Responsive on mobile

### Content Checkpoints
- [ ] Preloaded sample syllabus data
- [ ] Sample questions demonstrate context-awareness
- [ ] Reasoning steps show syllabus citations

---

## 5. Technical Implementation

**Stack:** HTML5, CSS3, Vanilla JavaScript (no frameworks)

**Files:**
- index.html - Main structure
- styles.css - All styling
- app.js - Application logic

**External Resources:**
- Google Fonts: Outfit, DM Sans, JetBrains Mono
- Lucide Icons (CDN)

**Simulated AI:**
- Predefined response templates
- Context-aware response selection
- Randomized step generation for realism
