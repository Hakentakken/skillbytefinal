// /frontend/src/components/CourseDetail.js
import React, { useMemo, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './CourseDetail.css';
import PDFWeek1 from '../course_pdf/30-Day Copywriting Sprint MVP- SKILLBYTE.pdf';
import PDFWeek2 from '../course_pdf/30-Day Copywriting Sprint MVP- SKILLBYTE-2.pdf';
import PDFWeek3 from '../course_pdf/30-Day Copywriting Sprint MVP- SKILLBYTE-3.pdf';
import PDFWeek4 from '../course_pdf/30-Day Copywriting Sprint MVP- SKILLBYTE-4.pdf';
import PDFWeek5 from '../course_pdf/30-Day Copywriting Sprint MVP- SKILLBYTE-5.pdf';
import PDFWeek6 from '../course_pdf/30-Day Copywriting Sprint MVP- SKILLBYTE-6.pdf';
import PDFWeek7 from '../course_pdf/30-Day Copywriting Sprint MVP- SKILLBYTE-7.pdf';

function CourseDetail() {
  const { courseId } = useParams();
  const [isEnrolled, setIsEnrolled] = useState(false);

  // Demo course data
  const demoCourses = {
    'demo-copywriting': {
      title: '30-Day Copywriting Sprint (Demo)',
      description: 'Master persuasive writing in 30 days. Learn headlines, body copy, CTAs, and editing techniques.',
      instructor: 'SkillByte Team',
      price: 0,
      category: 'Marketing',
      difficulty: 'Beginner',
      rating: 4.8,
      students: 1250,
      duration: '7 weeks',
      image_url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
    },
    'demo-webdev': {
      title: 'Full-Stack Web Development Bootcamp',
      description: 'Build modern web applications with React, Node.js, and databases. From zero to deployment.',
      instructor: 'Alex Johnson',
      price: 299,
      category: 'Web Development',
      difficulty: 'Intermediate',
      rating: 4.9,
      students: 2100,
      duration: '12 weeks',
      image_url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
    },
    'demo-datascience': {
      title: 'Data Science & Machine Learning',
      description: 'Learn Python, statistics, and ML algorithms. Work with real datasets and build predictive models.',
      instructor: 'Dr. Sarah Chen',
      price: 399,
      category: 'Data Science',
      difficulty: 'Advanced',
      rating: 4.7,
      students: 890,
      duration: '16 weeks',
      image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
    },
    'demo-design': {
      title: 'UI/UX Design Masterclass',
      description: 'Create stunning user interfaces and experiences. Learn Figma, prototyping, and design thinking.',
      instructor: 'Maria Rodriguez',
      price: 199,
      category: 'Design',
      difficulty: 'Beginner',
      rating: 4.6,
      students: 1500,
      duration: '8 weeks',
      image_url: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
    }
  };

  // Build week-wise content from local PDFs for copywriting course
  const courseWeeks = useMemo(() => [
    {
      week_number: 1,
      title: 'Week 1: Introduction',
      pdf_path: PDFWeek1,
    },
    {
      week_number: 2,
      title: 'Week 2: Research Foundations',
      pdf_path: PDFWeek2,
    },
    {
      week_number: 3,
      title: 'Week 3: Problem → Promise',
      pdf_path: PDFWeek3,
    },
    {
      week_number: 4,
      title: 'Week 4: Headlines & Hooks',
      pdf_path: PDFWeek4,
    },
    {
      week_number: 5,
      title: 'Week 5: Body Copy & Benefits',
      pdf_path: PDFWeek5,
    },
    {
      week_number: 6,
      title: 'Week 6: Offers & CTAs',
      pdf_path: PDFWeek6,
    },
    {
      week_number: 7,
      title: 'Week 7: Revision & Publishing',
      pdf_path: PDFWeek7,
    },
  ], []);

  const currentCourse = demoCourses[courseId];

  useEffect(() => {
    if (courseId && demoCourses[courseId]) {
      const enrolled = JSON.parse(localStorage.getItem('enrolled_courses') || '[]');
      setIsEnrolled(enrolled.includes(courseId));
    } else {
      setIsEnrolled(false);
    }
  }, [courseId]);

  const handleEnroll = () => {
    const enrolled = JSON.parse(localStorage.getItem('enrolled_courses') || '[]');
    if (!enrolled.includes(courseId)) {
      enrolled.push(courseId);
      localStorage.setItem('enrolled_courses', JSON.stringify(enrolled));
      setIsEnrolled(true);
    }
  };

  if (!currentCourse) {
    return (
      <div className="course-detail-container">
        <div className="error-message">
          <h2>Course Not Found</h2>
          <p>The course you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  if (!isEnrolled) {
    return (
      <div className="course-detail-container">
        <div className="course-preview">
          <div className="course-hero">
            <img src={currentCourse.image_url} alt={currentCourse.title} className="course-hero-image" />
            <div className="course-hero-content">
              <h1>{currentCourse.title}</h1>
              <p className="course-description">{currentCourse.description}</p>
              
              <div className="course-info">
                <div className="info-item">
                  <span className="label">Instructor:</span>
                  <span className="value">{currentCourse.instructor}</span>
                </div>
                <div className="info-item">
                  <span className="label">Category:</span>
                  <span className="value">{currentCourse.category}</span>
                </div>
                <div className="info-item">
                  <span className="label">Difficulty:</span>
                  <span className="value">{currentCourse.difficulty}</span>
                </div>
                <div className="info-item">
                  <span className="label">Duration:</span>
                  <span className="value">{currentCourse.duration}</span>
                </div>
                <div className="info-item">
                  <span className="label">Rating:</span>
                  <span className="value">★★★★★ {currentCourse.rating}</span>
                </div>
                <div className="info-item">
                  <span className="label">Students:</span>
                  <span className="value">{currentCourse.students}</span>
                </div>
              </div>
              
              <div className="enrollment-section">
                <div className="price">
                  {currentCourse.price === 0 ? 'FREE' : `$${currentCourse.price}`}
                </div>
                <button className="enroll-btn" onClick={handleEnroll}>
                  {currentCourse.price === 0 ? 'Enroll Free' : `Enroll - $${currentCourse.price}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="course-detail-container">
      <div className="course-header">
        <img src={currentCourse.image_url} alt={currentCourse.title} className="course-header-image" />
        <div className="course-header-content">
          <h1>{currentCourse.title}</h1>
          <p className="course-description">{currentCourse.description}</p>
          <div className="course-meta">
            <span className="instructor">Instructor: {currentCourse.instructor}</span>
            <span className="rating">★★★★★ {currentCourse.rating}</span>
            <span className="students">{currentCourse.students} students</span>
          </div>
        </div>
      </div>

      {courseId === 'demo-copywriting' ? (
        <div className="course-content">
          <h2>Course Curriculum</h2>
          <div className="weeks-grid">
            {courseWeeks.map((week) => (
              <div key={week.week_number} className="week-card">
                <div className="week-number">{week.week_number}</div>
                <div className="week-content">
                  <h3>{week.title}</h3>
                  <a 
                    href={week.pdf_path} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="pdf-link"
                  >
                    📄 View PDF Material
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="course-content">
          <h2>Course Content</h2>
          <div className="coming-soon">
            <h3>🚀 Coming Soon!</h3>
            <p>This course content is being prepared. Check back soon for updates!</p>
            <div className="progress-indicator">
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '25%'}}></div>
              </div>
              <span>25% Complete</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseDetail;
