import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { fitnessReducer, initialState } from './fitnessReducer';
import { supabase } from '../services/supabaseClient';

export const FitnessContext = createContext();

export const FitnessProvider = ({ children }) => {
  const [state, dispatch] = useReducer(fitnessReducer, initialState);

  // Check auth status on initial load and listen to auth changes
  useEffect(() => {
    const getInitialSession = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          dispatch({ type: 'SET_USER', payload: session.user });
          await loadUserData(session.user.id);
        }
      } catch (err) {
        console.error('Error fetching initial session:', err);
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    getInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        dispatch({ type: 'SET_USER', payload: session.user });
        await loadUserData(session.user.id);
      } else {
        dispatch({ type: 'LOGOUT' });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Helper to load all user data from Supabase
  const loadUserData = async (userId) => {
    try {
      // 1. Load Profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profile) {
        dispatch({ type: 'SET_PROFILE', payload: profile });
      }

      // 2. Load Diet Plan
      const { data: dietPlans } = await supabase
        .from('diet_plans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1);

      if (dietPlans && dietPlans.length > 0) {
        dispatch({ type: 'SET_DIET_PLAN', payload: dietPlans[0].plan_data });
      }

      // 3. Load Workout Plan
      const { data: workoutPlans } = await supabase
        .from('workout_plans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1);

      if (workoutPlans && workoutPlans.length > 0) {
        dispatch({ type: 'SET_WORKOUT_PLAN', payload: workoutPlans[0].plan_data });
      }

      // 4. Load Today's Habits
      const todayStr = new Date().toISOString().split('T')[0];
      const { data: habits } = await supabase
        .from('habits')
        .select('*')
        .eq('user_id', userId)
        .eq('date', todayStr)
        .maybeSingle();

      if (habits) {
        dispatch({ type: 'SET_HABITS', payload: habits });
      } else {
        // default empty habits for today
        dispatch({
          type: 'SET_HABITS',
          payload: { meals: false, water: false, workout: false, sleep: false, date: todayStr }
        });
      }

      // 5. Load Progress Logs
      const { data: progressLogs } = await supabase
        .from('progress')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (progressLogs) {
        dispatch({ type: 'SET_PROGRESS', payload: progressLogs });
      }
    } catch (err) {
      console.error('Error loading user data:', err);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <FitnessContext.Provider value={{ state, dispatch, loadUserData, logout }}>
      {children}
    </FitnessContext.Provider>
  );
};

export const useFitness = () => {
  return useContext(FitnessContext);
};
