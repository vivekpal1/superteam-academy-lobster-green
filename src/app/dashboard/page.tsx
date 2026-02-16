'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { courses } from '../data/courses';

interface CourseProgress {
  courseId: string;
  title: string;
  completedLessons: number;
  totalLessons: number;
  xpEarned: number;
}

export default function Dashboard() {
  const [progress, setProgress] = useState<CourseProgress[]>([]);
  const [xp, setXp] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem('enrolledCourses');
    if (!saved) return;

    const enrolledCourses = JSON.parse(saved);
    const progressData: CourseProgress[] = [];

    enrolledCourses.forEach((courseId: string) => {
      const course = courses[courseId];
      if (!course) return;
      const savedProgress = localStorage.getItem(`progress_${courseId}`);
      const completed = savedProgress ? JSON.parse(savedProgress).length : 0;

      progressData.push({
        courseId,
        title: course.title,
        completedLessons: completed,
        totalLessons: course.lessons.length,
        xpEarned: completed * course.xpPerLesson,
      });
    });

    setProgress(progressData);
    const savedXp = localStorage.getItem('totalXp');
    if (savedXp) setXp(parseInt(savedXp));
  }, []);

  const totalCourses = progress.length;
  const totalLessonsCompleted = progress.reduce((acc, p) => acc + p.completedLessons, 0);
  const totalLessons = progress.reduce((acc, p) => acc + p.totalLessons, 0);
  const overallProgress = totalLessons > 0 ? Math.round((totalLessonsCompleted / totalLessons) * 100) : 0;
  const completedCourses = progress.filter(p => p.completedLessons === p.totalLessons).length;

  return (
    <div className="dashboard">
      <div className="container">
        <h1>My Learning Dashboard</h1>

        {progress.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>You haven&apos;t enrolled in any courses yet.</p>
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
                <div className="stat-value">{xp.toLocaleString()}</div>
                <div className="stat-label">Total XP</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{overallProgress}%</div>
                <div className="stat-label">Overall Progress</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{completedCourses}</div>
                <div className="stat-label">Courses Completed</div>
              </div>
            </div>

            <section className="progress-section">
              <h2>Course Progress</h2>
              <div className="progress-list">
                {progress.map((p) => {
                  const pct = p.totalLessons > 0 ? Math.round((p.completedLessons / p.totalLessons) * 100) : 0;
                  return (
                    <Link key={p.courseId} href={`/course/${p.courseId}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <div className="progress-item" style={{ cursor: 'pointer' }}>
                        <div className="progress-header">
                          <span className="progress-title">{p.title}</span>
                          <span className="progress-percent">{pct}%</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${pct}%` }}></div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            {p.completedLessons} of {p.totalLessons} lessons
                          </p>
                          <p style={{ fontSize: '0.875rem', color: 'var(--primary)' }}>
                            {p.xpEarned} XP earned
                          </p>
                        </div>
                        {pct === 100 && (
                          <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--success)', fontWeight: 600 }}>
                            Course Completed
                          </div>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
