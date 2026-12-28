import { auth } from '../lib/firebase';

export async function getFirebaseAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) return {};
  const token = await user.getIdToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
