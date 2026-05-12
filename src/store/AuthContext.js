import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

const initialState = {
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      };

    case 'RESTORE_TOKEN':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: !!action.payload.token,
        isLoading: false,
      };

    case 'LOGOUT':
      return {
        ...initialState,
        isLoading: false,
      };

    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    restoreToken();
  }, []);

  // Restore login on app start
  const restoreToken = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const userData = await AsyncStorage.getItem('userData');

      if (token && userData) {
        dispatch({
          type: 'RESTORE_TOKEN',
          payload: {
            token,
            user: JSON.parse(userData),
          },
        });
      } else {
        dispatch({
          type: 'SET_LOADING',
          payload: false,
        });
      }
    } catch (error) {
      dispatch({
        type: 'SET_LOADING',
        payload: false,
      });
    }
  };

  // REGISTER
  const register = async (name, email, password) => {
    if (!name || !email || !password) {
      throw new Error('All fields are required');
    }

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Check if user already exists
    const existingUser = await AsyncStorage.getItem('registeredUser');

    if (existingUser) {
      const parsedUser = JSON.parse(existingUser);

      if (parsedUser.email === email) {
        throw new Error('User already exists with this email');
      }
    }

    // Save registered user
    const newUser = {
      id: Date.now(),
      name,
      email,
      password,
    };

    await AsyncStorage.setItem(
      'registeredUser',
      JSON.stringify(newUser)
    );

    return true;
  };

  // LOGIN
  const login = async (email, password) => {
    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Get registered user
    const savedUser = await AsyncStorage.getItem('registeredUser');

    if (!savedUser) {
      throw new Error('No account found. Please sign up first.');
    }

    const parsedUser = JSON.parse(savedUser);

    // Check credentials
    if (parsedUser.email !== email.trim()) {
      throw new Error('Email not found');
    }

    if (parsedUser.password !== password) {
      throw new Error('Incorrect password');
    }

    // Create fake JWT token
    const mockToken = 'mock_jwt_token_' + Date.now();

    // Remove password before saving user session
    const userData = {
      id: parsedUser.id,
      name: parsedUser.name,
      email: parsedUser.email,
    };

    // Save auth session
    await AsyncStorage.setItem('authToken', mockToken);

    await AsyncStorage.setItem(
      'userData',
      JSON.stringify(userData)
    );

    dispatch({
      type: 'LOGIN_SUCCESS',
      payload: {
        token: mockToken,
        user: userData,
      },
    });
  };

  // LOGOUT
  const logout = async () => {
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('userData');

    dispatch({
      type: 'LOGOUT',
    });
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}