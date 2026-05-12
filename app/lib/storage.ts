import { supabase } from './supabase';

export async function uploadReceipt(file: File) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('User not authenticated');
  }

  const fileExt = file.name.split('.').pop();
  const fileName =
    `${user.id}/${Date.now()}.${fileExt}`;

  const { error } = await supabase.storage
    .from('receipts')
    .upload(fileName, file);

  if (error) {
    throw error;
  }

  const {
    data: { publicUrl },
  } = supabase.storage
    .from('receipts')
    .getPublicUrl(fileName);

  return publicUrl;
}