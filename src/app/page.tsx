'use client';

import { useState, useEffect } from 'react';

interface Course {
  id: string;
  title: string;
  description: string;
  lessons: number;
  duration: string;
  category: string;
}

const courses: Course[] = [
  {
    id: 'solana-basics',
    title: 'Solana Development Basics',
    description: 'Learn the fundamentals of building on Solana blockchain',
    lessons: 8,
    duration: '4 hours',
    category: 'Beginner'
  },
  {
    id: 'smart-contracts',
    title: 'Smart Contract Development',
    description: 'Write Anchor programs and deploy to mainnet',
    lessons: 12,
    duration: '8 hours',
    category: 'Intermediate'
  },
  {
    id: 'nft-mastery',
    title: 'NFT Marketplace Mastery',
    description: 'Build a full NFT marketplace from scratch',
    lessons: 10,
    duration: '6 hours',
    category: 'Advanced'
  },
  {
    id: 'defi-protocols',
    title: 'DeFi Protocol Design',
    description: 'Understand AMMs, lending protocols, and tokenomics',
    lessons: 15,
    duration: '10 hours',
    category: 'Advanced'
  },
  {
    id: 'web3-security',
    title: 'Web3 Security Essentials',
    description: 'Audit smart contracts and prevent common vulnerabilities',
    lessons: 10,
    duration: '7 hours',
    category: 'Intermediate'
  },
  {
    id: 'token-economics',
    title: 'Token Economics 101',
    description: 'Design sustainable token models for your project',
    lessons: 6,
    duration: '3 hours',
    category: 'Beginner'
  }
];

export default function Home() {
  const [enrolled, setEnrolled] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('enrolledCourses');
    if (saved) setEnrolled(JSON.parse(saved));
  }, []);

  const handleEnroll = (courseId: string) => {
    const newEnrolled = [...enrolled, courseId];
    setEnrolled(newEnrolled);
    localStorage.setItem('enrolledCourses', JSON.stringify(newEnrolled));
  };

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Learn Blockchain Development</h1>
          <p>Master Solana, DeFi, and Web3 with expert-led courses. Build your future in the decentralized economy.</p>
          <a href="#courses" className="cta-button">Explore Courses</a>
        </div>
      </section>

      <section id="courses" className="courses-section">
        <div className="container">
          <h2 className="section-title">Available Courses</h2>
          <div className="course-grid">
            {courses.map((course) => (
              <div key={course.id} className="course-card">
                <div className="course-image">
                  {course.category === 'Beginner' ? '🌱' : course.category === 'Intermediate' ? '🚀' : '🔥'}
                </div>
                <div className="course-content">
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-description">{course.description}</p>
                  <div className="course-meta">
                    <span className="course-lessons">{course.lessons} lessons • {course.duration}</span>
                    <span className="course-badge">{course.category}</span>
                  </div>
                  <div style={{ marginTop: '1rem' }}>
                    {enrolled.includes(course.id) ? (
                      <a href={`/learn/${course.id}/1`} className="cta-button" style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}>
                        Continue Learning →
                      </a>
                    ) : (
                      <button onClick={() => handleEnroll(course.id)} className="cta-button" style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}>
                        Enroll Now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
