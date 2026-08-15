import { useState, useRef, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import {
  Sparkles, X, Send, Trash2, RefreshCw, Copy, Check,
  Plus, ChevronDown, MessageSquare, Minimize2, Maximize2
} from 'lucide-react'
import {
  addUserMessage, startStreaming, appendStreamChunk, finishStreaming,
  setError, newSession, removeLastAssistantMessage, fetchSessions,
  loadSession, clearSession
} from '../../store/aiSlice'
import './AIChatWidget.css'

const SUGGESTED_PROMPTS = [
  '🎯 What companies should I target based on my profile?',
  '💻 Explain Dynamic Programming with examples',
  '📄 Review my resume and suggest improvements',
  '🏢 How to prepare for Amazon SDE interviews?',
  '🗺️ Create a 3-month roadmap for Full Stack Developer',
  '🤔 Top 10 HR interview questions with answers',
  '⚡ Solve Two Sum problem in Python with explanation',
  '📊 What DSA topics are asked at Google?',
]

// Markdown renderer with syntax highlighting
const MarkdownMessage = ({ content }) => (
  <ReactMarkdown
    className="ai-markdown"
    components={{
      code({ node, className, children, ...props }) {
        const match = /language-(\w+)/.exec(className || '')
        const isBlock = node?.position?.start?.line !== node?.position?.end?.line || match
        return isBlock && match ? (
          <div className="code-block-wrapper">
            <div className="code-block-header">
              <span className="code-lang">{match[1]}</span>
              <CopyCodeButton code={String(children).replace(/\n$/, '')} />
            </div>
            <SyntaxHighlighter
              style={oneDark}
              language={match[1]}
              PreTag="div"
              customStyle={{ margin: 0, borderRadius: '0 0 8px 8px', fontSize: '0.82rem' }}
              {...props}
            >
              {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
          </div>
        ) : (
          <code className="ai-inline-code" {...props}>{children}</code>
        )
      },
    }}
  >
    {content}
  </ReactMarkdown>
)

const CopyCodeButton = ({ code }) => {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button className="copy-code-btn" onClick={handleCopy}>
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'Copied!' : 'Copy'}
    </button>
  )
}

const CopyResponseButton = ({ content }) => {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button className="msg-action-btn" onClick={handleCopy} title="Copy response">
      {copied ? <Check size={13} /> : <Copy size={13} />}
    </button>
  )
}

export default function AIChatWidget({ fullPage = false }) {
  const dispatch = useDispatch()
  const { messages, isStreaming, streamingText, error, sessionId, sessions } = useSelector(s => s.ai)
  const { user } = useSelector(s => s.auth)

  const [isOpen, setIsOpen] = useState(fullPage)
  const [isExpanded, setIsExpanded] = useState(fullPage)
  const [input, setInput] = useState('')
  const [showSessions, setShowSessions] = useState(false)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const abortRef = useRef(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => { scrollToBottom() }, [messages, streamingText, scrollToBottom])

  useEffect(() => {
    if (isOpen && sessions.length === 0) {
      dispatch(fetchSessions())
    }
  }, [isOpen, dispatch, sessions.length])

  const sendMessage = useCallback(async (messageText) => {
    const text = (messageText || input).trim()
    if (!text || isStreaming) return

    setInput('')
    dispatch(addUserMessage(text))
    dispatch(startStreaming())

    try {
      const token = localStorage.getItem('token')
      const controller = new AbortController()
      abortRef.current = controller

      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: text, sessionId }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const errData = await response.json()
        dispatch(setError(errData.message || 'Failed to get response'))
        return
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          try {
            const data = JSON.parse(line.slice(6))
            if (data.type === 'chunk') {
              dispatch(appendStreamChunk(data.text))
            } else if (data.type === 'done') {
              dispatch(finishStreaming())
              dispatch(fetchSessions())
            } else if (data.type === 'error') {
              dispatch(setError(data.message))
            }
          } catch {
            // ignore malformed SSE lines
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        dispatch(setError(err.message || 'Connection failed'))
      }
    }
  }, [input, isStreaming, sessionId, dispatch])

  const handleRegenerate = useCallback(async () => {
    if (isStreaming) return
    // Remove the last assistant message from UI
    dispatch(removeLastAssistantMessage())
    dispatch(startStreaming())

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/ai/regenerate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ sessionId }),
      })

      if (!response.ok) {
        dispatch(setError('Regeneration failed'))
        return
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n')
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          try {
            const data = JSON.parse(line.slice(6))
            if (data.type === 'chunk') dispatch(appendStreamChunk(data.text))
            else if (data.type === 'done') dispatch(finishStreaming())
            else if (data.type === 'error') dispatch(setError(data.message))
          } catch { /* ignore */ }
        }
      }
    } catch (err) {
      dispatch(setError(err.message || 'Regeneration failed'))
    }
  }, [isStreaming, sessionId, dispatch])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleNewChat = () => {
    if (abortRef.current) abortRef.current.abort()
    dispatch(newSession())
  }

  const handleLoadSession = (sid) => {
    dispatch(loadSession(sid))
    setShowSessions(false)
  }

  const handleClearSession = (sid, e) => {
    e.stopPropagation()
    dispatch(clearSession(sid))
  }

  const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const isEmpty = messages.length === 0 && !isStreaming

  // --- Floating Button (when not full page) ---
  if (!fullPage) {
    return (
      <>
        {/* Floating AI Button */}
        {!isOpen && (
          <button
            className="ai-float-btn"
            onClick={() => setIsOpen(true)}
            title="Open AI Career Assistant"
          >
            <Sparkles size={22} />
            <span className="ai-float-label">AI Assistant</span>
          </button>
        )}

        {/* Chat Panel */}
        {isOpen && (
          <div className={`ai-panel ${isExpanded ? 'ai-panel-expanded' : ''}`}>
            <ChatPanel
              isEmpty={isEmpty}
              messages={messages}
              isStreaming={isStreaming}
              streamingText={streamingText}
              error={error}
              input={input}
              setInput={setInput}
              inputRef={inputRef}
              messagesEndRef={messagesEndRef}
              sessions={sessions}
              showSessions={showSessions}
              setShowSessions={setShowSessions}
              sessionId={sessionId}
              getGreeting={getGreeting}
              user={user}
              onSend={sendMessage}
              onKeyDown={handleKeyDown}
              onRegenerate={handleRegenerate}
              onNewChat={handleNewChat}
              onLoadSession={handleLoadSession}
              onClearSession={handleClearSession}
              onClose={() => setIsOpen(false)}
              onToggleExpand={() => setIsExpanded(e => !e)}
              isExpanded={isExpanded}
              fullPage={false}
            />
          </div>
        )}
      </>
    )
  }

  // Full-page mode
  return (
    <div className="ai-fullpage">
      <div className="ai-fullpage-sidebar">
        <button className="btn btn-primary new-chat-btn" onClick={handleNewChat}>
          <Plus size={16} /> New Chat
        </button>
        <div className="session-list">
          {sessions.length === 0 ? (
            <p className="no-sessions">No previous chats</p>
          ) : (
            sessions.map(sess => (
              <div
                key={sess._id}
                className={`session-item ${sess._id === sessionId ? 'active' : ''}`}
                onClick={() => handleLoadSession(sess._id)}
              >
                <MessageSquare size={14} />
                <span>{sess.lastMessage?.slice(0, 35) || 'New conversation'}…</span>
                <button
                  className="session-del"
                  onClick={(e) => handleClearSession(sess._id, e)}
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      <div className="ai-fullpage-main">
        <ChatPanel
          isEmpty={isEmpty}
          messages={messages}
          isStreaming={isStreaming}
          streamingText={streamingText}
          error={error}
          input={input}
          setInput={setInput}
          inputRef={inputRef}
          messagesEndRef={messagesEndRef}
          sessions={sessions}
          showSessions={showSessions}
          setShowSessions={setShowSessions}
          sessionId={sessionId}
          getGreeting={getGreeting}
          user={user}
          onSend={sendMessage}
          onKeyDown={handleKeyDown}
          onRegenerate={handleRegenerate}
          onNewChat={handleNewChat}
          onLoadSession={handleLoadSession}
          onClearSession={handleClearSession}
          onClose={null}
          onToggleExpand={null}
          isExpanded={true}
          fullPage={true}
        />
      </div>
    </div>
  )
}

// Shared chat panel used in both floating + full-page modes
function ChatPanel({
  isEmpty, messages, isStreaming, streamingText, error,
  input, setInput, inputRef, messagesEndRef,
  sessions, showSessions, setShowSessions, sessionId,
  getGreeting, user,
  onSend, onKeyDown, onRegenerate, onNewChat,
  onLoadSession, onClearSession,
  onClose, onToggleExpand, isExpanded, fullPage
}) {
  const lastMsg = messages[messages.length - 1]
  const canRegenerate = !isStreaming && lastMsg?.role === 'assistant'

  return (
    <div className="ai-chat-panel">
      {/* Header */}
      <div className="ai-chat-header">
        <div className="ai-header-left">
          <div className="ai-avatar">
            <Sparkles size={16} />
          </div>
          <div>
            <p className="ai-header-title">PlaceMax AI</p>
            <p className="ai-header-sub">Career Assistant · Gemini</p>
          </div>
        </div>
        <div className="ai-header-actions">
          <button className="ai-icon-btn" onClick={onNewChat} title="New chat">
            <Plus size={16} />
          </button>
          {!fullPage && onToggleExpand && (
            <button className="ai-icon-btn" onClick={onToggleExpand} title="Expand">
              {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          )}
          {!fullPage && onClose && (
            <button className="ai-icon-btn" onClick={onClose} title="Close">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="ai-messages">
        {isEmpty ? (
          <div className="ai-welcome">
            <div className="ai-welcome-icon">
              <Sparkles size={32} />
            </div>
            <h3>{getGreeting()}, {user?.name?.split(' ')[0] || 'there'}! 👋</h3>
            <p>I'm your AI Career Assistant. Ask me anything about placement prep, DSA, resume, or career guidance.</p>
            <div className="suggested-prompts">
              {SUGGESTED_PROMPTS.map((p, i) => (
                <button key={i} className="suggested-prompt" onClick={() => onSend(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div key={i} className={`ai-msg ai-msg-${msg.role}`}>
                <div className="ai-msg-avatar">
                  {msg.role === 'assistant' ? <Sparkles size={14} /> : user?.name?.[0] || 'S'}
                </div>
                <div className="ai-msg-content">
                  {msg.role === 'assistant' ? (
                    <MarkdownMessage content={msg.content} />
                  ) : (
                    <p>{msg.content}</p>
                  )}
                  {msg.role === 'assistant' && (
                    <div className="msg-actions">
                      <CopyResponseButton content={msg.content} />
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Streaming assistant message */}
            {isStreaming && (
              <div className="ai-msg ai-msg-assistant">
                <div className="ai-msg-avatar"><Sparkles size={14} /></div>
                <div className="ai-msg-content">
                  {streamingText ? (
                    <MarkdownMessage content={streamingText} />
                  ) : (
                    <div className="typing-indicator">
                      <span /><span /><span />
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {error && (
          <div className="ai-error">
            <p>⚠️ {error}</p>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Regenerate */}
      {canRegenerate && (
        <div className="ai-regenerate-bar">
          <button className="btn btn-ghost btn-sm" onClick={onRegenerate}>
            <RefreshCw size={13} /> Regenerate response
          </button>
        </div>
      )}

      {/* Input */}
      <div className="ai-input-area">
        <div className="ai-input-wrapper">
          <textarea
            ref={inputRef}
            className="ai-textarea"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask about DSA, resume, companies, roadmap…"
            rows={1}
            disabled={isStreaming}
          />
          <button
            className={`ai-send-btn ${(!input.trim() || isStreaming) ? 'disabled' : ''}`}
            onClick={() => onSend()}
            disabled={!input.trim() || isStreaming}
          >
            <Send size={16} />
          </button>
        </div>
        <p className="ai-input-hint">Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  )
}
