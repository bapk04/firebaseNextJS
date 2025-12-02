/* eslint-disable @next/next/no-img-element */
// app/page.tsx
'use client';

import React, { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../lib/AuthContext';
import { signOut, User } from 'firebase/auth'; 
// Không cần import DocumentData nữa vì không sử dụng local state
import { doc, setDoc, getDoc } from "firebase/firestore";

const HomePage: React.FC = () => {
 const { user, loading, auth, db } = useAuth();
 const router = useRouter();

 // 1. Hàm kiểm tra và tạo tài liệu người dùng trong Firestore
 const checkAndSetUserDoc = useCallback(async (currentUser: User) => {
  // Đảm bảo người dùng và db tồn tại
  if (!currentUser || !db) return; 

  // Lấy tham chiếu đến document với ID là UID của người dùng
  // Đường dẫn: /users/{uid}
  const userRef = doc(db, "users", currentUser.uid);

  try {
   const docSnap = await getDoc(userRef);

   // Nếu tài liệu chưa tồn tại, hãy tạo mới
   if (!docSnap.exists()) {
    console.log("Hồ sơ Firestore chưa tồn tại. Đang tạo mới...");
    await setDoc(userRef, {
     uid: currentUser.uid,
     email: currentUser.email,
     // Sử dụng email làm tên hiển thị nếu displayName null
     displayName: currentUser.displayName || currentUser.email || 'Người dùng mới',
     photoURL: currentUser.photoURL || null,
     role: 'user', // Gán vai trò mặc định
     createdAt: new Date().toISOString(),
    });
    console.log("Hồ sơ Firestore đã được tạo thành công.");
   } else {
    console.log("Hồ sơ Firestore đã tồn tại.");
   }
  } catch (error) {
   console.error("Lỗi khi kiểm tra/tạo hồ sơ Firestore:", error);
  }
 }, [db]);

 // 2. Bảo vệ route và gọi hàm kiểm tra hồ sơ
 useEffect(() => {
  if (!loading) {
   if (!user) {
    // Chuyển hướng người dùng chưa đăng nhập
    router.replace('/auth'); 
   } else {
    // Người dùng đã đăng nhập, tiến hành kiểm tra hồ sơ Firestore
    // Việc này chạy ngầm và không cần phải chờ kết quả để render
    checkAndSetUserDoc(user);
   }
  }
 }, [user, loading, router, checkAndSetUserDoc]);

 // 3. Xử lý Đăng xuất
 const handleSignOut = async () => {
  try {
   await signOut(auth);
  } catch (error) {
   console.error("Lỗi đăng xuất:", error);
   // Thay thế alert bằng log hoặc UI notification tùy chỉnh
   console.error("Đăng xuất thất bại. Vui lòng thử lại.");
  }
 };

 // 4. Hiển thị trạng thái tải hoặc chuyển hướng
 if (loading || !user) {
  return (
   <div className="flex items-center justify-center h-screen bg-gray-50">
    <p className="text-lg text-gray-600 animate-pulse">Đang kiểm tra trạng thái và hồ sơ...</p>
   </div>
  );
 }

 // 5. Nội dung Trang chủ (Chỉ sử dụng dữ liệu từ đối tượng user)
 return (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
   <div className="p-10 bg-white shadow-2xl rounded-xl max-w-lg w-full text-center border border-green-100">
    
    {/* Hiển thị tên dựa trên displayName hoặc email từ Firebase Auth */}
    <h1 className="text-4xl font-extrabold mb-4 text-green-700">
            🎉 Chào mừng, {user.displayName || user.email || 'Người dùng'}!
        </h1>
    
    <p className="text-gray-600 mb-6">Bạn đã đăng nhập thành công. Hồ sơ Firestore đang được quản lý .</p>

    <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200 text-left">
     <p className="text-sm font-semibold text-blue-800 mb-2">Thông tin người dùng Auth:</p>
     <ul className="text-sm text-gray-700 space-y-1">
      <li><span className="font-medium">UID:</span> {user.uid}</li>
      {user.email && <li><span className="font-medium">Email:</span> {user.email}</li>}
      <li><span className="font-medium">Trạng thái Firestore:</span> <span className="text-green-600 font-bold">Đã khởi tạo </span></li>
      {user.photoURL && 
       <li className="flex items-center justify-center sm:justify-start">
        <span className="font-medium mr-2">Ảnh đại diện:</span> 
        <img src={user.photoURL} alt="Avatar" className="w-8 h-8 rounded-full border border-gray-300" />
       </li>
      }
     </ul>
    </div>
    
    <button
     onClick={handleSignOut}
     className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition duration-200"
    >
     Đăng Xuất
    </button>
   </div>
  </div>
 );
};

export default HomePage;