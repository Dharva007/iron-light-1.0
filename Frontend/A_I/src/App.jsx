// src/App.jsx
import React from "react";
import AppRoutes from "./assets/Routes/AppRoutes"; // ✅ correct import
import { UserProvider } from "./context/user.context"; // ✅ correct import

function App() {
  return (
    <UserProvider>
      <AppRoutes />
    </UserProvider>
  );
}

export default App;
