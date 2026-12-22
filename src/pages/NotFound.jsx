import React from 'react';
import { Link } from 'react-router-dom';
import { ModernHeader, ModernFooter } from '../components/layout';
import { useSEO } from '../hooks/useSEO';
import { robotsConfig } from '../utils/seo';

/** Shown for any address without a route. The host still answers 200, so noindex keeps it out of search. */
const NotFound = () => {
  useSEO({
    title: 'Page not found',
    description: 'This page does not exist or has moved.',
    robots: robotsConfig.noindex,
  });

  return (
    <>
      <ModernHeader />
      <main style={{ padding: '180px 24px 120px', minHeight: '70vh', textAlign: 'center' }}>
        <h1 style={{ fontSize: '36px', color: 'var(--text-primary)', marginBottom: '16px' }}>Page not found</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '17px', marginBottom: '32px' }}>
          This page does not exist or has moved. Try one of these instead.
        </p>
        <nav
          aria-label="Suggested pages"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}
        >
          {/* style.css sets a:hover to the inherited colour, which is unreadable on the blue button. */}
          <Link className="modern-btn modern-btn-primary" to="/" style={{ color: 'var(--text-inverse)' }}>Home</Link>
          <Link className="modern-btn modern-btn-secondary" to="/services">Services</Link>
          <Link className="modern-btn modern-btn-secondary" to="/contact">Contact</Link>
        </nav>
      </main>
      <ModernFooter />
    </>
  );
};

export default NotFound;
