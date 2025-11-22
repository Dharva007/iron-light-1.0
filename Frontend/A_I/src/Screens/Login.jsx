import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../Config/asiox";
import { UserContext } from "../context/user.context";


const LevelLoginWithEmail = () => {
  const [email, setEmail] = useState(""); 
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError("All fields are required!");
      return;
    }

    if (!email.includes("@")) {
      setError("Enter a valid email!");
      return;
    }

    setError("");

    axios.post("/users/login", { email, password }) // ✅ lowercase
      .then((res) => {
        console.log(res.data);
        localStorage.setItem("token", res.data.token);
        setUser(res.data.user);
        navigate("/");
      })
      .catch((err) => {
        console.log(err.response?.data || err.message);
        setError(err.response?.data?.message || "Login failed!");
      });
  };

  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-yellow-900 via-black to-yellow-800 px-4 overflow-hidden">
      {/* Golden Aura */}
      <div className="absolute inset-0">
        <div className="absolute w-[400px] h-[400px] bg-yellow-400/20 rounded-full top-[-50px] left-1/2 -translate-x-1/2 animate-pulse-slow filter blur-3xl mix-blend-screen"></div>
        <div className="absolute w-[600px] h-[600px] bg-orange-300/20 rounded-full bottom-[-100px] left-1/2 -translate-x-1/2 animate-pulse-slower filter blur-4xl mix-blend-screen"></div>
      </div>

      <div className="relative w-full max-w-md p-8 rounded-3xl bg-black/60 backdrop-blur-3xl border border-yellow-500 shadow-2xl flex flex-col items-center animate-aura">
        <div className="mb-6 flex items-center justify-center bg-gradient-to-r from-yellow-400 to-orange-500 px-6 py-2 rounded-full shadow-lg animate-pulse cursor-pointer">
          <span className="text-white font-extrabold tracking-widest text-lg select-none">LEVEL SSS</span>
        </div>

        <h2 className="text-3xl font-bold text-white mb-6 neon-text text-center select-none">
          Login with Email
        </h2>

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-black/60 border border-yellow-500 placeholder-yellow-300 text-white focus:ring-2 focus:ring-yellow-400 focus:outline-none text-center"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-black/60 border border-yellow-500 placeholder-yellow-300 text-white focus:ring-2 focus:ring-yellow-400 focus:outline-none text-center"
          />

          {error && <p className="text-red-500 font-medium text-center">{error}</p>}

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-yellow-500 hover:bg-yellow-400 text-black font-bold shadow-lg transition duration-300 cursor-pointer"
          >
            Login
          </button>
        </form>

        <p className="mt-6 text-white/60 text-sm text-center">
          Don’t have an account?{" "}
          <a href="/register" className="text-orange-400 hover:underline font-semibold">
            Register
          </a>
        </p>
      </div>

      <style>{`
        .neon-text {
          text-shadow: 0 0 5px #facc15, 0 0 10px #facc15, 0 0 20px #f59e0b, 0 0 40px #f59e0b;
        }

        .animate-aura {
          animation: auraPulse 2s infinite alternate;
        }

        @keyframes auraPulse {
          0% { box-shadow: 0 0 20px 5px #facc15, 0 0 40px 10px #f59e0b, 0 0 60px 15px #fbbf24; }
          50% { box-shadow: 0 0 30px 10px #facc15, 0 0 50px 15px #f59e0b, 0 0 70px 20px #fbbf24; }
          100% { box-shadow: 0 0 20px 5px #facc15, 0 0 40px 10px #f59e0b, 0 0 60px 15px #fbbf24; }
        }

        .animate-pulse-slow { animation: pulse 4s infinite alternate; }
        .animate-pulse-slower { animation: pulse 6s infinite alternate; }

        @keyframes pulse {
          0% { opacity: 0.3; transform: scale(0.95); }
          50% { opacity: 0.6; transform: scale(1.05); }
          100% { opacity: 0.3; transform: scale(0.95); }
        }

        @media (max-width: 640px) {
          input { font-size: 0.85rem; padding: 0.4rem; }
        }
      `}</style>
    </div>
  );
};

export default LevelLoginWithEmail;
