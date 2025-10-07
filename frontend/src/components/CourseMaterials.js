// CourseMaterials.js
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const CourseMaterials = ({ courseId, onClose }) => {
    const [materials, setMaterials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [newMaterial, setNewMaterial] = useState({
        type: 'video',
        title: '',
        url: '',
        content: '' // For quizzes
    });
    const [showAddMaterial, setShowAddMaterial] = useState(false);

    useEffect(() => {
        fetchMaterials();
    }, [courseId]);

    const fetchMaterials = async () => {
        try {
            const { data, error } = await supabase
                .from('course_materials')
                .select('*')
                .eq('course_id', courseId);

            if (error) {
                setError(error.message);
            } else {
                setMaterials(data || []);
            }
        } catch (error) {
            setError('Failed to fetch course materials.');
            console.error('Error fetching course materials:', error);
        } finally {
            setLoading(false);
        }
    };

    const addMaterial = async () => {
        try {
            const { data, error } = await supabase
                .from('course_materials')
                .insert([{ ...newMaterial, course_id: courseId }]);

            if (error) {
                setError(error.message);
            } else {
                fetchMaterials();
                setNewMaterial({ type: 'video', title: '', url: '', content: '' });
                setShowAddMaterial(false);
            }
        } catch (error) {
            setError('Failed to add course material.');
            console.error('Error adding course material:', error);
        }
    };

    const deleteMaterial = async (materialId) => {
        try {
            const { error } = await supabase
                .from('course_materials')
                .delete()
                .eq('id', materialId);

            if (error) {
                setError(error.message);
            } else {
                fetchMaterials();
            }
        } catch (error) {
            setError('Failed to delete course material.');
            console.error('Error deleting course material:', error);
        }
    };

    const handleInputChange = (e) => {
        setNewMaterial({ ...newMaterial, [e.target.name]: e.target.value });
    };

    if (loading) {
        return <div>Loading course materials...</div>;
    }

    if (error) {
        return <div>Error: {error}</div>;
    }

    return (
        <div className="course-materials-container">
            <h2>Manage Course Materials</h2>
            <button onClick={() => setShowAddMaterial(true)}>Add Material</button>
            <button onClick={onClose}>Close</button>

            {showAddMaterial && (
                <div className="add-material-form">
                    <h3>Add New Material</h3>
                    <select name="type" value={newMaterial.type} onChange={handleInputChange}>
                        <option value="video">Video</option>
                        <option value="document">Document</option>
                        <option value="quiz">Quiz</option>
                    </select>
                    <input type="text" name="title" placeholder="Title" value={newMaterial.title} onChange={handleInputChange} />
                    {newMaterial.type !== 'quiz' && (
                        <input type="text" name="url" placeholder="URL" value={newMaterial.url} onChange={handleInputChange} />
                    )}
                    {newMaterial.type === 'quiz' && (
                        <textarea name="content" placeholder="Quiz Content (JSON)" value={newMaterial.content} onChange={handleInputChange} />
                    )}
                    <button onClick={addMaterial}>Save Material</button>
                </div>
            )}

            <ul className="materials-list">
                {materials.map(material => (
                    <li key={material.id}>
                        {material.title} ({material.type})
                        <button onClick={() => deleteMaterial(material.id)}>Delete</button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default CourseMaterials;
