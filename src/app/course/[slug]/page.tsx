'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface Lesson {
  id: number;
  title: string;
  duration: string;
}

interface Course {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
  duration: string;
  category: string;
}

const courseData: Record<string, Course> = {
  'solana-basics': {
    id: 'solana-basics',
    title: 'Solana Development Basics',
    description: 'Learn the fundamentals of building on Solana blockchain. This comprehensive course covers account model, transactions, programs, and deployment.',
    lessons: [
      { id: 1, title: 'Introduction to Solana', duration: '15 min' },
      { id: 2, title: 'Setting Up Your Development Environment', duration: '20 min' },
      { id: 3, title: 'Understanding the Account Model', duration: '30 min' },
      { id: 4, title: 'Transactions and Instructions', duration: '25 min' },
      { id: 5, title: 'Writing Your First Program', duration: '35 min' },
      { id: 6, title: 'Testing and Deployment', duration: '30 min' },
      { id: 7, title: 'Error Handling', duration: '20 min' },
      { id: 8, title: 'Best Practices', duration: '25 min' },
    ],
    duration: '4 hours',
    category: 'Beginner'
  },
  'smart-contracts': {
    id: 'smart-contracts',
    title: 'Smart Contract Development',
    description: 'Write Anchor programs and deploy to mainnet. Master Rust-based smart contract development on Solana.',
    lessons: [
      { id: 1, title: 'Introduction to Anchor', duration: '20 min' },
      { id: 2, title: 'Anchor Framework Setup', duration: '25 min' },
      { id: 3, title: 'Writing PDA Programs', duration: '40 min' },
      { id: 4, title: 'Token Program Integration', duration: '45 min' },
      { id: 5, title: 'Cross-Program Invocation', duration: '35 min' },
    ],
    duration: '8 hours',
    category: 'Intermediate'
  }
};

export default function CoursePage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const [enrolled, setEnrolled] = useState(false);

  const course = courseData[slug];

  useEffect(() => {
    const saved = localStorage.getItem('enrolledCourses');
    if (saved) {
      const enrolledCourses = JSON.parse(saved);
      setEnrolled(enrolledCourses.includes(slug));
    }
  }, [slug]);

  if (!course) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h1>Course Not Found</h1>
        <p style={{ color: 'var(--text-muted)' }}>The course you're looking for doesn't exist.</p>
        <a href="/" className="cta-button" style={{ marginTop: '1rem' }}>Back to Courses</a>
      </div>
    );
  }

  const handleEnroll = () => {
    const saved = localStorage.getItem('enrolledCourses');
    let enrolledCourses = saved ? JSON.parse(saved) : [];
    if (!enrolledCourses.includes(slug)) {
      enrolledCourses.push(slug);
      localStorage.setItem('enrolledCourses', JSON.stringify(enrolledCourses));
      setEnrolled(true);
    }
  };

  return (
    <div className="course-detail">
      <div className="container">
        <a href="/" className="back-link">← Back to Courses</a>
        
        <div className="course-header">
          <div className="course-info">
            <span className="course-badge" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>{course.category}</span>
            <h1>{course.title}</h1>
            <p>{course.description}</p>
          </div>
          
          <div className="enroll-card">
            <h3>Course Details</h3>
            <div className="enroll-stats">
              <div className="enroll-stat">
                <span>Lessons</span>
                <span>{course.lessons.length}</span>
              </div>
              <div className="enroll-stat">
                <span>Duration</span>
                <span>{course.duration}</span>
              </div>
              <div className="enroll-stat">
                <span>Level</span>
                <span>{course.category}</span>
              </div>
            </div>
            {enrolled ? (
              <button className="enroll-button" onClick={() => router.push(`/learn/${slug}/1`)}>
                Continue Learning →
              </button>
            ) : (
              <button className="enroll-button" onClick={handleEnroll}>
                Enroll Now - Free
              </button>
            )}
          </div>
        </div>

        <section className="lessons-section">
          <h2>Course Curriculum</h2>
          <div className="lesson-list">
            {course.lessons.map((lesson, index) => (
              <a 
                key={lesson.id} 
                href={enrolled ? `/learn/${slug}/${lesson.id}` : '#'}
                className="lesson-item"
                style={{ pointerEvents: enrolled ? 'auto' : 'none', opacity: enrolled ? 1 : 0.6 }}
              >
                <div className="lesson-number">{index + 1}</div>
                <div className="lesson-info">
                  <div className="lesson-title">{lesson.title}</div>
                  <div className="lesson-duration">{lesson.duration}</div>
                </div>
                <div className="lesson-status"></div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
