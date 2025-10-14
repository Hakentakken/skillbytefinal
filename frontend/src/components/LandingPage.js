import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import './LandingPage.css';

const LandingPage = () => {
    const testimonials = [
        {
            text: "Thanks to SkillByte's focused 30-day sprint, I was able to learn React and build a portfolio that impressed employers. I started my new job as a front-end developer within a month!",
            author: "Priya Sharma",
            title: "Front-End Developer, Tech Solutions Inc."
        },
        {
            text: "I was stuck in tutorial hell before SkillByte. The 30-day sprint helped me cut through the noise and learn practical skills. I'm now earning a living as a freelance web designer!",
            author: "Amit Patel",
            title: "Freelance Web Designer"
        },
        {
            text: "SkillByte's 30-day sprint on data science helped me transition from a marketing role to a data analyst. The hands-on projects were invaluable!",
            author: "Lakshmi Reddy",
            title: "Data Analyst, GlobalTech Solutions"
        },
        {
            text: "I was struggling to learn mobile development on my own. SkillByte's structured approach and expert instructors made all the difference. I now have a job as an iOS developer!",
            author: "David Kim",
            title: "iOS Developer, Mobile Apps Inc."
        }
    ];

    const [currentTestimonial, setCurrentTestimonial] = useState(0);
    const [animating, setAnimating] = useState(false);

    const nextTestimonial = () => {
        setAnimating(true);
        setTimeout(() => {
            setCurrentTestimonial((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
            setAnimating(false);
        }, 300); // Match the animation duration
    };

    const prevTestimonial = () => {
        setCurrentTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
    };

    return (
        <div className="landing-page">
            <Navbar />

            {/* Hero Section */}
            <section className="hero">
                <div className="hero-content">
                    <div className="hero-text">
                        <h1 className="hero-title">Master a High-Income Skill in Just 30 Days</h1>
                        <p className="hero-subtitle">
                            Join our 30-day intensive training program designed to equip you with in-demand skills.
                            On the 31st day, you'll be ready to step into the job market with confidence.
                        </p>
                        <div className="hero-buttons">
                            <Link to="/signup" className="btn btn-primary-blue btn-large">
                                Start My 30-Day Sprint
                            </Link>
                        </div>
                    </div>
                    <div className="hero-image">
                        <img
                            className="hero-img"
                            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
                        />
                    </div>
                </div>
            </section>

            {/* Why We Started Section */}
            <section className="why-started">
                <div className="why-content">
                    <div className="why-text">
                        <h2 className="why-title">Why We Started Skillbyte</h2>
                        <p className="why-description">
                            We know the frustration of endless courses with no real results. That's why we built Skillbyte—to compress
                            skill-building into 30 focused days, with outcomes that actually pay off in the real world.
                        </p>
                    </div>
                    <div className="why-image">
                        <div className="mountain-icon">🏔️</div>
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            <section className="testimonials">
                <div className="testimonials-content">
                    <h2 className="testimonials-title">Learners Who Took the Leap</h2>
                    <p className="testimonials-subtitle">Skillbyte transformed my career in just 30 days...</p>


                    <div className={`testimonial-card ${animating ? 'fade-in' : ''}`}>
                        <div className="stars">★★★★★</div>
                        <p className="testimonial-text">
                            {testimonials[currentTestimonial].text}
                        </p>
                        <div className="testimonial-author">
                            <div className="author-avatar">👤</div>
                            <div className="author-info">
                                <div className="author-name">{testimonials[currentTestimonial].author}</div>
                                <div className="author-title">{testimonials[currentTestimonial].title}</div>
                            </div>
                        </div>
                    </div>
                    <div className="testimonials-navigation">
                        <button className="arrow-btn left" onClick={prevTestimonial}>←</button>
                        <button  className="arrow-btn right" onClick={nextTestimonial}>→</button>
                    </div>
                </div>
            </section>

      {/* Features Section */}
      <section className="features">
        <div className="features-content">
          <h2 className="section-title">What Makes SkillByte Different</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>30-Day Sprints</h3>
              <p>Short, intense programs designed to build one job-ready skill fast.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🧭</div>
              <h3>Structured Roadmaps</h3>
              <p>No more tutorial hell. Day-by-day learning paths with checkpoints.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🧪</div>
              <h3>Hands-on Projects</h3>
              <p>Build portfolio-ready projects that recruiters actually want to see.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Outcome Focused</h3>
              <p>Daily milestones, weekly reviews, and a clear “Day-31” plan.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="categories">
        <div className="categories-content">
          <h2 className="section-title">Popular Categories</h2>
          <div className="categories-grid">
            <div className="category-card">
              <div className="category-icon">💻</div>
              <h3>Web Development</h3>
              <p>React, Node.js, APIs, Deployment</p>
            </div>
            <div className="category-card">
              <div className="category-icon">📊</div>
              <h3>Data Science</h3>
              <p>Python, ML, Analytics, Visualization</p>
            </div>
            <div className="category-card">
              <div className="category-icon">🎨</div>
              <h3>Design</h3>
              <p>UI/UX, Wireframing, Prototyping</p>
            </div>
            <div className="category-card">
              <div className="category-icon">✍️</div>
              <h3>Marketing</h3>
              <p>Copywriting, Funnels, Growth</p>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Stats */}
      <section className="stats">
        <div className="stats-content">
          <div className="stat-card">
            <div className="stat-number">10k+</div>
            <div className="stat-label">Learners</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">120+</div>
            <div className="stat-label">Projects Built</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">95%</div>
            <div className="stat-label">Completion Rate</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">30 Days</div>
            <div className="stat-label">To Job-Ready</div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq">
        <div className="faq-content">
          <h2 className="section-title">Frequently Asked Questions</h2>
          <div className="faq-grid">
            <div className="faq-item">
              <h4>How do the 30-day sprints work?</h4>
              <p>You get a day-by-day plan, weekly checkpoints, and a final project to ship on Day 30.</p>
            </div>
            <div className="faq-item">
              <h4>Are there beginner-friendly tracks?</h4>
              <p>Yes. We have beginner, intermediate, and advanced paths across all categories.</p>
            </div>
            <div className="faq-item">
              <h4>Do I get access to materials after the sprint?</h4>
              <p>Absolutely. You keep lifetime access to course PDFs, projects, and updates.</p>
            </div>
            <div className="faq-item">
              <h4>Can I learn at my own pace?</h4>
              <p>Yes. The sprint is designed for momentum, but you can take it asynchronously.</p>
            </div>
          </div>
        </div>
      </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="cta-content">
                    <div className="cta-text">
                        <h2 className="cta-title">Your 30-Day Transformation Starts Now</h2>
                        <p className="cta-description">
                            Don't spend months learning without results. Take a sprint with Skillbyte and start
                            monetizing your skills in just 30 days.
                        </p>
                        <Link to="/signup" className="btn btn-primary-blue btn-large">
                            Start My Sprint
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                <div className="footer-content">
                    <div className="subscription-section">
                        <div className="subscription-text">
                            <h3 className="subscription-title">Subscribe to updates</h3>
                            <p className="subscription-subtitle">Stay informed about our latest courses and offers!</p>
                        </div>
                        <div className="subscription-form">
                            <input
                                type="email"
                                placeholder="Your email here"
                                className="email-input"
                            />
                            <button className="btn btn-primary-blue">Join</button>
                        </div>
                        <p className="privacy-text">
                            We respect your privacy. Read our <a href="#" className="privacy-link">Privacy Policy</a>.
                        </p>
                    </div>

                    <div className="footer-links">
                        <div className="footer-column">
                            <h4 className="footer-column-title">Resources</h4>
                            <a href="#" className="footer-link">Blog Posts</a>
                            <a href="#" className="footer-link">FAQs</a>
                            <a href="#" className="footer-link">Contact Us</a>
                            <a href="#" className="footer-link">Support</a>
                            <a href="#" className="footer-link">Community</a>
                        </div>

                        <div className="footer-column">
                            <h4 className="footer-column-title">Company</h4>
                            <a href="#" className="footer-link">About Us</a>
                            <a href="#" className="footer-link">Careers</a>
                            <a href="#" className="footer-link">Press Releases</a>
                            <a href="#" className="footer-link">Partnerships</a>
                            <a href="#" className="footer-link">Events</a>
                        </div>

                        <div className="footer-column">
                            <h4 className="footer-column-title">Legal</h4>
                            <a href="#" className="footer-link">Privacy Policy</a>
                            <a href="#" className="footer-link">Terms of Use</a>
                            <a href="#" className="footer-link">User Agreement</a>
                            <a href="#" className="footer-link">Cookie Policy</a>
                            <a href="#" className="footer-link">Feedback</a>
                        </div>

                        <div className="footer-column">
                            <h4 className="footer-column-title">Follow Us</h4>
                            <a href="#" className="footer-link">Facebook</a>
                            <a href="#" className="footer-link">Twitter</a>
                            <a href="#" className="footer-link">LinkedIn</a>
                            <a href="#" className="footer-link">Instagram</a>
                            <a href="#" className="social-icon">YouTube</a>
                        </div>

                        <div className="footer-column">
                            <h4 className="footer-column-title">Contact Info</h4>
                            <a href="#" className="footer-link">Email Support</a>
                            <a href="#" className="footer-link">Call Us</a>
                            <a href="#" className="footer-link">Live Chat</a>
                            <a href="#" className="footer-link">Help Center</a>
                            <a href="#" className="footer-link">Report Issue</a>
                        </div>
                    </div>

                    <div className="footer-bottom">
                        <div className="footer-bottom-left">
                            <p className="copyright">© 2025 Skillbyte. All rights reserved.</p>
                            <div className="footer-bottom-links">
                                <a href="#" className="footer-bottom-link">Privacy Policy</a>
                                <a href="#" className="footer-bottom-link">Terms of Service</a>
                                <a href="#" className="footer-bottom-link">Cookie Settings</a>
                            </div>
                        </div>
                        <div className="footer-bottom-right">
                            <div className="social-icons">
                                <a href="#" className="social-icon">📷</a>
                                <a href="#" className="social-icon">🐦</a>
                                <a href="#" className="social-icon">💼</a>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;