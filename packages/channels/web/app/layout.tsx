import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Agentic Crew - Web Channel',
  description: 'Chat interface for Agentic Crew AI agents',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{
        margin: 0,
        padding: 0,
        minHeight: '100vh',
        background: '#0f172a',
        color: '#e2e8f0',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}>
        {children}
      </body>
    </html>
  );
}

