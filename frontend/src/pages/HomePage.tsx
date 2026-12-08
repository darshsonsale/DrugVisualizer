import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/home.css';

export const HomePage: React.FC = () => {
  return (
    <div className="home-container">
      {/* 1. Hero Section & Atmospheric Glowing Backdrops */}
      <section className="home-hero" aria-label="Introduction Hero">
        <div className="home-hero__ambient-glow-1" aria-hidden="true" />
        <div className="home-hero__ambient-glow-2" aria-hidden="true" />

        <div className="home-hero__content">
          <div className="home-hero__badge">
            <span className="home-hero__badge-dot" aria-hidden="true" />
            <span>Interactive 3D Pharmacokinetics Experience</span>
          </div>

          <h1 className="home-hero__title">
            See the Journey of a Medicine{' '}
            <span className="home-hero__highlight">Inside Your Body</span>
          </h1>

          <p className="home-hero__subtitle">
            Trace how everyday medications like Ibuprofen travel from oral ingestion
            through biological barriers, bloodstream distribution, and receptor docking
            to deliver targeted relief.
          </p>

          <div className="home-hero__actions">
            <Link to="/explore" className="home-btn-primary">
              <span>Explore 3D Pathway</span>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                arrow_downward
              </span>
            </Link>

            <Link to="/learn" className="home-btn-secondary">
              <span
                className="material-symbols-outlined"
                style={{ fontSize: '18px', color: 'var(--color-primary-container, #00e5ff)' }}
              >
                menu_book
              </span>
              <span>Start Learning</span>
            </Link>
          </div>
        </div>

        {/* 2. 3D Simulation Showcase Cockpit Card */}
        <div className="home-showcase" id="pathway-preview">
          <div className="home-showcase__card">
            <div className="home-showcase__viewport">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDcxvqAuhfBz7s4dsQn8gU807l38WsKo_W8EzXp7PAGvIfJu29glEirq27pb0o215Z4Lf9GaYD2qJPoahFX8Y-IycTy4kKdQnOWW9V_JQgY_wqe7pv4ZenaA9HN4sVCDRDHBg5-xKgRL_IbGlsPtXwrdydGnNJMSmGzHsXh9dV3mOTRNTLnOZq3tdZE6ChkITdV03ZQgCQ6P9YBoKFbap5KOZjNiyc-60tHBraEWWA1"
                alt="High-fidelity 3D human anatomical visualization showing pharmacokinetic pathway landmarks"
                className="home-showcase__img"
              />
              <div className="home-showcase__vignette" aria-hidden="true" />

              {/* Status Pill Top-Left */}
              <div className="home-showcase__status-pill">
                <span className="home-showcase__status-dot" aria-hidden="true" />
                <span>Simulation Active • Oral Route (Tablet)</span>
              </div>

              {/* Waypoints Summary Bar Bottom */}
              <div className="home-showcase__bottom-bar">
                <div className="home-showcase__waypoints-info">
                  <div className="home-showcase__icon-box" aria-hidden="true">
                    <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>
                      airline_stops
                    </span>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.95rem',
                        fontWeight: 700,
                        color: 'var(--color-on-surface, #dce3f0)',
                      }}
                    >
                      7 Key Anatomical Waypoints
                    </p>
                    <p
                      style={{
                        margin: '0.15rem 0 0',
                        fontSize: '0.75rem',
                        color: 'var(--color-on-surface-variant, #bac9cc)',
                      }}
                    >
                      Mouth → Stomach → Intestine → Liver → Circulation → Receptor Sites → Kidneys
                    </p>
                  </div>
                </div>

                <Link to="/explore" className="home-showcase__sim-link">
                  <span>Real-time Simulation</span>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator prompt */}
        <div className="home-scroll-prompt" aria-hidden="true">
          <span>Scroll down to explore pathway</span>
          <span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--color-primary-container, #00e5ff)' }}>
            keyboard_arrow_down
          </span>
        </div>
      </section>

      {/* 3. Core Capabilities Section */}
      <section className="home-capabilities-bg" aria-labelledby="capabilities-title">
        <div className="home-section">
          <div className="home-section__header">
            <span className="home-section__tag">Core Capabilities</span>
            <h2 id="capabilities-title" className="home-section__title">
              Built for Clear Visual Learning
            </h2>
            <p className="home-section__desc">
              Interactive 3D anatomy paired with simple, accurate medicine explanations.
            </p>
          </div>

          <div className="home-grid-3">
            {/* Card 1: 3D Visualization */}
            <article className="home-capability-card">
              <div>
                <div className="home-capability-card__icon" style={{ color: 'var(--color-primary, #167D78)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>
                    view_in_ar
                  </span>
                </div>
                <h3 className="home-card-title">
                  Interactive 3D Visualisation
                </h3>
                <p className="home-card-text">
                  Rotate, zoom, and explore the 3D human body. Follow how a medicine moves
                  step by step from ingestion to target organs.
                </p>
              </div>
              <Link to="/explore" className="home-capability-card__action" style={{ color: 'var(--color-primary, #167D78)' }}>
                <span>Explore 3D Pathway</span>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  arrow_forward
                </span>
              </Link>
            </article>

            {/* Card 2: Curated Pharmacokinetics */}
            <article className="home-capability-card">
              <div>
                <div
                  className="home-capability-card__icon"
                  style={{
                    color: 'var(--color-secondary, #4A7C59)',
                    background: 'rgba(74, 124, 89, 0.12)',
                    borderColor: 'rgba(74, 124, 89, 0.22)'
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>
                    biotech
                  </span>
                </div>
                <h3 className="home-card-title">
                  Clear Drug Guides (ADME)
                </h3>
                <p className="home-card-text">
                  Learn Absorption, Distribution, Metabolism, and Excretion with easy-to-read
                  organ notes, pH values, and key takeaways.
                </p>
              </div>
              <Link to="/learn" className="home-capability-card__action" style={{ color: 'var(--color-secondary, #4A7C59)' }}>
                <span>Start Learning</span>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  arrow_forward
                </span>
              </Link>
            </article>

            {/* Card 3: Interactive Assessment */}
            <article className="home-capability-card">
              <div>
                <div
                  className="home-capability-card__icon"
                  style={{
                    color: '#B45309',
                    background: '#FEF3C7',
                    borderColor: 'rgba(180, 83, 9, 0.22)'
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>
                    quiz
                  </span>
                </div>
                <h3 className="home-card-title">
                  Interactive Assessment
                </h3>
                <p className="home-card-text">
                  Test your understanding with quick multiple-choice quizzes, instant answer
                  explanations, and personal progress tracking.
                </p>
              </div>
              <Link to="/quiz" className="home-capability-card__action" style={{ color: '#B45309' }}>
                <span>Take Test Module</span>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  arrow_forward
                </span>
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* 4. Structured Workflow Section ("How It Works") */}
      <section className="home-workflow-bg" aria-labelledby="workflow-title">
        <div className="home-section">
          <div className="home-section__header">
            <span className="home-section__tag">Structured Workflow</span>
            <h2 id="workflow-title" className="home-section__title">
              How It Works
            </h2>
            <p className="home-section__desc">
              Three simple steps to understand how medicines work inside the body.
            </p>
          </div>

          <div className="home-grid-3">
            <article className="home-step-card">
              <span className="home-step-card__num" style={{ color: 'var(--color-primary, #167D78)' }}>
                01
              </span>
              <h3 className="home-card-title">
                Explore
              </h3>
              <p className="home-card-text">
                Pick a medicine and view its 3D journey through the body. Click any organ
                station to see its role and transit time.
              </p>
            </article>

            <article className="home-step-card">
              <span className="home-step-card__num" style={{ color: 'var(--color-secondary, #4A7C59)' }}>
                02
              </span>
              <h3 className="home-card-title">
                Learn
              </h3>
              <p className="home-card-text">
                Switch between Before Food and After Food modes to see how meals affect
                stomach emptying and drug absorption.
              </p>
            </article>

            <article className="home-step-card">
              <span className="home-step-card__num" style={{ color: '#B45309' }}>
                03
              </span>
              <h3 className="home-card-title">
                Test
              </h3>
              <p className="home-card-text">
                Complete quick 5-minute quizzes, check your score right away, and review
                explanations for every question.
              </p>
            </article>
          </div>

          {/* Academic & Simulation Notice Callout */}
          <div className="home-disclaimer-card" role="note" aria-label="Educational Notice">
            <span
              className="material-symbols-outlined"
              style={{ fontSize: '28px', color: 'var(--color-primary, #167D78)', flexShrink: 0, marginTop: '2px' }}
            >
              info
            </span>
            <div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-on-surface, #1E293B)', margin: '0 0 0.35rem' }}>
                Educational &amp; Academic Simulation Notice
              </h4>
              <p style={{ fontSize: '0.925rem', lineHeight: 1.65, color: 'var(--color-on-surface-variant, #475569)', margin: 0 }}>
                DrugTrek is an interactive learning tool built for educational and academic
                purposes. It does not provide medical diagnosis or personal clinical advice.
                Always consult a qualified healthcare professional before taking any medication.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
