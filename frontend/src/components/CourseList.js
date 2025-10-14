// /frontend/src/components/CourseList.js
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './CourseList.css';

function CourseList() {
  const navigate = useNavigate();
  const [enrolledCourses, setEnrolledCourses] = useState(new Set());

  // Hardcoded demo courses
  const demoCourses = [
    {
      id: 'demo-copywriting',
      title: '30-Day Copywriting Sprint (Free Demo)',
      description: 'Master persuasive writing in 30 days. Learn headlines, body copy, CTAs, and editing techniques.',
      price: 0,
      category: 'Marketing',
      difficulty: 'Beginner',
      image_url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      instructor: 'SkillByte Team',
      rating: 4.8,
      students: 1250,
      duration: '7 weeks'
    },
    {
      id: 'demo-webdev',
      title: 'Full-Stack Web Development Bootcamp',
      description: 'Build modern web applications with React, Node.js, and databases. From zero to deployment.',
      price: 299,
      category: 'Web Development',
      difficulty: 'Intermediate',
      image_url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      instructor: 'Alex Johnson',
      rating: 4.9,
      students: 2100,
      duration: '12 weeks'
    },
    {
      id: 'demo-datascience',
      title: 'Data Science & Machine Learning',
      description: 'Learn Python, statistics, and ML algorithms. Work with real datasets and build predictive models.',
      price: 399,
      category: 'Data Science',
      difficulty: 'Advanced',
      image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      instructor: 'Dr. Sarah Chen',
      rating: 4.7,
      students: 890,
      duration: '16 weeks'
    },
    {
      id: 'demo-design',
      title: 'UI/UX Design Masterclass',
      description: 'Create stunning user interfaces and experiences. Learn Figma, prototyping, and design thinking.',
      price: 199,
      category: 'Design',
      difficulty: 'Beginner',
      image_url: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      instructor: 'Maria Rodriguez',
      rating: 4.6,
      students: 1500,
      duration: '8 weeks'
    }
  ];

  useEffect(() => {
    // Load enrolled courses from localStorage
    const enrolled = JSON.parse(localStorage.getItem('enrolled_courses') || '[]');
    setEnrolledCourses(new Set(enrolled));
  }, []);

  const handleEnroll = (courseId) => {
    const newEnrolled = [...enrolledCourses];
    newEnrolled.push(courseId);
    setEnrolledCourses(new Set(newEnrolled));
    localStorage.setItem('enrolled_courses', JSON.stringify(newEnrolled));
    
    // Navigate to course detail
    navigate(`/course/${courseId}`);
  };

  const isEnrolled = (courseId) => {
    return enrolledCourses.has(courseId);
  };

  return (
    <div className="course-list-container">
      <div className="course-list-header">
        <h1>Available Courses</h1>
        <p>Choose from our curated selection of high-quality courses</p>
      </div>
      
      <div className="courses-grid">
        {demoCourses.map((course) => (
          <div key={course.id} className="course-card">
            <div className="course-image-container">
              <img src={course.image_url} alt={course.title} className="course-image" />
              <div className="course-price-badge">
                {course.price === 0 ? 'FREE' : `$${course.price}`}
              </div>
            </div>
            
            <div className="course-content">
              <h3 className="course-title">{course.title}</h3>
              <p className="course-description">{course.description}</p>
              
              <div className="course-meta">
                <div className="course-instructor">
                  <span className="instructor-label">Instructor:</span>
                  <span className="instructor-name">{course.instructor}</span>
                </div>
                
                <div className="course-stats">
                  <div className="rating">
                    <span className="stars">★★★★★</span>
                    <span className="rating-value">{course.rating}</span>
                  </div>
                  <div className="students-count">{course.students} students</div>
                </div>
                
                <div className="course-tags">
                  <span className="tag category">{course.category}</span>
                  <span className="tag difficulty">{course.difficulty}</span>
                  <span className="tag duration">{course.duration}</span>
                </div>
              </div>
              
              <div className="course-actions">
                {isEnrolled(course.id) ? (
                  <Link to={`/course/${course.id}`} className="btn btn-outline">
                    Continue Learning
                  </Link>
                ) : (
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleEnroll(course.id)}
                  >
                    {course.price === 0 ? 'Enroll Free' : `Enroll - $${course.price}`}
                  </button>
                )}
                <Link to={`/course/${course.id}`} className="btn btn-secondary">
                  View Details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CourseList;
