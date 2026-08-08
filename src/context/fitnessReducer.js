export const initialState = {
  user: null,
  profile: null,
  dietPlan: null,
  workoutPlan: null,
  habits: null,
  progress: [],
  loading: false,
  error: null,
};

export const fitnessReducer = (state, action) => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };

    case 'SET_PROFILE':
      return { ...state, profile: action.payload };

    case 'SET_DIET_PLAN':
      return { ...state, dietPlan: action.payload };

    case 'SET_WORKOUT_PLAN':
      return { ...state, workoutPlan: action.payload };

    case 'SET_HABITS':
      return { ...state, habits: action.payload };

    case 'SET_PROGRESS':
      return { ...state, progress: action.payload };

    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'LOGOUT':
      return {
        ...initialState,
        user: null,
        profile: null,
      };

    default:
      return state;
  }
};
