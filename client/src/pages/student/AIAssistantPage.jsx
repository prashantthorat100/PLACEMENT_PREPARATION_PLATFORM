import AIChatWidget from '../../components/ai/AIChatWidget'

export default function AIAssistantPage() {
  return (
    <div className="animate-fade-in" style={{ height: '100%' }}>
      <div style={{ marginBottom: '1.2rem' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>
          🤖 AI Career Assistant
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: '0.88rem' }}>
          Powered by Gemini · Personalized to your profile · DSA · Resume · Interview Prep
        </p>
      </div>
      <AIChatWidget fullPage={true} />
    </div>
  )
}
