import React from 'react';

export default function About() {
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '64px 24px' }}>
      <h1 style={{ fontSize: 28, marginBottom: 16 }}>About Princeton E-Sports</h1>
      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 16 }}>
        Princeton E-Sports is the official online gaming community platform for Princeton University students.
        Our mission is to connect gamers across campus, facilitate friendly competition, and build a thriving
        gaming community within the Princeton ecosystem.
      </p>
      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 16 }}>
        Create your gamer profile, connect your gaming platforms, find players who share your games and schedule,
        join tournaments, and share your best moments with the community.
      </p>
      <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
        Built with React, Node.js, PostgreSQL, and Socket.IO. Inspired by the TigerType platform.
      </p>
    </div>
  );
}
