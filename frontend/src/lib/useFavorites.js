import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from './api';
import { notify } from './notify';
import { useFetch } from './useFetch';

/** The signed-in user's favorites plus a toggle that works from any page. */
export function useFavorites() {
  const { user, openLogin } = useAuth();
  const { data, loading, setData } = useFetch(user ? '/favorites' : null);
  const favorites = useMemo(() => data?.favorites ?? [], [data]);
  const ids = useMemo(() => new Set(favorites.map((f) => String(f.paperId))), [favorites]);

  const toggle = async (item) => {
    if (!user) {
      notify.info('Sign in to save papers to your favorites.');
      openLogin(window.location.pathname);
      return;
    }
    const id = String(item._id ?? item.paperId);
    try {
      if (ids.has(id)) {
        await api.delete(`/favorites/${id}`);
        setData((d) => ({ ...d, favorites: d.favorites.filter((f) => String(f.paperId) !== id) }));
        notify.success('Removed from favorites');
      } else {
        await api.post('/favorites', { paperId: id });
        const entry = { paperId: id, paperName: item.name, file: item.file || item.markingSchemeFile };
        setData((d) => ({ ...d, favorites: [entry, ...(d?.favorites ?? [])] }));
        notify.success('Saved to favorites');
      }
    } catch (err) {
      notify.error(err, 'Could not update favorites');
    }
  };

  return { favorites, ids, loading, toggle };
}
