import React from "react";
import { Navigate, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Sidebar from "./components/common/Sidebar";
import RightPanel from "./components/common/RightPanel";

import SignUpPage from "./pages/auth/signup/SignUpPage";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/auth/login/LoginPage";
import NotificationPage from "./pages/notification/NotificationPage";
import ProfilePage from "./pages/profile/ProfilePage";
import LoadingSpinner from "./components/common/LoadingSpinner";

import { useQuery } from "@tanstack/react-query";
import toast from 'react-hot-toast';

const App = () => {
  const { data: authUser, isLoading, error, isError } = useQuery({
    queryKey: ['authUser'],
    queryFn: async () => {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET"
        });
        const data = await res.json();

        if (data.error) return null;

        if (!res.ok) throw new Error(data.error || "Failed to login");

        console.log(data);
        
        return data;
      } catch (error) {
        throw error;
      }
    },
    retry: 1
  });

  if (isLoading) {
    return (
      <div className="h-screen flex justify-center items-center">
        <LoadingSpinner size="lg"/>
      </div>
    )
  }


  return (
    <div className='flex max-w-6xl mx-auto'>
      {authUser && <Sidebar />}
      <Routes>
        <Route path='/' element={ authUser ? <HomePage /> : <Navigate to="/login" />} />
        <Route path='/login' element={ !authUser ? <LoginPage /> : <Navigate to="/" />} />
        <Route path='/signup' element={ !authUser ? <SignUpPage /> : <Navigate to="/" />} />
        <Route path='/notifications' element={ authUser ? <NotificationPage /> : <Navigate to="/login" />} />
        <Route path='/profile/:username' element={ authUser ? <ProfilePage /> : <Navigate to="/" />} />
      </Routes>
      {authUser && <RightPanel />}
      <Toaster />

    </div>
  );
};

export default App;
