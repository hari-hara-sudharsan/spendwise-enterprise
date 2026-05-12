import { supabase } from './supabase';

export async function getCurrentUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    console.error('Error fetching user:', error.message);
    return null;
  }

  return user;
}

export async function signOut() {
  await supabase.auth.signOut();
  window.location.href = '/auth';
}