'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface CourseProgress {
  courseId: string;
  title: string;
  completedLessons: number;
  totalLessons: number;
}

const courseTitles: Record<string, string> = {
  'solana-basics': 'Solana Development Basics',
  'smart-contracts': 'Smart Contract Development',
};

export default function Dashboard() {
  const [progress, setProgress] = useState<CourseProgress[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('enrolledCourses');
    if (!saved) return;
    
    const enrolledCourses = JSON.parse(saved);
    const progressData: CourseProgress[] = [];
    
    const allLessons: Record<string, number> = {
      'solana-basics': 8,
      'smart-contracts': 5,
    };
    
    enrolledCourses.forEach((courseId: string) => {
      const savedProgress = localStorage.getItem(`progress_${courseId}`);
      const completedLessons = savedProgress ? JSON.parse(savedProgress).length : 0;
      const totalLessons = allLessons[courseId] || 0;
      
      progressData.push({
        courseId,
        title: courseTitles[courseId] || courseId,
        completedLessons,
        totalLessons
      });
    });
    
    setProgress(progressData);
  }, []);

  const totalCourses = progress.length;
  const totalLessonsCompleted = progress.reduce((acc, p) => acc + p.completedLessons, 0);
  const totalLessons = progress.reduce((acc, p) => acc + p.totalLessons, 0);
  const overallProgress = totalLessons > 0 ? Math.round((totalLessonsCompleted / totalLessons) * 100) : 0;

  return (
    <div className="dashboard">
      <div className="container">
        <h1>My Learning Dashboard</h1>
        
        {progress.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>You haven't enrolled in any courses yet.</p>
            <Link href="/" className="cta-button">Browse Courses</Link>
          </div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{totalCourses}</div>
                <div className="stat-label">Enrolled Courses</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{totalLessonsCompleted}</div>
                <div className="stat-label">Lessons Completed</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{overallProgress}%</div>
                <div className="stat-label">Overall Progress</div>
              </div>
            </div>

            <section className="progress-section">
              <h2>Course Progress</h2>
              <div className="progress-list">
                {progress.map((p) => (
                  <div key={p.courseId} className="progress-item">
                    <div className="progress-header">
                      <span className="progress-title">{p.title}</span>
                      <span className="progress-percent">
                        {p.totalLessons > 0 ? Math.round((p.completedLessons / p.totalLessons) * 100) : 0}%
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${p.totalLessons > 0 ? (p.completedLessons / p.totalLessons) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                      {p.completedLessons} of {p.totalLessons} lessons completed
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
