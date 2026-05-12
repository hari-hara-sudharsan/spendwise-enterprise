import { supabase } from './supabase';

export type UserRole =
  | 'employee'
  | 'manager'
  | 'executive';

export async function getCurrentUserProfile() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', user.id)
    .single();

  if (error) {
    throw error;
  }

  return data;
}
