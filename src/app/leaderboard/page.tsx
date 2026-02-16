'use client';

import { useState, useEffect } from 'react';

interface LeaderboardEntry {
  name: string;
  wallet: string;
  xp: number;
  lessonsCompleted: number;
  rank?: number;
}

// Sample data to show what the leaderboard looks like with real users
const sampleEntries: LeaderboardEntry[] = [
  { name: 'SolDev_Ana', wallet: '7xKR...9mPv', xp: 2400, lessonsCompleted: 32 },
  { name: 'CryptoBuilder', wallet: '4nFq...2kLx', xp: 1950, lessonsCompleted: 26 },
  { name: 'Web3Lucas', wallet: '9pRs...7jWn', xp: 1800, lessonsCompleted: 24 },
  { name: 'AnchorDev', wallet: '3mKt...5hYz', xp: 1500, lessonsCompleted: 20 },
  { name: 'RustaceanPro', wallet: '6vBn...1cDf', xp: 1200, lessonsCompleted: 16 },
  { name: 'TokenMaster', wallet: '8wQx...4gHj', xp: 950, lessonsCompleted: 13 },
  { name: 'NFTHacker', wallet: '2jPm...6rTy', xp: 750, lessonsCompleted: 10 },
  { name: 'DeFiLearner', wallet: '5xAs...3eUi', xp: 500, lessonsCompleted: 7 },
];

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [timeframe, setTimeframe] = useState<'all' | 'month' | 'week'>('all');

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('leaderboard') || '[]');
    const combined = [...saved, ...sampleEntries];
    // Deduplicate by name
    const unique = combined.reduce((acc: LeaderboardEntry[], entry: LeaderboardEntry) => {
      if (!acc.find(e => e.name === entry.name)) acc.push(entry);
      return acc;
    }, []);
    const sorted = unique.sort((a: LeaderboardEntry, b: LeaderboardEntry) => b.xp - a.xp);
    setEntries(sorted.map((e: LeaderboardEntry, i: number) => ({ ...e, rank: i + 1 })));
  }, []);

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1>Leaderboard</h1>
        <div className="filter-tabs">
          {(['all', 'month', 'week'] as const).map(t => (
            <button
              key={t}
              className={`filter-tab ${timeframe === t ? 'active' : ''}`}
              onClick={() => setTimeframe(t)}
            >
              {t === 'all' ? 'All Time' : t === 'month' ? 'This Month' : 'This Week'}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 podium */}
      {entries.length >= 3 && (
        <div className="podium">
          {[entries[1], entries[0], entries[2]].map((entry, i) => {
            const pos = i === 0 ? 2 : i === 1 ? 1 : 3;
            const height = pos === 1 ? '160px' : pos === 2 ? '120px' : '100px';
            return (
              <div key={entry.name} className="podium-item" style={{ alignSelf: 'flex-end' }}>
                <div className="podium-avatar" style={{
                  background: pos === 1 ? 'var(--secondary)' : pos === 2 ? '#c0c0c0' : '#cd7f32',
                  width: pos === 1 ? '64px' : '52px',
                  height: pos === 1 ? '64px' : '52px',
                }}>
                  {entry.name.charAt(0).toUpperCase()}
                </div>
                <p style={{ fontWeight: 600, fontSize: '0.9rem', marginTop: '0.5rem' }}>{entry.name}</p>
                <p style={{ color: 'var(--primary)', fontWeight: 700 }}>{entry.xp.toLocaleString()} XP</p>
                <div className="podium-bar" style={{
                  height,
                  background: pos === 1
                    ? 'linear-gradient(to top, var(--secondary), rgba(255,223,0,0.3))'
                    : pos === 2
                    ? 'linear-gradient(to top, #c0c0c0, rgba(192,192,192,0.3))'
                    : 'linear-gradient(to top, #cd7f32, rgba(205,127,50,0.3))'
                }}>
                  <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>#{pos}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full list */}
      <div className="leaderboard-list">
        <div className="leaderboard-header">
          <span style={{ width: '60px' }}>Rank</span>
          <span style={{ flex: 1 }}>Learner</span>
          <span style={{ width: '120px', textAlign: 'right' }}>Lessons</span>
          <span style={{ width: '120px', textAlign: 'right' }}>XP</span>
        </div>
        {entries.map((entry) => (
          <div key={entry.name} className="leaderboard-row">
            <span style={{ width: '60px', fontWeight: 700, color: entry.rank! <= 3 ? 'var(--secondary)' : 'var(--text-muted)' }}>
              #{entry.rank}
            </span>
            <div style={{ flex: 1 }}>
              <span style={{ fontWeight: 500 }}>{entry.name}</span>
              {entry.wallet && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem', fontFamily: 'monospace' }}>
                  {entry.wallet}
                </span>
              )}
            </div>
            <span style={{ width: '120px', textAlign: 'right', color: 'var(--text-muted)' }}>
              {entry.lessonsCompleted}
            </span>
            <span style={{ width: '120px', textAlign: 'right', fontWeight: 600, color: 'var(--primary)' }}>
              {entry.xp.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
