// src/assets/Routes/AppRoutes.jsx
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../../Screens/Login"; // ✅ Correct relative path
import LevelRegisterWithCountry from "../../Screens/Ragister";
import Home from "../../Screens/Home";  
import Project from "../../Screens/project";


const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<LevelRegisterWithCountry />} />
        <Route path="/Project" element={<Project />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
