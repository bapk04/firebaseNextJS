'use client';

import React, { useState, useEffect, createContext, useContext } from 'react';
import { 
    Auth, 
    onAuthStateChanged, 
    User, 
} from "firebase/auth";
import { Firestore } from "firebase/firestore";
import { auth, db } from '../firebase/clientApp'; // Import auth và db đã khởi tạo

// Định nghĩa kiểu dữ liệu cho Context
interface AuthContextType {
  user: User | null;
  loading: boolean;
  db: Firestore;
  auth: Auth;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Hook tùy chỉnh để sử dụng Context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Provider quản lý trạng thái xác thực
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // onAuthStateChanged theo dõi trạng thái đăng nhập
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    // Hủy đăng ký listener khi component bị hủy
    return () => unsubscribe();
  }, []);

  const value: AuthContextType = { user, loading, db, auth };
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};