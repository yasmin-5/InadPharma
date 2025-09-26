import React from 'react';
import { User } from '../../types';

interface AvatarProps {
  user: User;
}

const Avatar: React.FC<AvatarProps> = ({ user }) => {
  return (
    <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-gray-200 dark:border-gray-700" title={user.name}>
      <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
    </div>
  );
};

export default Avatar;