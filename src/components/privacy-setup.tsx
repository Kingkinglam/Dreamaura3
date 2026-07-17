'use client';

import React, { useState } from 'react';

interface ProjectModule {
  id: string;
  name: string;
  description: string;
}

interface PrivacyState {
  [key: string]: 'Private' | 'AI Only' | 'Matched Only' | 'Public';
}

interface LegacyPermissions {
  [key: string]: boolean;
}

const projectModules: ProjectModule[] = [
  { id: 'dreams', name: 'Dream Journal', description: 'Your personal dream entries and journal' },
  { id: 'memories', name: 'Memory Bank', description: 'Stored memories and life events' },
  { id: 'insights', name: 'Insights & Analysis', description: 'AI-generated insights and patterns' },
  { id: 'connections', name: 'Social Connections', description: 'Friends, shared dreams, and communities' },
  { id: 'settings', name: 'Account Settings', description: 'Profile, preferences, and security settings' }
];

const legacyPermissions: string[] = [
  'Read dream entries',
  'Read memory bank',
  'Access insights',
  'View social connections',
  'Modify account settings',
  'Create backups',
  'Export data'
];

export default function PrivacySetup() {
  // State for privacy settings per module
  const [privacyStates, setPrivacyStates] = useState<PrivacyState>(() => {
    const initialState: PrivacyState = {};
    projectModules.forEach(module => {
      initialState[module.id] = 'Private';
    });
    return initialState;
  });

  // State for successor nomination
  const [successorEmail, setSuccessorEmail] = useState<string>('');
  const [successorName, setSuccessorName] = useState<string>('');
  const [successorNotified, setSuccessorNotified] = useState<boolean>(false);

  // State for legacy agent permissions
  const [legacyPerms, setLegacyPerms] = useState<LegacyPermissions>(() => {
    const initialState: LegacyPermissions = {};
    legacyPermissions.forEach(perm => {
      initialState[perm] = false;
    });
    return initialState;
  });

  // Handle privacy state change
  const handlePrivacyChange = (moduleId: string, privacy: 'Private' | 'AI Only' | 'Matched Only' | 'Public') => {
    setPrivacyStates(prev => ({
      ...prev,
      [moduleId]: privacy
    }));
  };

  // Handle successor form submission
  const handleSuccessorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (successorEmail && successorName) {
      // In a real app, this would send data to backend
      setSuccessorNotified(true);
      console.log('Successor nominated:', { successorName, successorEmail });
    }
  };

  // Handle legacy permission toggle
  const handleLegacyPermissionToggle = (permission: string) => {
    setLegacyPerms(prev => ({
      ...prev,
      [permission]: !prev[permission]
    }));
  };

  // Handle form reset
  const handleReset = () => {
    setPrivacyStates(() => {
      const initialState: PrivacyState = {};
      projectModules.forEach(module => {
        initialState[module.id] = 'Private';
      });
      return initialState;
    });
    setSuccessorEmail('');
    setSuccessorName('');
    setSuccessorNotified(false);
    setLegacyPerms(() => {
      const initialState: LegacyPermissions = {};
      legacyPermissions.forEach(perm => {
        initialState[perm] = false;
      });
      return initialState;
    });
  };

  // Handle save settings
  const handleSaveSettings = () => {
    // In a real app, this would send all settings to backend
    console.log('Privacy settings saved:', {
      privacyStates,
      successor: { successorName, successorEmail, successorNotified },
      legacyPermissions: legacyPerms
    });
    alert('Settings saved successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Privacy & Legacy Settings
          </h1>
          <p className="text-gray-600">
            Control who can access your data and set up your digital legacy
          </p>
        </header>

        {/* Privacy Settings Section */}
        <section className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Module Privacy Settings
          </h2>
          <p className="text-gray-600 mb-4">
            Set privacy levels for each project module:
          </p>

          <div className="space-y-4">
            {projectModules.map(module => (
              <div key={module.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-medium text-gray-900">{module.name}</h3>
                    <p className="text-sm text-gray-500">{module.description}</p>
                  </div>
                  <div className="flex space-x-2">
                    {['Private', 'AI Only', 'Matched Only', 'Public'].map(level => (
                      <button
                        key={level}
                        onClick={() => handlePrivacyChange(module.id, level as any)}
                        className={`px-3 py-1 text-xs rounded-full ${
                          privacyStates[module.id] === level
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200 flex justify-end">
            <button
              onClick={handleReset}
              className="mr-3 px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
            >
              Reset to Defaults
            </button>
            <button
              onClick={handleSaveSettings}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Save Privacy Settings
            </button>
          </div>
        </section>

        {/* Successor Nomination Section */}
        <section className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Digital Legacy Successor
          </h2>
          <p className="text-gray-600 mb-4">
            Nominate a trusted person to manage your data if you become unable to
          </p>

          <form onSubmit={handleSuccessorSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Successor's Full Name
              </label>
              <input
                type="text"
                value={successorName}
                onChange={(e) => setSuccessorName(e.target.value)}
                placeholder="Enter full name"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Successor's Email Address
              </label>
              <input
                type="email"
                value={successorEmail}
                onChange={(e) => setSuccessorEmail(e.target.value)}
                placeholder="Enter email address"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {successorNotified && (
              <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4">
                <p className="flex items-start space-x-3">
                  <span className="flex-shrink-0">
                    {/* Checkmark icon */}
                    <svg className="h-5 w-5 text-green-400 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-1.5 1.5a1 1 0 001.414 1.414L9 9.414V12a1 1 0 002 0v-2.586l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                    </svg>
                  </span>
                  <span className="mt-0.5">
                    Successor nominated successfully! They will be notified via email.
                  </span>
                </p>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                disabled={!(successorName && successorEmail)}
              >
                {successorNotified ? 'Successor Nominated' : 'Nominate Successor'}
              </button>
            </div>
          </form>
        </section>

        {/* Legacy Agent Permissions Section */}
        <section className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Legacy Agent Permissions
          </h2>
          <p className="text-gray-600 mb-4">
            Select what permissions your Legacy Agent will have access to:
          </p>

          <div className="space-y-3">
            {legacyPermissions.map(permission => (
              <div key={permission} className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  <input
                    type="checkbox"
                    checked={legacyPerms[permission] ?? false}
                    onChange={() => handleLegacyPermissionToggle(permission)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">{permission}</label>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200 flex justify-end">
            <button
              onClick={handleSaveSettings}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Save Legacy Permissions
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}