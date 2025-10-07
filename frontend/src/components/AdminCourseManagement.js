import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import './AdminCourseManagement.css';
import CreateCourseModal from './CreateCourseModal'; // Import modal
import EditCourseModal from './EditCourseModal';     // Import modal
import CourseMaterials from './CourseMaterials'; //Import CourseMaterial component

const AdminCourseManagement = () => {
    const { user, profile } = useAuth();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);
    const [selectedCourseId, setSelectedCourseId] = useState(null); // Track the selected course for material management

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const { data, error } = await supabase
                .from('courses')
                .select('*');

            if (error) {
                setError(error.message);
            } else {
                setCourses(data || []);
            }
        } catch (error) {
            setError('Failed to fetch courses.');
            console.error('Error fetching courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const createCourse = async (newCourseData) => {
        try {
            const { data, error } = await supabase
                .from('courses')
                .insert([newCourseData]);

            if (error) {
                setError(error.message);
            } else {
                fetchCourses();
                setShowCreateModal(false);
            }
        } catch (error) {
            setError('Failed to create course.');
            console.error('Error creating course:', error);
        }
    };

    const updateCourse = async (courseId, updatedCourseData) => {
        try {
            const { data, error } = await supabase
                .from('courses')
                .update(updatedCourseData)
                .eq('id', courseId);

            if (error) {
                setError(error.message);
            } else {
                fetchCourses();
                setEditingCourse(null);
            }
        } catch (error) {
            setError('Failed to update course.');
            console.error('Error updating course:', error);
        }
    };

    const deleteCourse = async (courseId) => {
        try {
            const { error } = await supabase
                .from('courses')
                .delete()
                .eq('id', courseId);

            if (error) {
                setError(error.message);
            } else {
                fetchCourses();
            }
        } catch (error) {
            setError('Failed to delete course.');
            console.error('Error deleting course:', error);
        }
    };

    const approveCourse = async (courseId) => {
        try {
            const { error } = await supabase
                .from('courses')
                .update({ is_approved: true })
                .eq('id', courseId);

            if (error) {
                setError(error.message);
            } else {
                fetchCourses();
            }
        } catch (error) {
            setError('Failed to approve course.');
            console.error('Error approving course:', error);
        }
    };

    const rejectCourse = async (courseId) => {
        try {
            const { error } = await supabase
                .from('courses')
                .update({ is_approved: false })
                .eq('id', courseId);

            if (error) {
                setError(error.message);
            } else {
                fetchCourses();
            }
        } catch (error) {
            setError('Failed to reject course.');
            console.error('Error rejecting course:', error);
        }
    };

    const handleOpenCreateModal = () => {
        setShowCreateModal(true);
    }

    const handleCloseCreateModal = () => {
        setShowCreateModal(false);
    }

    const handleOpenEditModal = (course) => {
        setEditingCourse(course)
    }

    const handleCloseEditModal = () => {
        setEditingCourse(null)
    }

    // Handle material management
    const handleManageMaterials = (courseId) => {
        setSelectedCourseId(courseId);
    }
    // Close material management component
    const handleCloseMaterials = () => {
        setSelectedCourseId(null);
    }

    if (loading) {
        return <div>Loading...</div>;
    }

    if (error) {
        return <div>Error: {error}</div>;
    }

    return (
        <div className="bg-red-100">
            <h2>Course Management</h2>
            <button onClick={handleOpenCreateModal}>Create Course</button>

            {showCreateModal && (
                <CreateCourseModal
                    onClose={handleCloseCreateModal}
                    onCreateCourse={createCourse}
                />
            )}

            {editingCourse && (
                <EditCourseModal
                    course={editingCourse}
                    onClose={handleCloseEditModal}
                    onUpdateCourse={updateCourse}
                />
            )}

            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Difficulty</th>
                        <th>Instructor</th>
                        <th>Approval Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {courses.map((course) => (
                        <tr key={course.id}>
                            <td>{course.title}</td>
                            <td>{course.category}</td>
                            <td>{course.difficulty}</td>
                            <td>{/* Fetch Instructor Name */}</td>
                            <td>{course.is_approved ? 'Approved' : 'Pending'}</td>
                            <td>
                                <button onClick={() => handleOpenEditModal(course)}>Edit</button>
                                <button onClick={() => deleteCourse(course.id)}>Delete</button>
                                {!course.is_approved && (
                                    <button onClick={() => approveCourse(course.id)}>Approve</button>
                                )}
                                {course.is_approved && (
                                    <button onClick={() => rejectCourse(course.id)}>Reject</button>
                                )}
                                <button onClick={() => handleManageMaterials(course.id)}>Manage Materials</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
              {selectedCourseId && (
                  <CourseMaterials
                      courseId={selectedCourseId}
                      onClose={handleCloseMaterials}
                  />
              )}
        </div>
    );
};

export default AdminCourseManagement;
