'use client';

import React, { useState, useEffect } from 'react';
import { 
  GithubAuthProvider, 
  GoogleAuthProvider, 
  signInWithPopup, 
  AuthError, 
  // IMPORT CÁC HÀM CẦN THIẾT CHO EMAIL/PASSWORD VÀ ẨN DANH
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail,
  signInAnonymously, // <-- IMPORT MỚI: Đăng nhập Ẩn danh
} from "firebase/auth";
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/AuthContext';
import AuthForm from './AuthForm';

const AuthPage: React.FC = () => {
  const { auth, user, loading } = useAuth();
  const [signInError, setSignInError] = useState<string | null>(null);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null); // State cho thông báo thành công
  const router = useRouter();

  // Kiểm tra trạng thái người dùng để chuyển hướng
  useEffect(() => {
    if (!loading && user) {
      router.push('/'); 
    }
  }, [user, loading, router]);

  // Hàm xử lý Đăng nhập/Đăng ký bằng Email/Password
  const handleEmailSignInOrRegister = async (email: string, password: string) => {
    setSignInError(null);
    setSuccessMessage(null); // Xóa thông báo thành công cũ
    
    try {
      if (isRegisterMode) {
        // THỰC HIỆN ĐĂNG KÝ THỰC TẾ
        await createUserWithEmailAndPassword(auth, email, password);
        setSuccessMessage("Đăng ký thành công! Đang chuyển hướng...");
        // useEffect sẽ xử lý chuyển hướng sau khi Firebase Auth cập nhật trạng thái user
      } else {
        // THỰC HIỆN ĐĂNG NHẬP THỰC TẾ
        await signInWithEmailAndPassword(auth, email, password);
        setSuccessMessage("Đăng nhập thành công! Đang chuyển hướng...");
        // useEffect sẽ xử lý chuyển hướng sau khi Firebase Auth cập nhật trạng thái user
      }
      
    } catch (error) {
      const authError = error as AuthError; 
      console.error(`Lỗi Email/Password:`, error);
      
      let errorMessage = `${isRegisterMode ? 'Đăng ký' : 'Đăng nhập'} thất bại.`;
      
      // XỬ LÝ CÁC LỖI ĐĂNG NHẬP CHUNG
      if (
          authError.code === 'auth/invalid-credential' ||
          authError.code === 'auth/invalid-login-credentials' ||
          authError.code === 'auth/wrong-password' ||
          authError.code === 'auth/user-not-found'
      ) {
          // Gộp các lỗi đăng nhập phổ biến thành một thông báo duy nhất (thực hành bảo mật tốt)
          errorMessage = 'Email hoặc Mật khẩu không đúng. Vui lòng kiểm tra lại thông tin đăng nhập.';
      } else if (authError.code === 'auth/email-already-in-use') {
        errorMessage = 'Địa chỉ email này đã được sử dụng. Vui lòng đăng nhập hoặc sử dụng email khác.';
      } else if (authError.code === 'auth/invalid-email') {
        errorMessage = 'Địa chỉ email không hợp lệ.';
      } else {
        errorMessage = `${errorMessage} Mã lỗi: ${authError.code}`;
      }
      
      setSignInError(errorMessage);
    }
  };

  // Hàm xử lý Quên Mật khẩu
  const handleForgotPassword = async (email: string) => {
    setSignInError(null);
    setSuccessMessage(null);
    
    if (!email) {
      setSignInError("Vui lòng nhập Email để đặt lại mật khẩu.");
      return;
    }
    
    try {
      // THỰC HIỆN GỬI EMAIL ĐẶT LẠI MẬT KHẨU THỰC TẾ
      await sendPasswordResetEmail(auth, email);
      setSuccessMessage(`Đã gửi email đặt lại mật khẩu đến ${email}. Vui lòng kiểm tra hộp thư của bạn.`);
    } catch (error) {
      const authError = error as AuthError; 
      console.error("Lỗi đặt lại mật khẩu:", error);
      
      let errorMessage = 'Gửi yêu cầu đặt lại mật khẩu thất bại.';
      if (authError.code === 'auth/user-not-found') {
        errorMessage = 'Không tìm thấy tài khoản với email này.';
      } else {
        errorMessage = `${errorMessage} Mã lỗi: ${authError.code}`;
      }
      setSignInError(errorMessage);
    }
  };

  // --- LOGIC XỬ LÝ PROVIDER (GitHub/Google/Anonymous) ---

  const handleSignIn = async (provider: GithubAuthProvider | GoogleAuthProvider, providerName: string) => {
    setSignInError(null);
    setSuccessMessage(null);
    try {
      await signInWithPopup(auth, provider);
      // Sau khi đăng nhập thành công, useEffect sẽ tự động chuyển hướng
    } catch (error) {
      const authError = error as AuthError; 
      console.error(`Lỗi đăng nhập ${providerName}:`, error);
      
      if (authError.code) {
          setSignInError(`Đăng nhập ${providerName} thất bại. Mã lỗi: ${authError.code}`);
      } else {
          setSignInError(`Đăng nhập ${providerName} thất bại. Vui lòng kiểm tra console.`);
      }
    }
  };
  
  // HÀM MỚI: Xử lý Đăng nhập Ẩn danh
  const handleAnonymousSignIn = async () => {
    setSignInError(null);
    setSuccessMessage(null);
    try {
      await signInAnonymously(auth);
      setSuccessMessage("Đăng nhập ẩn danh thành công! Đang chuyển hướng...");
    } catch (error) {
      const authError = error as AuthError; 
      console.error(`Lỗi đăng nhập ẩn danh:`, error);
      setSignInError(`Đăng nhập ẩn danh thất bại. Mã lỗi: ${authError.code}`);
    }
  };

  const handleGithubSignIn = () => {
    const provider = new GithubAuthProvider();
    handleSignIn(provider, 'GitHub');
  };

  const handleGoogleSignIn = () => {
    const provider = new GoogleAuthProvider();
    handleSignIn(provider, 'Google');
  };

  // --- HIỂN THỊ ---

  if (loading || user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <p className="text-lg text-gray-600 animate-pulse">Đang kiểm tra trạng thái...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <div className="flex flex-col items-center justify-center p-8 bg-white shadow-2xl rounded-xl max-w-sm w-full mx-auto border border-gray-100">
        
        <h1 className="text-3xl font-extrabold mb-2 text-gray-800">
          {isRegisterMode ? 'Tạo Tài Khoản Mới' : 'Đăng Nhập Tài Khoản'}
        </h1>
        <p className="text-gray-600 mb-6">
          {isRegisterMode ? 'Điền thông tin để đăng ký' : 'Sử dụng Email hoặc tài khoản xã hội'}
        </p>
        
        {/* Thông báo Lỗi */}
        {signInError && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded w-full text-sm text-center">
            {signInError}
          </div>
        )}
        
        {/* Thông báo Thành công */}
        {successMessage && (
          <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded w-full text-sm text-center">
            {successMessage}
          </div>
        )}

        <AuthForm
            isRegister={isRegisterMode}
            onSubmit={handleEmailSignInOrRegister}
            onForgotPassword={handleForgotPassword}
        />

        {/* Dấu phân cách */}
        <div className="flex items-center w-full my-4">
          <div className="flex-grow border-t border-gray-300"></div>
          <span className="flex-shrink mx-4 text-gray-500 text-sm">HOẶC</span>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>
        
        {/* Nút Đăng nhập bằng Provider */}
        <button
          onClick={handleGithubSignIn}
          className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-gray-800 text-white font-semibold rounded-lg shadow-md hover:bg-gray-900 transition duration-200 mb-2"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 0.297c-6.626 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385 0.6.113 0.82-.258 0.82-.577 0-.285-0.01-1.04-0.017-2.04-3.338 0.724-4.042-1.61-4.042-1.61-0.54-1.365-1.32-1.72-1.32-1.72-1.087-0.744 0.084-0.73 0.084-0.73 1.205 0.085 1.838 1.238 1.838 1.238 1.07 1.834 2.809 1.305 3.495 0.998 0.108-0.778 0.418-1.305 0.762-1.605-2.665-0.3-5.466-1.332-5.466-5.93 0-1.312 0.469-2.38 1.236-3.221-0.124-0.3-0.536-1.528 0.117-3.176 0 0 1.008-0.322 3.301 1.23 0.957-0.266 1.983-0.399 3.004-0.404 1.021 0.005 2.047 0.138 3.006 0.404 2.29-1.552 3.298-1.23 3.298-1.23 0.653 1.648 0.24 2.875 0.118 3.176 0.77 0.84 1.235 1.909 1.235 3.221 0 4.609-2.807 5.624-5.479 5.923 0.43 0.372 0.823 1.102 0.823 2.222 0 1.606-0.015 2.894-0.015 3.28 0 0.318 0.219 0.693 0.829 0.577 4.766-1.586 8.204-6.082 8.204-11.385 0-6.627-5.373-12-12-12z" />
          </svg>
          <span>Đăng nhập bằng GitHub</span>
        </button>

        <button
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition duration-200 mb-2"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path fill="#4285F4" d="M22.0001 12.0001C22.0001 11.2001 21.9301 10.4201 21.8001 9.66016H12.0001V14.3402H17.4701C17.2301 15.6102 16.4201 16.7202 15.2001 17.5102V20.5702H19.1801C21.4301 18.5202 22.0001 15.3902 22.0001 12.0001Z"/>
            <path fill="#34A853" d="M12.0001 22.0002C14.8801 22.0002 17.3801 21.0502 19.1801 19.4502L15.2001 16.3902C14.1501 17.1102 13.0601 17.5102 12.0001 17.5102C9.4401 17.5102 7.2301 15.7502 6.4701 13.4302H2.3301V16.4902C4.1601 20.0702 7.8201 22.0002 12.0001 22.0002Z"/>
            <path fill="#FBBC05" d="M6.4701 13.4301C6.2801 12.8701 6.1801 12.4401 6.1801 12.0001C6.1801 11.5601 6.2801 11.1301 6.4701 10.5701V7.5101H2.3301C1.6501 9.0701 1.3001 10.4601 1.3001 12.0001C1.3001 13.5401 1.6501 14.9301 2.3301 16.4901L6.4701 10.5701Z"/>
            <path fill="#EA4335" d="M12.0001 6.49024C13.5701 6.49024 14.8901 7.10024 15.9301 8.07024L19.2401 4.88024C17.3801 3.09024 14.8801 2.00024 12.0001 2.00024C7.8201 2.00024 4.1601 3.93024 2.3301 7.51024L6.4701 10.5702C7.2301 8.25024 9.4401 6.49024 12.0001 6.49024Z"/>
          </svg>
          <span>Đăng nhập bằng Google</span>
        </button>

        {/* NÚT ĐĂNG NHẬP ẨN DANH MỚI */}
        <button
          onClick={handleAnonymousSignIn}
          className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 transition duration-200 mt-2"
        >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 9V5a2 2 0 00-2-2m0 2h2m-2 2a2 2 0 002-2m7 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          <span>Đăng nhập Ẩn danh</span>
        </button>
        
        {/* Nút chuyển đổi chế độ */}
        <button
            type="button"
            onClick={() => {
                setIsRegisterMode(prev => !prev);
                setSignInError(null); // Xóa lỗi khi chuyển chế độ
                setSuccessMessage(null); // Xóa thông báo thành công khi chuyển chế độ
            }}
            className="w-full text-sm text-center text-blue-600 hover:underline mt-4 mb-2 font-medium"
        >
            {isRegisterMode ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký ngay'}
        </button>
      </div>
    </div>
  );
};

export default AuthPage;