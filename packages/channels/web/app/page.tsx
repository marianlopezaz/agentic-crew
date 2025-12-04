import Chat from '@/components/Chat';

export default function Home() {
  return (
    <main style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <header style={{
        padding: '1rem 1.5rem',
        borderBottom: '1px solid #334155',
        background: '#1e293b',
      }}>
        <h1 style={{
          margin: 0,
          fontSize: '1.25rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          🤖 Agentic Crew
          <span style={{
            fontSize: '0.75rem',
            fontWeight: 400,
            color: '#64748b',
            padding: '0.125rem 0.5rem',
            background: '#334155',
            borderRadius: '4px',
          }}>
            v0.1
          </span>
        </h1>
        <p style={{
          margin: '0.25rem 0 0',
          fontSize: '0.875rem',
          color: '#94a3b8',
        }}>
          Web Channel → Coordinator Agent
        </p>
      </header>
      
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <Chat />
      </div>
    </main>
  );
}

