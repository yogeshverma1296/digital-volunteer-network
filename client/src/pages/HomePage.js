import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';

const stats = [
  { value: '12,400+', label: 'Active Volunteers' },
  { value: '340+', label: 'Projects Completed' },
  { value: '58', label: 'Cities Reached' },
  { value: '1.2M', label: 'Hours Contributed' },
];

const causes = [
  { icon: '🌱', title: 'Environment', desc: 'Reforestation, clean-up drives, and climate advocacy campaigns.', color: '#00C896' },
  { icon: '📚', title: 'Education', desc: 'Tutoring, digital literacy, and skill-building workshops.', color: '#7C3AED' },
  { icon: '❤️', title: 'Healthcare', desc: 'Community health drives, mental wellness support, and first aid.', color: '#F43F5E' },
  { icon: '🏘️', title: 'Community', desc: 'Shelter assistance, food banks, and neighbourhood support.', color: '#F59E0B' },
  { icon: '💻', title: 'Digital Access', desc: 'Bridging the tech gap for underserved communities.', color: '#0EA5E9' },
  { icon: '🤝', title: 'Inclusion', desc: 'Diversity programs, accessibility, and social equity projects.', color: '#EC4899' },
];

const testimonials = [
  { name: 'Priya Sharma', role: 'Education Volunteer', quote: 'VolunteerNet connected me with a school that genuinely needed digital literacy instructors. The impact I\'ve made here is real.', avatar: 'PS' },
  { name: 'Rahul Verma', role: 'Tech Volunteer', quote: 'Being assigned meaningful projects through the dashboard keeps me motivated. I can actually see my contributions tracked.', avatar: 'RV' },
  { name: 'Anjali Mehta', role: 'Healthcare Volunteer', quote: 'The platform made it so easy to find volunteers for our health camp. We had a full team in less than 48 hours.', avatar: 'AM' },
];

const faqs = [
  { q: 'Who can sign up as a volunteer?', a: 'Anyone above 16 years with the willingness to contribute their time and skills can register. No prior experience required.' },
  { q: 'How are tasks assigned?', a: 'Our coordinators review your profile and skills, then assign tasks that are the best fit through the admin dashboard.' },
  { q: 'Is volunteering remote or in-person?', a: 'Both! We have opportunities ranging from fully remote digital tasks to local on-ground activities.' },
  { q: 'Can organisations partner with VolunteerNet?', a: 'Absolutely. NGOs and social enterprises can contact us to onboard their projects and get access to our volunteer pool.' },
];

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [counters, setCounters] = useState([0, 0, 0, 0]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCounters([12400, 340, 58, 1200000]);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="home">
      {/* NAVBAR */}
      <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="navbar__inner">
          <Link to="/" className="navbar__logo">
            <span className="logo-mark">V</span>
            <span className="logo-text">olunteer<em>Net</em></span>
          </Link>
          <div className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#causes" onClick={() => setMenuOpen(false)}>Causes</a>
            <a href="#impact" onClick={() => setMenuOpen(false)}>Impact</a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
            {/* <Link to="/volunteer-login" onClick={() => setMenuOpen(false)} style={{color:'var(--green)'}}>Volunteer Login</Link> */}
          </div>
          <div className="navbar__actions">
            <Link to="/volunteer-login" className="btn btn--white">Volunteer Login</Link>
            <Link to="/login" className="btn btn--white">Admin Login</Link>
            <Link to="/signup" className="btn btn--primary">Volunteer Registration</Link>
          </div>
          <button className="navbar__burger" onClick={() => setMenuOpen(!menuOpen)} aria-label="menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero__bg">
          <div className="hero__orb hero__orb--1"></div>
          <div className="hero__orb hero__orb--2"></div>
          <div className="hero__grid"></div>
        </div>
        <div className="hero__content">
          <div className="hero__badge">
            <span className="badge-dot"></span>
            Now accepting volunteers across India
          </div>
          <h1 className="hero__title">
            Connect. Contribute.<br />
            <span className="hero__title--accent">Change the World.</span>
          </h1>
          <p className="hero__subtitle">
            VolunteerNet is India's digital platform that matches passionate individuals
            with causes that need them most. Your skills can make a difference — right now.
          </p>
          <div className="hero__cta">
            <Link to="/signup" className="btn btn--hero-primary">Become a Volunteer</Link>
            <a href="#about" className="btn btn--hero-ghost">
              <span>Learn more</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 3v10M3 8l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </a>
          </div>
          <div className="hero__social-proof">
            <div className="avatars">
              {['PS','RV','AM','NK','SJ'].map((i, idx) => (
                <div key={idx} className="avatar-chip" style={{zIndex: 5 - idx}}>{i}</div>
              ))}
            </div>
            <p>Joined by <strong>12,000+</strong> volunteers this year</p>
          </div>
        </div>
        <div className="hero__visual">
          <div className="hero__card hero__card--main">
            <div className="card-header">
              <div className="card-dot card-dot--green"></div>
              <span>Task Assigned</span>
            </div>
            <h4>Digital Literacy Workshop</h4>
            <p>Teach basic computer skills in Sector 22, Chandigarh</p>
            <div className="card-footer">
              <span className="tag tag--green">Education</span>
              <span className="tag tag--amber">2 days left</span>
            </div>
          </div>
          <div className="hero__card hero__card--side">
            <div className="mini-stat">
              <span className="mini-stat__num">+47</span>
              <span>Volunteers this week</span>
            </div>
          </div>
          <div className="hero__card hero__card--bottom">
            <span className="check-icon">✓</span>
            <span>Task completed by Priya S.</span>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats" id="impact">
        <div className="container">
          <div className="stats__grid">
            {stats.map((s, i) => (
              <div className="stat-item" key={i}>
                <div className="stat-item__value">{s.value}</div>
                <div className="stat-item__label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="about" id="about">
        <div className="container about__inner">
          <div className="about__text">
            <div className="section-label">Who We Are</div>
            <h2 className="section-title">Built for those who believe <em>small actions scale.</em></h2>
            <p>VolunteerNet was born from a simple idea: talented, compassionate people exist everywhere — they just need a bridge to the right opportunities. We built that bridge.</p>
            <p>Our platform connects registered volunteers with mission-driven coordinators who assign tasks, track progress, and celebrate impact. From tech to grassroots, every contribution counts.</p>
            <div className="about__pillars">
              {[['🎯','Mission-Matched','We connect you with causes that fit your skills.'],
                ['📊','Impact-Tracked','Every task, every hour, every milestone — logged.'],
                ['🔒','Trust-First','Verified coordinators, transparent assignments.']].map(([icon, title, desc], i) => (
                <div className="pillar" key={i}>
                  <span className="pillar__icon">{icon}</span>
                  <div>
                    <strong>{title}</strong>
                    <p>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="about__visual">
            <div className="about__graphic">
              <div className="circle-ring circle-ring--outer"></div>
              <div className="circle-ring circle-ring--mid"></div>
              <div className="circle-ring circle-ring--inner"></div>
              <div className="circle-center">
                <span>🌍</span>
              </div>
              {['🎓','❤️','💻','🌱','🤝'].map((icon, i) => (
                <div key={i} className={`orbit-icon orbit-icon--${i}`}>{icon}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CAUSES */}
      <section className="causes" id="causes">
        <div className="container">
          <div className="section-label center">What We Work On</div>
          <h2 className="section-title center">Six causes. One mission.</h2>
          <p className="section-sub center">Every volunteer is matched to a cause area that aligns with their passion and availability.</p>
          <div className="causes__grid">
            {causes.map((c, i) => (
              <div className="cause-card" key={i} style={{'--accent': c.color}}>
                <div className="cause-card__icon">{c.icon}</div>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
                <div className="cause-card__line"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-it-works">
        <div className="container">
          <div className="section-label center">Simple Process</div>
          <h2 className="section-title center">From signup to impact in 3 steps</h2>
          <div className="steps">
            {[
              { num: '01', title: 'Register', desc: 'Sign up with your name, skills, and location. Takes less than 2 minutes.' },
              { num: '02', title: 'Get Matched', desc: 'Our coordinators review your profile and assign relevant tasks.' },
              { num: '03', title: 'Make Impact', desc: 'Complete tasks, track progress, and see your real-world contribution.' },
            ].map((step, i) => (
              <div className="step" key={i}>
                <div className="step__num">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
                {i < 2 && <div className="step__arrow">→</div>}
              </div>
            ))}
          </div>
          <div className="how-cta">
            <Link to="/signup" className="btn btn--primary btn--lg">Start Volunteering Today</Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonials">
        <div className="container">
          <div className="section-label center">Volunteer Stories</div>
          <h2 className="section-title center">Voices from our community</h2>
          <div className="testimonials__grid">
            {testimonials.map((t, i) => (
              <div className="testimonial-card" key={i}>
                <div className="quote-mark">"</div>
                <p className="testimonial-card__quote">{t.quote}</p>
                <div className="testimonial-card__author">
                  <div className="author-avatar">{t.avatar}</div>
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq" id="faq">
        <div className="container faq__inner">
          <div>
            <div className="section-label">Got Questions?</div>
            <h2 className="section-title">Frequently Asked</h2>
            <p>Still unsure? Reach out at <strong>hello@volunteernet.in</strong></p>
          </div>
          <div className="faq__list">
            {faqs.map((item, i) => (
              <div className={`faq-item ${openFaq === i ? 'faq-item--open' : ''}`} key={i} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <div className="faq-item__question">
                  <span>{item.q}</span>
                  <span className="faq-toggle">{openFaq === i ? '−' : '+'}</span>
                </div>
                {openFaq === i && <div className="faq-item__answer">{item.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="cta-banner">
        <div className="cta-banner__bg"></div>
        <div className="container cta-banner__content">
          <h2>Your community needs you.</h2>
          <p>Join thousands of volunteers making a measurable impact every day.</p>
          <div className="cta-banner__actions">
            <Link to="/signup" className="btn btn--white">Sign Up Free</Link>
            <Link to="/login" className="btn btn--outline-white">Admin Login</Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container footer__inner">
          <div className="footer__brand">
            <Link to="/" className="navbar__logo">
              <span className="logo-mark">V</span>
              <span className="logo-text">olunteer<em>Net</em></span>
            </Link>
            <p>Empowering communities through connected volunteerism.</p>
          </div>
          <div className="footer__links">
            <div>
              <h5>Platform</h5>
              <a href="#about">About</a>
              <a href="#causes">Causes</a>
              <Link to="/signup">Sign Up</Link>
              <Link to="/volunteer-login">Volunteer Login</Link>
              <Link to="/login">Admin Login</Link>
            </div>
            <div>
              <h5>Contact</h5>
              <a href="mailto:hello@volunteernet.in">hello@volunteernet.in</a>
              <a href="#">+91-98765-43210</a>
            </div>
          </div>
        </div>
        <div className="footer__bottom">
          <p>© 2024 VolunteerNet. Built with purpose.</p>
        </div>
      </footer>
    </div>
  );
}
