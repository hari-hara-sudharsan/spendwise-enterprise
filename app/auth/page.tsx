'use client';

import { useState } from 'react';
import { supabase } from '@/app/lib/supabase';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (isLogin) {
        const { error } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (error) throw error;

        window.location.href = '/dashboard';
      } else {
        const { data, error } =
          await supabase.auth.signUp({
            email,
            password,
          });

        if (error) throw error;

        const user = data.user;

        if (user) {
          await supabase.from('profiles').insert({
            id: user.id,
            full_name: fullName,
            role: 'employee',
          });
        }

        setMessage(
          'Account created successfully! You can now sign in.'
        );
        setIsLogin(true);
      }
    } catch (error: any) {
      setMessage(error.message);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-sm border p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-2">
          SpendWise
        </h1>

        <p className="text-gray-600 text-center mb-8">
          {isLogin
            ? 'Sign in to your account'
            : 'Create your account'}
        </p>

        {message && (
          <div className="mb-6 p-4 rounded-2xl bg-blue-50 text-blue-700 text-sm">
            {message}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {!isLogin && (
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) =>
                setFullName(e.target.value)
              }
              className="w-full px-4 py-3 border rounded-2xl"
              required
            />
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            className="w-full px-4 py-3 border rounded-2xl"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            className="w-full px-4 py-3 border rounded-2xl"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-2xl font-semibold disabled:opacity-50"
          >
            {loading
              ? 'Please wait...'
              : isLogin
              ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>

        <button
          onClick={() =>
            setIsLogin(!isLogin)
          }
          className="w-full mt-4 text-blue-600 text-sm"
        >
          {isLogin
            ? "Don't have an account? Sign up"
            : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  );
}