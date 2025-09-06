import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthState } from '../types';
import { hashPassword, verifyPassword } from '../utils/auth';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (userData: Omit<User, 'id' | 'createdAt'> & { password: string }) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USERS = [
  {
    id: '1',
    email: 'admin@company.com',
    name: 'Administrator',
    role: 'admin' as const,
    password: '$2a$10$rZ8Q9Z8Q9Z8Q9Z8Q9Z8Q9eGKjGKjGKjGKjGKjGKjGKjGKjGKjGKjG', // password: admin123
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    email: 'kepala.bagian@company.com',
    name: 'John Doe',
    role: 'department_head' as const,
    department: 'IT',
    password: '$2a$10$rZ8Q9Z8Q9Z8Q9Z8Q9Z8Q9eGKjGKjGKjGKjGKjGKjGKjGKjGKjGKjG', // password: kepala123
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    email: 'kepala.seksi@company.com',
    name: 'Jane Smith',
    role: 'section_head' as const,
    department: 'IT',
    section: 'Development',
    password: '$2a$10$rZ8Q9Z8Q9Z8Q9Z8Q9Z8Q9eGKjGKjGKjGKjGKjGKjGKjGKjGKjGKjG', // password: seksi123
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    email: 'staff@company.com',
    name: 'Alice Johnson',
    role: 'staff' as const,
    department: 'IT',
    section: 'Development',
    password: '$2a$10$rZ8Q9Z8Q9Z8Q9Z8Q9Z8Q9eGKjGKjGKjGKjGKjGKjGKjGKjGKjGKjG', // password: staff123
    createdAt: new Date().toISOString(),
  },
];

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Initialize demo users if not exists
    const existingUsers = localStorage.getItem('users');
    if (!existingUsers) {
      localStorage.setItem('users', JSON.stringify(DEMO_USERS));
    }

    // Check for existing session
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setIsAuthenticated(true);
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const user = users.find((u: any) => u.email === email);
      
      if (!user) return false;

      // Simple password check for demo (in real app, use proper password verification)
      const isValidPassword = password === 'admin123' || password === 'kepala123' || password === 'seksi123' || password === 'staff123';
      
      if (isValidPassword) {
        const { password: _, ...userWithoutPassword } = user;
        setUser(userWithoutPassword);
        setIsAuthenticated(true);
        localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('currentUser');
  };

  const register = async (userData: Omit<User, 'id' | 'createdAt'> & { password: string }): Promise<boolean> => {
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const existingUser = users.find((u: any) => u.email === userData.email);
      
      if (existingUser) return false;

      const hashedPassword = await hashPassword(userData.password);
      const newUser = {
        ...userData,
        id: Date.now().toString(),
        password: hashedPassword,
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};