import express from 'express';
import supabase from '../config/supabaseClient.js';

const router = express.Router();

// Signup
router.post('/signup', async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Signup successful. Check your email to confirm.', user: data.user });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Server error. Please check your Supabase configuration.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Login successful', user: data.user, session: data.session });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error. Please check your Supabase configuration.' });
  }
});

export default router;
