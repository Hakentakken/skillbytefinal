import React, { useState, useEffect } from 'react';

const EditCourseModal = ({ course, onClose, onUpdateCourse }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        instructor_id: '',
        category: '',
        difficulty: '',
        tags: [],
        price: 0,
        is_approved: false,
    });

    useEffect(() => {
        if (course) {
            setFormData({
                title: course.title || '',
                description: course.description || '',
                instructor_id: course.instructor_id || '',
                category: course.category || '',
                difficulty: course.difficulty || '',
                tags: course.tags || [],
                price: course.price || 0,
                is_approved: course.is_approved || false,
            });
        }
    }, [course]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Handle boolean values (checkbox)
        const newValue = type === 'checkbox' ? checked : value;

        setFormData({ ...formData, [name]: newValue });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        onUpdateCourse(course.id, formData);
    };

    if (!course) {
        return null;
    }

    return (
        <div className="modal">
            <div className="modal-content">
                <span className="close" onClick={onClose}>
                    &times;
                </span>
                <h2>Edit Course</h2>
                <form onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="title">Title:</label>
                        <input type="text" id="title" name="title" value={formData.title} onChange={handleChange} />
                    </div>
                    <div>
                        <label htmlFor="description">Description:</label>
                        <textarea id="description" name="description" value={formData.description} onChange={handleChange} />
                    </div>
                    <div>
                        <label htmlFor="instructor_id">Instructor ID:</label>
                        <input type="text" id="instructor_id" name="instructor_id" value={formData.instructor_id} onChange={handleChange} />
                    </div>
                    <div>
                        <label htmlFor="category">Category:</label>
                        <input type="text" id="category" name="category" value={formData.category} onChange={handleChange} />
                    </div>
                    <div>
                        <label htmlFor="difficulty">Difficulty:</label>
                        <select id="difficulty" name="difficulty" value={formData.difficulty} onChange={handleChange}>
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="price">Price:</label>
                        <input type="number" id="price" name="price" value={formData.price} onChange={handleChange} />
                    </div>
                    <div>
                        <label htmlFor="is_approved">Approve Course:</label>
                        <input
                            type="checkbox"
                            id="is_approved"
                            name="is_approved"
                            checked={formData.is_approved}
                            onChange={handleChange}
                        />
                    </div>
                    <button type="submit">Update</button>
                </form>
            </div>
        </div>
    );
};

export default EditCourseModal;