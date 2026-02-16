'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { courses } from '../../../data/courses';

export default function LearnPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;
  const lessonId = parseInt(params.lessonId as string);

  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [xp, setXp] = useState(0);

  const course = courses[courseId];
  const lesson = course?.lessons.find(l => l.id === lessonId);

  useEffect(() => {
    const saved = localStorage.getItem(`progress_${courseId}`);
    if (saved) setCompletedLessons(JSON.parse(saved));
    const savedXp = localStorage.getItem('totalXp');
    if (savedXp) setXp(parseInt(savedXp));
  }, [courseId]);

  // Reset quiz state when lesson changes
  useEffect(() => {
    setQuizAnswer(null);
    setQuizSubmitted(false);
  }, [lessonId]);

  if (!course || !lesson) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h1>Lesson Not Found</h1>
        <a href="/" className="cta-button" style={{ marginTop: '1rem' }}>Back to Courses</a>
      </div>
    );
  }

  const isCompleted = completedLessons.includes(lessonId);
  const hasQuiz = !!lesson.quiz;
  const quizPassed = quizSubmitted && quizAnswer === lesson.quiz?.correct;

  const markComplete = () => {
    if (!isCompleted) {
      const newCompleted = [...completedLessons, lessonId];
      setCompletedLessons(newCompleted);
      localStorage.setItem(`progress_${courseId}`, JSON.stringify(newCompleted));

      // Award XP
      const newXp = xp + course.xpPerLesson;
      setXp(newXp);
      localStorage.setItem('totalXp', String(newXp));

      // Track on leaderboard
      const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');
      if (profile.name) {
        const lb = JSON.parse(localStorage.getItem('leaderboard') || '[]');
        const existing = lb.find((e: { name: string }) => e.name === profile.name);
        if (existing) {
          existing.xp = newXp;
          existing.lessonsCompleted = (existing.lessonsCompleted || 0) + 1;
        } else {
          lb.push({ name: profile.name, wallet: profile.wallet || '', xp: newXp, lessonsCompleted: 1 });
        }
        localStorage.setItem('leaderboard', JSON.stringify(lb));
      }
    }

    const nextLesson = course.lessons.find(l => l.id === lessonId + 1);
    if (nextLesson) {
      router.push(`/learn/${courseId}/${nextLesson.id}`);
    }
  };

  const handleQuizSubmit = () => {
    setQuizSubmitted(true);
  };

  const currentIndex = course.lessons.findIndex(l => l.id === lessonId);
  const progress = Math.round(((completedLessons.length) / course.lessons.length) * 100);

  return (
    <div className="learn-container container">
      <div className="lesson-main">
        <a href={`/course/${courseId}`} className="back-link">&larr; Back to Course</a>

        <div className="lesson-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Lesson {currentIndex + 1} of {course.lessons.length}
            </span>
            <span style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 600 }}>
              +{course.xpPerLesson} XP
            </span>
          </div>

          <h1>{lesson.title}</h1>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{lesson.duration}</span>

          <div className="lesson-text">
            {lesson.content.split('\n').map((line, i) => {
              if (line.startsWith('```')) return null;
              if (line.match(/^- /)) {
                return <li key={i} style={{ marginLeft: '1.5rem', marginBottom: '0.25rem' }}>{line.slice(2)}</li>;
              }
              if (line.match(/^\d+\./)) {
                return <li key={i} style={{ marginLeft: '1.5rem', marginBottom: '0.25rem', listStyleType: 'decimal' }}>{line.replace(/^\d+\.\s*/, '')}</li>;
              }
              if (line.trim() === '') return <br key={i} />;
              return <p key={i} style={{ marginBottom: '0.5rem' }}>{line}</p>;
            })}
          </div>

          {hasQuiz && (
            <div className="quiz-section">
              <h3>Quiz</h3>
              <p className="quiz-question">{lesson.quiz!.question}</p>
              <div className="quiz-options">
                {lesson.quiz!.options.map((opt, i) => (
                  <button
                    key={i}
                    className={`quiz-option ${quizAnswer === i ? 'selected' : ''} ${
                      quizSubmitted
                        ? i === lesson.quiz!.correct
                          ? 'correct'
                          : quizAnswer === i
                          ? 'wrong'
                          : ''
                        : ''
                    }`}
                    onClick={() => !quizSubmitted && setQuizAnswer(i)}
                    disabled={quizSubmitted}
                  >
                    <span className="quiz-option-letter">{String.fromCharCode(65 + i)}</span>
                    {opt}
                  </button>
                ))}
              </div>
              {!quizSubmitted ? (
                <button
                  className="cta-button"
                  onClick={handleQuizSubmit}
                  disabled={quizAnswer === null}
                  style={{ marginTop: '1rem', opacity: quizAnswer === null ? 0.5 : 1 }}
                >
                  Submit Answer
                </button>
              ) : (
                <div style={{ marginTop: '1rem', padding: '1rem', borderRadius: '8px', background: quizPassed ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)' }}>
                  <p style={{ color: quizPassed ? 'var(--success)' : 'var(--error)', fontWeight: 600 }}>
                    {quizPassed ? 'Correct!' : `Incorrect. The answer is: ${lesson.quiz!.options[lesson.quiz!.correct]}`}
                  </p>
                </div>
              )}
            </div>
          )}

          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {currentIndex > 0 && (
              <button
                className="cta-button"
                style={{ background: 'var(--surface-elevated)', border: '1px solid var(--border)' }}
                onClick={() => router.push(`/learn/${courseId}/${course.lessons[currentIndex - 1].id}`)}
              >
                &larr; Previous
              </button>
            )}
            <button
              className="cta-button"
              onClick={markComplete}
              disabled={hasQuiz && !quizSubmitted}
              style={{ opacity: hasQuiz && !quizSubmitted ? 0.5 : 1 }}
            >
              {isCompleted ? 'Completed' : currentIndex === course.lessons.length - 1 ? 'Complete Course' : 'Complete & Next'}
            </button>
          </div>
        </div>
      </div>

      <aside className="sidebar">
        <div className="sidebar-header">
          <h3>{course.title}</h3>
          <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            {progress}% complete &middot; {completedLessons.length}/{course.lessons.length} lessons
          </p>
        </div>

        <div className="sidebar-lessons">
          {course.lessons.map((l, index) => (
            <a
              key={l.id}
              href={`/learn/${courseId}/${l.id}`}
              className={`sidebar-lesson ${l.id === lessonId ? 'active' : ''}`}
            >
              <span style={{ minWidth: '1.5rem' }}>
                {completedLessons.includes(l.id) ? (
                  <span style={{ color: 'var(--success)' }}>&#10003;</span>
                ) : (
                  `${index + 1}.`
                )}
              </span>
              <span style={{ flex: 1 }}>{l.title}</span>
              {l.quiz && <span style={{ fontSize: '0.7rem', color: 'var(--secondary)' }}>Quiz</span>}
            </a>
          ))}
        </div>
      </aside>
    </div>
  );
}
