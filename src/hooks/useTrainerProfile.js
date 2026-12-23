import { useEffect, useState } from 'react';
import useAuth from './useAuth';
import { findTrainerByUserEmail, getTrainer } from '../services/trainerService';
import { ApiError } from '../services/api';

export default function useTrainerProfile() {
  const { user } = useAuth();
  const [trainer, setTrainer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const email = user?.email ?? '';
  const trainerId = user?.trainerId ?? null;

  useEffect(() => {
    if (!trainerId && !email) return undefined;
    let active = true;

    const request = trainerId ? getTrainer(trainerId) : findTrainerByUserEmail(email);

    request.then(
      (found) => {
        if (!active) return;
        if (found) {
          setTrainer(found);
          setError('');
        } else {
          setError('No trainer profile is linked to your account yet.');
        }
        setLoading(false);
      },
      (requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Your trainer profile could not be loaded.',
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [email, trainerId, reloadKey]);

  function retry() {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  }

  return { trainer, loading, error, retry };
}
