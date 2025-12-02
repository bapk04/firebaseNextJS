// app/auth/AuthForm.tsx
import React, { useState } from 'react';

interface AuthFormProps {
    isRegister: boolean;
    onSubmit: (email: string, password: string) => void;
    onForgotPassword: (email: string) => void;
}

const AuthForm: React.FC<AuthFormProps> = ({ isRegister, onSubmit, onForgotPassword }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(email, password);
    };

    return (
        <form onSubmit={handleSubmit} className="w-full space-y-4">
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Địa chỉ Email"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            />
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mật khẩu"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            />
            
            <button
                type="submit"
                className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition duration-200"
            >
                {isRegister ? 'Đăng ký tài khoản' : 'Đăng nhập'}
            </button>

            {!isRegister && (
                <button
                    type="button"
                    onClick={() => onForgotPassword(email)}
                    className="w-full text-sm text-gray-500 hover:text-blue-600 hover:underline pt-1"
                >
                    Quên mật khẩu?
                </button>
            )}
        </form>
    );
};

export default AuthForm;