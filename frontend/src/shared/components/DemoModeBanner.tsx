import React from 'react';
import { isDemoMode } from '../services/api';

export const DemoModeBanner: React.FC = () =>
  isDemoMode ? (
    <div
      role="status"
      className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs font-medium text-amber-200"
    >
      Presentation demo · sample activity resets on reload · new accounts stay in this browser
    </div>
  ) : null;
