'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface Lesson {
  id: number;
  title: string;
  duration: string;
  content: string;
}

interface Course {
  id: string;
  title: string;
  lessons: Lesson[];
}

const courseData: Record<string, Course> = {
  'solana-basics': {
    id: 'solana-basics',
    title: 'Solana Development Basics',
    lessons: [
      { id: 1, title: 'Introduction to Solana', duration: '15 min', content: 'Solana is a high-performance blockchain supporting builders creating crypto apps. With 65,000 TPS and sub-second finality, it offers an exceptional developer experience.\n\nKey concepts:\n• Proof of History (PoH) consensus\n• Sealevel parallel processing\n• Tower BFT consensus\n\nSolana\'s architecture enables mainstream-scale applications with fast transaction times and minimal fees.' },
      { id: 2, title: 'Setting Up Your Development Environment', duration: '20 min', content: 'Install Rust, Anchor, and Solana CLI to start building. Use `solana-test-validator` for local development and deploy to devnet for testing.\n\nRequired tools:\n• Rust & Cargo\n• Anchor framework\n• Solana CLI\n• Node.js & npm' },
      { id: 3, title: 'Understanding the Account Model', duration: '30 min', content: 'Everything on Solana is an account. Accounts store data and can be owned by programs. Learn about data accounts, executable accounts, and native accounts.\n\nKey points:\n• Accounts store state\n• Programs are executable\n• PDA (Program Derived Addresses) for deterministic addresses' },
      { id: 4, title: 'Transactions and Instructions', duration: '25 min', content: 'Transactions contain instructions that tell programs what to do. Each transaction includes signatures, fee payer, and a list of instructions.\n\nTransaction flow:\n1. Client creates transaction\n2. Signs with private keys\n3. Submits to validator\n4. Programs execute instructions' },
      { id: 5, title: 'Writing Your First Program', duration: '35 min', content: 'Create a simple "Hello World" program in Rust using Anchor. Define account structures, implement the entry point, and handle errors.\n\n```rust\nuse anchor_lang::prelude::*;\n\ndeclare_id!("...");\n\n#[program]\npub mod hello_world {\n    pub fn hello(ctx: Context<Hello>) -> Result<()> {\n        msg!("Hello, {}!", ctx.accounts.user.key());\n        Ok(())\n    }\n}\n```' },
      { id: 6, title: 'Testing and Deployment', duration: '30 min', content: 'Write Anchor tests using TypeScript. Deploy to devnet using `anchor deploy` and verify with Solana Explorer.' },
      { id: 7, title: 'Error Handling', duration: '20 min', content: 'Handle errors gracefully using Anchor\'s error types. Define custom error codes and handle program errors.' },
      { id: 8, title: 'Best Practices', duration: '25 min', content: 'Follow security best practices: validate accounts, use bump seeds, implement access control, and audit your code.' },
    ]
  },
  'smart-contracts': {
    id: 'smart-contracts',
    title: 'Smart Contract Development',
    lessons: [
      { id: 1, title: 'Introduction to Anchor', duration: '20 min', content: 'Anchor is a framework for Solana development. It provides a DSL for writing programs and handles boilerplate.' },
      { id: 2, title: 'Anchor Framework Setup', duration: '25 min', content: 'Initialize a new Anchor project with `anchor init`. Configure Cargo.toml and Anchor.toml.' },
      { id: 3, title: 'Writing PDA Programs', duration: '40 min', content: 'Program Derived Addresses (PDAs) are accounts derived from a program ID and seeds. Use them for state storage.' },
      { id: 4, title: 'Token Program Integration', duration: '45 min', content: 'Integrate with SPL Token program. Create mint accounts, token accounts, and handle transfers.' },
      { id: 5, title: 'Cross-Program Invocation', duration: '35 min', content: 'Call other programs from your program using CPI. Learn about invoke, invoke_signed, and security considerations.' },
    ]
  }
};

export default function LearnPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;
  const lessonId = parseInt(params.lessonId as string);

  const [completedLessons, setCompletedLessons] = useState<number[]>([]);

  const course = courseData[courseId];
  const lesson = course?.lessons.find(l => l.id === lessonId);

  useEffect(() => {
    const saved = localStorage.getItem(`progress_${courseId}`);
    if (saved) {
      setCompletedLessons(JSON.parse(saved));
    }
  }, [courseId]);

  if (!course || !lesson) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h1>Lesson Not Found</h1>
        <a href="/" className="cta-button" style={{ marginTop: '1rem' }}>Back to Courses</a>
      </div>
    );
  }

  const markComplete = () => {
    if (!completedLessons.includes(lessonId)) {
      const newCompleted = [...completedLessons, lessonId];
      setCompletedLessons(newCompleted);
      localStorage.setItem(`progress_${courseId}`, JSON.stringify(newCompleted));
    }
    
    // Navigate to next lesson
    const nextLesson = course.lessons.find(l => l.id === lessonId + 1);
    if (nextLesson) {
      router.push(`/learn/${courseId}/${nextLesson.id}`);
    }
  };

  const currentIndex = course.lessons.findIndex(l => l.id === lessonId);

  return (
    <div className="learn-container container">
      <div className="lesson-main">
        <a href={`/course/${courseId}`} className="back-link">← Back to Course</a>
        
        <div className="video-player">
          🎬
        </div>
        
        <div className="lesson-content">
          <h1>{lesson.title}</h1>
          <p style={{ whiteSpace: 'pre-wrap', marginTop: '1rem' }}>{lesson.content}</p>
          
          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
            <button 
              className="cta-button" 
              onClick={markComplete}
            >
              {completedLessons.includes(lessonId) ? '✓ Completed' : 'Mark Complete & Next →'}
            </button>
          </div>
        </div>
      </div>
      
      <aside className="sidebar">
        <div className="sidebar-header">
          <h3>{course.title}</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Lesson {currentIndex + 1} of {course.lessons.length}
          </p>
        </div>
        
        <div className="sidebar-lessons">
          {course.lessons.map((l, index) => (
            <a 
              key={l.id}
              href={`/learn/${courseId}/${l.id}`}
              className={`sidebar-lesson ${l.id === lessonId ? 'active' : ''}`}
              style={{ 
                opacity: completedLessons.includes(l.id) ? 0.6 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <span>{completedLessons.includes(l.id) ? '✓' : `${index + 1}.`}</span>
              <span>{l.title}</span>
            </a>
          ))}
        </div>
      </aside>
    </div>
  );
}
