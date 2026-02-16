'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { courses } from '../data/courses';

interface UserProfile {
  name: string;
  wallet: string;
  joinDate: string;
}

export default function Profile() {
  const { publicKey, connected } = useWallet();
  const { setVisible } = useWalletModal();
  const [profile, setProfile] = useState<UserProfile>({ name: '', wallet: '', joinDate: '' });
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [xp, setXp] = useState(0);
  const [enrolledCourses, setEnrolledCourses] = useState<string[]>([]);
  const [courseProgress, setCourseProgress] = useState<Record<string, number[]>>({});

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('userProfile') || '{}');
    if (saved.name) {
      setProfile(saved);
      setNameInput(saved.name);
    }
    const savedXp = localStorage.getItem('totalXp');
    if (savedXp) setXp(parseInt(savedXp));

    const enrolled = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
    setEnrolledCourses(enrolled);

    const progress: Record<string, number[]> = {};
    enrolled.forEach((id: string) => {
      const p = localStorage.getItem(`progress_${id}`);
      if (p) progress[id] = JSON.parse(p);
    });
    setCourseProgress(progress);
  }, []);

  useEffect(() => {
    if (connected && publicKey) {
      const addr = publicKey.toBase58();
      setProfile(prev => {
        const updated = { ...prev, wallet: addr };
        localStorage.setItem('userProfile', JSON.stringify(updated));
        return updated;
      });
    }
  }, [connected, publicKey]);

  const handleSave = () => {
    const updated = {
      ...profile,
      name: nameInput,
      joinDate: profile.joinDate || new Date().toISOString(),
    };
    setProfile(updated);
    localStorage.setItem('userProfile', JSON.stringify(updated));
    setEditing(false);

    // Update leaderboard entry
    const lb = JSON.parse(localStorage.getItem('leaderboard') || '[]');
    const existing = lb.find((e: { name: string }) => e.name === updated.name);
    if (!existing) {
      lb.push({ name: updated.name, wallet: updated.wallet ? `${updated.wallet.slice(0, 4)}...${updated.wallet.slice(-4)}` : '', xp, lessonsCompleted: Object.values(courseProgress).flat().length });
      localStorage.setItem('leaderboard', JSON.stringify(lb));
    }
  };

  const totalLessons = Object.values(courseProgress).flat().length;
  const level = Math.floor(xp / 500) + 1;
  const xpToNext = 500 - (xp % 500);

  // Compute achievements
  const achievements = [];
  if (totalLessons >= 1) achievements.push({ icon: '1', label: 'First Lesson', desc: 'Complete your first lesson' });
  if (totalLessons >= 10) achievements.push({ icon: '10', label: 'Dedicated Learner', desc: 'Complete 10 lessons' });
  if (enrolledCourses.length >= 3) achievements.push({ icon: '3C', label: 'Course Explorer', desc: 'Enroll in 3 courses' });
  if (xp >= 1000) achievements.push({ icon: '1K', label: 'XP Master', desc: 'Earn 1000 XP' });
  if (connected) achievements.push({ icon: 'W', label: 'Web3 Native', desc: 'Connect a Solana wallet' });

  // Check for completed courses
  for (const id of enrolledCourses) {
    const c = courses[id];
    const p = courseProgress[id] || [];
    if (c && p.length >= c.lessons.length) {
      achievements.push({ icon: 'G', label: `${c.title} Graduate`, desc: `Complete all lessons in ${c.title}` });
    }
  }

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <h1>Profile</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem', marginTop: '2rem' }}>
        <div>
          {/* Profile Card */}
          <div className="stat-card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', fontWeight: 700
              }}>
                {profile.name ? profile.name.charAt(0).toUpperCase() : '?'}
              </div>
              <div>
                {editing ? (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      value={nameInput}
                      onChange={e => setNameInput(e.target.value)}
                      placeholder="Enter your name"
                      style={{
                        background: 'var(--surface-elevated)', border: '1px solid var(--border)',
                        padding: '0.5rem 0.75rem', borderRadius: '6px', color: 'var(--text)',
                        fontSize: '1rem'
                      }}
                    />
                    <button className="cta-button" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }} onClick={handleSave}>
                      Save
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 style={{ marginBottom: '0.25rem' }}>{profile.name || 'Anonymous Learner'}</h2>
                    <button
                      onClick={() => setEditing(true)}
                      style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.8rem' }}
                    >
                      {profile.name ? 'Edit name' : 'Set your name'}
                    </button>
                  </>
                )}
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Level {level} &middot; {xp.toLocaleString()} XP
                </p>
              </div>
            </div>

            {/* Wallet */}
            <div style={{ padding: '1rem', background: 'var(--surface-elevated)', borderRadius: '8px' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Solana Wallet</p>
              {connected && publicKey ? (
                <p style={{ fontFamily: 'monospace', fontSize: '0.85rem', wordBreak: 'break-all' }}>
                  {publicKey.toBase58()}
                </p>
              ) : (
                <button
                  className="cta-button"
                  style={{ fontSize: '0.8rem', padding: '0.4rem 1rem' }}
                  onClick={() => setVisible(true)}
                >
                  Connect Wallet
                </button>
              )}
            </div>
          </div>

          {/* XP Progress */}
          <div className="stat-card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Level Progress</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
              <span>Level {level}</span>
              <span>Level {level + 1}</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${((500 - xpToNext) / 500) * 100}%` }}></div>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              {xpToNext} XP to next level
            </p>
          </div>

          {/* Achievements */}
          <div className="stat-card">
            <h3 style={{ marginBottom: '1rem' }}>Achievements</h3>
            {achievements.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Start learning to unlock achievements!
              </p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
                {achievements.map((a, i) => (
                  <div key={i} style={{
                    background: 'var(--surface-elevated)', borderRadius: '8px', padding: '1rem',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'
                  }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.5rem'
                    }}>
                      {a.icon}
                    </div>
                    <p style={{ fontWeight: 600, fontSize: '0.8rem' }}>{a.label}</p>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{a.desc}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right sidebar - Stats */}
        <div>
          <div className="stats-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="stat-card">
              <div className="stat-value">{totalLessons}</div>
              <div className="stat-label">Lessons Completed</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{enrolledCourses.length}</div>
              <div className="stat-label">Courses Enrolled</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{xp.toLocaleString()}</div>
              <div className="stat-label">Total XP</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{achievements.length}</div>
              <div className="stat-label">Achievements</div>
            </div>
          </div>

          {/* Enrolled courses */}
          <div className="stat-card" style={{ marginTop: '1rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>My Courses</h3>
            {enrolledCourses.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No courses yet</p>
            ) : (
              enrolledCourses.map(id => {
                const c = courses[id];
                if (!c) return null;
                const p = courseProgress[id] || [];
                const pct = Math.round((p.length / c.lessons.length) * 100);
                return (
                  <a key={id} href={`/course/${id}`} style={{ display: 'block', marginBottom: '0.75rem', padding: '0.75rem', background: 'var(--surface-elevated)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{c.title}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${pct}%` }}></div>
                    </div>
                  </a>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
