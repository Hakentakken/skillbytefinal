import React, { useState } from 'react';

const CreateCourseModal = ({ onClose, onCreateCourse }) => {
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

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Handle boolean values for checkboxes
        const newValue = type === 'checkbox' ? checked : value;
        setFormData({ ...formData, [name]: newValue });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        onCreateCourse(formData);
    };

    return (
        <div className="modal">
            <div className="modal-content">
                <span className="close" onClick={onClose}>
                    &times;
                </span>
                <h2>Create Course</h2>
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
                    <button type="submit">Create</button>
                </form>
            </div>
        </div>
    );
};

export default CreateCourseModal;