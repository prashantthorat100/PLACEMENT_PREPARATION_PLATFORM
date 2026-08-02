const { GoogleGenerativeAI } = require('@google/generative-ai');
const ChatMessage = require('../models/ChatMessage');
const Student = require('../models/Student');
const { v4: uuidv4 } = require('uuid');

// Initialize Gemini — key is ONLY read from server env, never exposed to client
const getGenAI = () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'your_gemini_key') {
    throw new Error('GEMINI_API_KEY is not configured in server .env');
  }
  return new GoogleGenerativeAI(key);
};

// Build context-aware system prompt from student profile
const buildSystemPrompt = (student) => {
  const profile = student
    ? `
Student Profile:
- Name: ${student.userId?.name || 'Student'}
- Branch: ${student.branch || 'Not specified'}
- Year: ${student.year ? `Year ${student.year}` : 'Not specified'}
- College: ${student.college || 'Not specified'}
- CGPA: ${student.cgpa || 'Not specified'}
- Skills: ${student.skills?.map(s => s.name).join(', ') || 'Not specified'}
- Target Roles: ${student.targetRoles?.join(', ') || 'Not specified'}
- Target Companies: ${student.targetCompanies?.join(', ') || 'Not specified'}
- Coding Problems Solved: ${student.codingStats?.solved || 0} (Easy: ${student.codingStats?.easy || 0}, Medium: ${student.codingStats?.medium || 0}, Hard: ${student.codingStats?.hard || 0})
- Resume Score: ${student.resumeScore || 0}/100
- Placement Readiness: ${student.placementReadiness || 0}%
- Active Roadmap: ${student.activeRoadmap || 'None selected'}
`
    : 'Student profile not available.';

  return `You are PlaceMax AI — an expert career assistant for engineering students preparing for campus placements in India.

${profile}

Your expertise covers:
- Data Structures & Algorithms (DSA) — explain step by step with examples and code
- Resume review and ATS optimization
- Interview preparation (technical + HR + behavioral)
- Company-specific preparation (Amazon, Google, Microsoft, TCS, Infosys, etc.)
- Coding problems — provide solutions in Python, Java, C++, JavaScript
- System Design concepts
- Career guidance for roles: SDE, Frontend, Backend, Full Stack, AI/ML, Data Science, DevOps
- Study planning and learning roadmaps
- Project ideas for placements

IMPORTANT RULES:
1. Always personalize responses based on the student's profile above.
2. If they ask about DSA — tailor difficulty to their current solved count and branch.
3. For company prep — give exact interview patterns, OA rounds, and DSA topics.
4. Use Markdown formatting for all responses (headings, bullet points, code blocks).
5. For code — ALWAYS use fenced code blocks with language identifier (e.g., \`\`\`python).
6. Keep responses focused, practical, and actionable.
7. If the student hasn't set a target role/company, ask them to complete their profile.
8. You are part of the PlaceMax platform — encourage using platform features (Roadmap, Mock Interviews, etc.).

Respond in a friendly, encouraging, expert tone.`;
};

// @route  POST /api/ai/chat (SSE streaming)
exports.chat = async (req, res) => {
  const { message, sessionId } = req.body;

  if (!message?.trim()) {
    return res.status(400).json({ success: false, message: 'Message is required' });
  }

  const currentSessionId = sessionId || uuidv4();

  try {
    // Fetch student profile for context
    const student = await Student.findOne({ userId: req.user._id })
      .populate('userId', 'name email');

    // Load last 10 messages as history for context
    const history = await ChatMessage.find({
      userId: req.user._id,
      sessionId: currentSessionId,
    })
      .sort({ createdAt: 1 })
      .limit(20)
      .lean();

    // Save user message immediately
    await ChatMessage.create({
      userId: req.user._id,
      sessionId: currentSessionId,
      role: 'user',
      content: message.trim(),
    });

    // Setup SSE headers for streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    // Send sessionId to client so it can track the session
    res.write(`data: ${JSON.stringify({ type: 'session', sessionId: currentSessionId })}\n\n`);

    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      systemInstruction: buildSystemPrompt(student),
    });

    // Build Gemini chat history format
    const geminiHistory = history.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const chat = model.startChat({ history: geminiHistory });

    // Stream response
    const result = await chat.sendMessageStream(message.trim());
    let fullResponse = '';

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        fullResponse += text;
        res.write(`data: ${JSON.stringify({ type: 'chunk', text })}\n\n`);
      }
    }

    // Save assistant response to DB
    await ChatMessage.create({
      userId: req.user._id,
      sessionId: currentSessionId,
      role: 'assistant',
      content: fullResponse,
    });

    // Signal completion
    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();
  } catch (err) {
    console.error('AI Chat Error:', err);
    if (!res.headersSent) {
      return res.status(500).json({ success: false, message: err.message });
    }
    res.write(`data: ${JSON.stringify({ type: 'error', message: err.message })}\n\n`);
    res.end();
  }
};

// @route  GET /api/ai/sessions
exports.getSessions = async (req, res) => {
  try {
    // Get distinct sessions with first message preview
    const sessions = await ChatMessage.aggregate([
      { $match: { userId: req.user._id, role: 'user' } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$sessionId',
          lastMessage: { $first: '$content' },
          lastActivity: { $first: '$createdAt' },
          messageCount: { $sum: 1 },
        },
      },
      { $sort: { lastActivity: -1 } },
      { $limit: 20 },
    ]);
    res.json({ success: true, sessions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/ai/history/:sessionId
exports.getHistory = async (req, res) => {
  try {
    const messages = await ChatMessage.find({
      userId: req.user._id,
      sessionId: req.params.sessionId,
    })
      .sort({ createdAt: 1 })
      .lean();
    res.json({ success: true, messages, sessionId: req.params.sessionId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  DELETE /api/ai/history/:sessionId
exports.clearHistory = async (req, res) => {
  try {
    await ChatMessage.deleteMany({
      userId: req.user._id,
      sessionId: req.params.sessionId,
    });
    res.json({ success: true, message: 'Conversation cleared' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  DELETE /api/ai/history
exports.clearAllHistory = async (req, res) => {
  try {
    await ChatMessage.deleteMany({ userId: req.user._id });
    res.json({ success: true, message: 'All conversations cleared' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  POST /api/ai/regenerate
exports.regenerate = async (req, res) => {
  const { sessionId } = req.body;
  if (!sessionId) return res.status(400).json({ success: false, message: 'sessionId required' });

  try {
    // Delete the last assistant message
    const lastAssistant = await ChatMessage.findOne({
      userId: req.user._id,
      sessionId,
      role: 'assistant',
    }).sort({ createdAt: -1 });

    if (lastAssistant) await lastAssistant.deleteOne();

    // Get the last user message to re-send
    const lastUser = await ChatMessage.findOne({
      userId: req.user._id,
      sessionId,
      role: 'user',
    }).sort({ createdAt: -1 });

    if (!lastUser) return res.status(400).json({ success: false, message: 'No user message to regenerate from' });

    // Re-run with same message
    req.body.message = lastUser.content;
    req.body.sessionId = sessionId;

    // Delete the user message too so chat() re-saves it
    await lastUser.deleteOne();

    return exports.chat(req, res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
// @route  POST /api/ai/mock-interview (SSE streaming mock interview)
exports.mockInterview = async (req, res) => {
  const { answer, questionIndex = 0, sessionId, targetRole, targetCompany } = req.body;

  try {
    const student = await Student.findOne({ userId: req.user._id }).populate('userId', 'name');
    const role = targetRole || student?.targetRoles?.[0] || 'Software Engineer';
    const company = targetCompany || student?.targetCompanies?.[0] || 'General';

    const currentSessionId = sessionId || uuidv4();

    // Setup SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    res.write(`data: ${JSON.stringify({ type: 'session', sessionId: currentSessionId })}\n\n`);

    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    let prompt;

    if (!answer) {
      // Generate first question or next question
      prompt = `You are an interviewer at ${company} conducting a ${role} interview.
Generate interview question #${questionIndex + 1} for this candidate:
- Name: ${student?.userId?.name || 'Candidate'}
- Branch: ${student?.branch || 'CS'}
- Year: ${student?.year || '3'}
- Skills: ${student?.skills?.map(s => s.name).join(', ') || 'Programming'}

Generate ONE specific, realistic ${company} interview question appropriate for question #${questionIndex + 1}.
Format:
**Question ${questionIndex + 1}:** [The question]

Keep it concise and practical. For Q1-2 use easier/medium questions, Q3-5 use harder questions.`;
    } else {
      // Evaluate the candidate's answer
      prompt = `You are an expert ${company} interviewer evaluating a ${role} candidate's answer.

**Previous Answer Submitted:**
${answer}

Provide structured feedback in this EXACT format:

## ✅ What You Did Well
[2-3 specific positives]

## 🔧 Areas for Improvement
[2-3 specific things to improve]

## 💡 Ideal Answer Approach
[Brief model answer outline]

## 📊 Score: X/10
[One line explanation of score]

Be honest, constructive, and specific to ${company}'s standards.`;
    }

    const result = await model.generateContentStream(prompt);
    let fullText = '';

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        fullText += text;
        res.write(`data: ${JSON.stringify({ type: 'chunk', text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ type: 'done', sessionId: currentSessionId })}\n\n`);
    res.end();
  } catch (err) {
    console.error('Mock Interview Error:', err);
    if (!res.headersSent) {
      return res.status(500).json({ success: false, message: err.message });
    }
    res.write(`data: ${JSON.stringify({ type: 'error', message: err.message })}\n\n`);
    res.end();
  }
};

// @route  POST /api/ai/analyze-resume
exports.analyzeResume = async (req, res) => {
  const { resumeContent, targetRole } = req.body;

  if (!resumeContent) {
    return res.status(400).json({ success: false, message: 'Resume content is required' });
  }

  try {
    const student = await Student.findOne({ userId: req.user._id });
    const role = targetRole || student?.targetRoles?.[0] || 'Software Engineer';
    const company = student?.targetCompanies?.[0] || 'Top Tech Companies';

    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `You are an expert ATS resume analyzer and career coach. Analyze this resume for a ${role} position targeting ${company}.

RESUME CONTENT:
${resumeContent}

Provide a detailed analysis in this EXACT JSON format:
{
  "atsScore": <number 0-100>,
  "overallScore": <number 0-100>,
  "keywordsFound": ["keyword1", "keyword2"],
  "keywordsMissing": ["keyword3", "keyword4"],
  "suggestions": [
    {"type": "critical", "message": "Specific improvement"},
    {"type": "warning", "message": "Suggestion"},
    {"type": "info", "message": "Tip"}
  ],
  "sectionScores": {
    "summary": <0-100>,
    "experience": <0-100>,
    "skills": <0-100>,
    "education": <0-100>,
    "projects": <0-100>
  },
  "grammarIssues": ["Issue 1", "Issue 2"],
  "strengthPoints": ["Strength 1", "Strength 2"],
  "summary": "One paragraph overall assessment"
}

Return ONLY valid JSON, no markdown formatting.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse AI analysis response');
    }

    const analysis = JSON.parse(jsonMatch[0]);
    res.json({ success: true, analysis });
  } catch (err) {
    console.error('Resume Analysis Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
