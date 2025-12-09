import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuthStore } from '../store/authStore';

export const useAuthGuard = (requireAuthor = false) => {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const profile = useAuthStore((state) => state.profile);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    if (requireAuthor && profile?.role !== 'AUTHOR') {
      navigate('/');
    }
  }, [navigate, profile?.role, requireAuthor, token]);

  return { token, profile };
};
