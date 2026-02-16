'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { courses } from '../../data/courses';

export default function CoursePage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const [enrolled, setEnrolled] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);

  const course = courses[slug];

  useEffect(() => {
    const saved = localStorage.getItem('enrolledCourses');
    if (saved) {
      const enrolledCourses = JSON.parse(saved);
      setEnrolled(enrolledCourses.includes(slug));
    }
    const progress = localStorage.getItem(`progress_${slug}`);
    if (progress) setCompletedLessons(JSON.parse(progress));
  }, [slug]);

  if (!course) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h1>Course Not Found</h1>
        <p style={{ color: 'var(--text-muted)' }}>The course you&apos;re looking for doesn&apos;t exist.</p>
        <a href="/" className="cta-button" style={{ marginTop: '1rem' }}>Back to Courses</a>
      </div>
    );
  }

  const handleEnroll = () => {
    const saved = localStorage.getItem('enrolledCourses');
    const enrolledCourses = saved ? JSON.parse(saved) : [];
    if (!enrolledCourses.includes(slug)) {
      enrolledCourses.push(slug);
      localStorage.setItem('enrolledCourses', JSON.stringify(enrolledCourses));
      setEnrolled(true);
    }
  };

  const progress = course.lessons.length > 0
    ? Math.round((completedLessons.length / course.lessons.length) * 100)
    : 0;
  const totalXp = course.lessons.length * course.xpPerLesson;

  return (
    <div className="course-detail">
      <div className="container">
        <a href="/" className="back-link">&larr; Back to Courses</a>

        <div className="course-header">
          <div className="course-info">
            <span className="course-badge" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>{course.category}</span>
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
              <div className="enroll-stat">
                <span>Total XP</span>
                <span style={{ color: 'var(--primary)', fontWeight: 600 }}>+{totalXp}</span>
              </div>
              <div className="enroll-stat">
                <span>Quizzes</span>
                <span>{course.lessons.filter(l => l.quiz).length}</span>
              </div>
            </div>
            {enrolled && (
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                </div>
              </div>
            )}
            {enrolled ? (
              <button className="enroll-button" onClick={() => {
                const nextIncomplete = course.lessons.find(l => !completedLessons.includes(l.id));
                router.push(`/learn/${slug}/${nextIncomplete ? nextIncomplete.id : 1}`);
              }}>
                {progress === 100 ? 'Review Course' : 'Continue Learning'}
              </button>
            ) : (
              <button className="enroll-button" onClick={handleEnroll}>
                Enroll Now &mdash; Free
              </button>
            )}
          </div>
        </div>

        <section className="lessons-section">
          <h2>Course Curriculum</h2>
          <div className="lesson-list">
            {course.lessons.map((lesson, index) => {
              const isComplete = completedLessons.includes(lesson.id);
              return (
                <a
                  key={lesson.id}
                  href={enrolled ? `/learn/${slug}/${lesson.id}` : '#'}
                  className="lesson-item"
                  style={{ pointerEvents: enrolled ? 'auto' : 'none', opacity: enrolled ? 1 : 0.6 }}
                >
                  <div className={`lesson-number ${isComplete ? 'completed' : ''}`} style={isComplete ? { background: 'var(--success)', color: '#000' } : {}}>
                    {isComplete ? '\u2713' : index + 1}
                  </div>
                  <div className="lesson-info">
                    <div className="lesson-title">{lesson.title}</div>
                    <div className="lesson-duration">
                      {lesson.duration}
                      {lesson.quiz && <span style={{ marginLeft: '0.5rem', color: 'var(--secondary)', fontSize: '0.75rem' }}>+ Quiz</span>}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>+{course.xpPerLesson} XP</div>
                </a>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
