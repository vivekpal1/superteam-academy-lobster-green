'use client';

import { useState, useEffect } from 'react';
import { getCourseList } from './data/courses';

const courseList = getCourseList();

export default function Home() {
  const [enrolled, setEnrolled] = useState<string[]>([]);
  const [filter, setFilter] = useState<string>('All');

  useEffect(() => {
    const saved = localStorage.getItem('enrolledCourses');
    if (saved) setEnrolled(JSON.parse(saved));
  }, []);

  const handleEnroll = (courseId: string) => {
    const newEnrolled = [...enrolled, courseId];
    setEnrolled(newEnrolled);
    localStorage.setItem('enrolledCourses', JSON.stringify(newEnrolled));
  };

  const categories = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const filtered = filter === 'All' ? courseList : courseList.filter(c => c.category === filter);

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Learn Solana Development</h1>
          <p>Master blockchain development with interactive courses, quizzes, and on-chain certificates. Built for the Superteam community.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
            <a href="#courses" className="cta-button">Explore Courses</a>
            <a href="/leaderboard" className="cta-button" style={{ background: 'transparent', border: '1px solid var(--primary)' }}>
              View Leaderboard
            </a>
          </div>
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat-value">{courseList.length}</span>
              <span className="hero-stat-label">Courses</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-value">{courseList.reduce((a, c) => a + c.lessons, 0)}</span>
              <span className="hero-stat-label">Lessons</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-value">{courseList.reduce((a, c) => a + c.lessons * c.xpPerLesson, 0).toLocaleString()}</span>
              <span className="hero-stat-label">XP Available</span>
            </div>
          </div>
        </div>
      </section>

      <section id="courses" className="courses-section">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h2 className="section-title" style={{ marginBottom: 0 }}>Available Courses</h2>
            <div className="filter-tabs">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`filter-tab ${filter === cat ? 'active' : ''}`}
                  onClick={() => setFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="course-grid">
            {filtered.map((course) => (
              <div key={course.id} className="course-card">
                <div className="course-image" style={{
                  background: course.category === 'Beginner'
                    ? 'linear-gradient(135deg, #009c3b 0%, #00c04b 100%)'
                    : course.category === 'Intermediate'
                    ? 'linear-gradient(135deg, #0066cc 0%, #0099ff 100%)'
                    : 'linear-gradient(135deg, #cc3300 0%, #ff6633 100%)'
                }}>
                  <span style={{ fontSize: '1.5rem', fontWeight: 700, opacity: 0.9 }}>
                    {course.category === 'Beginner' ? '101' : course.category === 'Intermediate' ? '201' : '301'}
                  </span>
                </div>
                <div className="course-content">
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-description">{course.description}</p>
                  <div className="course-meta">
                    <span className="course-lessons">{course.lessons} lessons &middot; {course.duration}</span>
                    <span className="course-badge">{course.category}</span>
                  </div>
                  <div className="course-xp">
                    +{course.lessons * course.xpPerLesson} XP
                  </div>
                  <div style={{ marginTop: '0.75rem' }}>
                    {enrolled.includes(course.id) ? (
                      <a href={`/learn/${course.id}/1`} className="cta-button" style={{ fontSize: '0.875rem', padding: '0.5rem 1rem', display: 'block', textAlign: 'center' }}>
                        Continue Learning
                      </a>
                    ) : (
                      <button onClick={() => handleEnroll(course.id)} className="cta-button" style={{ fontSize: '0.875rem', padding: '0.5rem 1rem', width: '100%' }}>
                        Enroll Free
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
