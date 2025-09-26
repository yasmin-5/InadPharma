

import React from 'react';
import { Icon } from './common/Icon';
import { ActionModalType } from '../App';

interface BottomActionBarProps {
  onButtonClick: (modalType: ActionModalType) => void;
}

const ActionButton: React.FC<{
  icon: React.ComponentProps<typeof Icon>['type'];
  label: string;
  onClick: () => void;
}> = ({ icon, label, onClick }) => (
  <button 
    onClick={onClick} 
    className="flex flex-col items-center justify-center text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors w-16 sm:w-20 text-center group"
  >
    <div className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-gray-200/50 dark:bg-gray-700/50 group-hover:bg-purple-100 dark:group-hover:bg-purple-900/50 mb-1 transition-colors">
        <Icon type={icon} className="w-5 h-5 sm:w-6 sm:h-6" />
    </div>
    <span className="text-xs font-semibold">{label}</span>
  </button>
);


const BottomActionBar: React.FC<BottomActionBarProps> = ({ onButtonClick }) => {
  return (
    <footer className="absolute bottom-0 left-0 right-0 z-30 flex justify-center pb-4">
        <div className="flex items-center justify-center space-x-1 sm:space-x-2 bg-white/70 dark:bg-gray-800/70 backdrop-blur-md px-2 sm:px-4 py-2 sm:py-3 rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50">
            <ActionButton icon="filePlus" label="New Task" onClick={() => onButtonClick('task')} />
            <ActionButton icon="gitBranch" label="Subtask" onClick={() => onButtonClick('subtask')} />
            <ActionButton icon="user-plus" label="New Team" onClick={() => onButtonClick('create-team')} />
            <ActionButton icon="users" label="Manage Team" onClick={() => onButtonClick('team')} />
            <ActionButton icon="building-2" label="Department" onClick={() => onButtonClick('department')} />
        </div>
    </footer>
  );
};

export default BottomActionBar;
