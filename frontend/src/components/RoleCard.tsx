import React from 'react';
import { Role } from '../types';

interface RoleCardProps {
  role: Role;
  onSelect: () => void;
}

const RoleCard: React.FC<RoleCardProps> = ({ role, onSelect }) => {
  return (
    <div className="card card-hover cursor-pointer" onClick={onSelect}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
          <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
          </svg>
        </div>
        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {role.title}
      </h3>
      
      <p className="text-gray-600 text-sm line-clamp-3 mb-4">
        {role.description}
      </p>
      
      <button className="w-full btn-primary text-sm">
        Start Interview
      </button>
    </div>
  );
};

export default RoleCard;
