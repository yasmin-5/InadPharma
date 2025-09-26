
import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { CURRENT_USER_ID } from '../constants';
import { useNotifications } from '../context/NotificationContext';
import { User } from '../types';

const ProfileView = () => {
    const { state, dispatch } = useAppContext();
    const { addNotification } = useNotifications();
    const currentUser = state.users[CURRENT_USER_ID];

    const [formData, setFormData] = useState<Partial<User>>({
        name: '',
        email: '',
        role: 'Member',
    });

    useEffect(() => {
        if (currentUser) {
            setFormData({
                name: currentUser.name,
                email: currentUser.email,
                role: currentUser.role,
            });
        }
    }, [currentUser]);

    if (!currentUser) {
        return <div className="p-8">Loading profile...</div>;
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        dispatch({
            type: 'UPDATE_USER',
            payload: {
                userId: currentUser.id,
                updates: formData,
            }
        });
        addNotification('Profile updated successfully!');
    };

    return (
        <div className="p-8 max-w-4xl mx-auto animate-fadeIn">
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="p-8 border-b border-gray-200 dark:border-gray-700">
                     <div className="flex items-center space-x-6">
                        <img src={currentUser.avatarUrl} alt="User Avatar" className="w-24 h-24 rounded-full" />
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{currentUser.name}</h1>
                            <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your personal settings and preferences.</p>
                        </div>
                    </div>
                </div>
                <form onSubmit={handleSubmit} className="p-8">
                    <div className="space-y-6">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                            <input type="text" name="name" id="name" value={formData.name} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-900/50 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 border border-gray-300 dark:border-gray-600" />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                            <input type="email" name="email" id="email" value={formData.email} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-900/50 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 border border-gray-300 dark:border-gray-600" />
                        </div>
                         <div>
                            <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                            <select name="role" id="role" value={formData.role} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-900/50 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 border border-gray-300 dark:border-gray-600">
                                 <option value="Member">Member</option>
                                 <option value="Admin">Admin</option>
                            </select>
                        </div>
                    </div>
                    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                        <button type="submit" className="px-6 py-2 bg-purple-600 text-white rounded-lg font-semibold text-sm hover:bg-purple-700 transition-colors">
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProfileView;
