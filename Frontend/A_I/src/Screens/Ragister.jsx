import React, { useState, useContext } from "react";
import { UserContext } from "../context/user.context";
import { useNavigate } from "react-router-dom";
import axios from "../Config/asiox";

const LevelRegisterWithEmail = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { setUser } = useContext(UserContext);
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

    axios.post("/users/register", { email, password }) // ✅ lowercase
      .then((res) => {
        console.log(res.data);
        localStorage.setItem("token", res.data.token);
        setUser(res.data.user);
        navigate("/");
      })
      .catch((err) => {
        console.log(err.response?.data || err.message);
        setError(err.response?.data?.message || "Registration failed!");
      });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-red-900 via-black to-red-800 px-4 overflow-hidden">
      {/* Aura */}
      <div className="absolute inset-0">
        <div className="absolute w-[400px] h-[400px] bg-red-500/20 rounded-full top-[-50px] left-1/2 -translate-x-1/2 animate-pulse-slow filter blur-3xl mix-blend-screen"></div>
        <div className="absolute w-[600px] h-[600px] bg-orange-500/20 rounded-full bottom-[-100px] left-1/2 -translate-x-1/2 animate-pulse-slower filter blur-4xl mix-blend-screen"></div>
      </div>

      <div className="relative w-full max-w-md p-8 rounded-3xl bg-black/60 backdrop-blur-3xl border border-red-600 shadow-2xl flex flex-col items-center animate-aura">
        <div className="mb-6 flex items-center justify-center bg-gradient-to-r from-red-500 to-orange-500 px-6 py-2 rounded-full shadow-lg animate-pulse cursor-pointer">
          <span className="text-white font-extrabold tracking-widest text-lg select-none">LEVEL C</span>
        </div>

        <h2 className="text-3xl font-bold text-white mb-6 neon-text text-center select-none">
          Create Your Account
        </h2>

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-black/60 border border-red-500 placeholder-red-300 text-white focus:ring-2 focus:ring-red-400 focus:outline-none text-center"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-black/60 border border-red-500 placeholder-red-300 text-white focus:ring-2 focus:ring-red-400 focus:outline-none text-center"
          />

          {error && <p className="text-red-500 font-medium text-center">{error}</p>}

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold shadow-lg transition duration-300 cursor-pointer"
          >
            Register
          </button>
        </form>

        <p className="mt-6 text-white/60 text-sm text-center">
          Already have an account?{" "}
          <a href="/login" className="text-red-400 hover:underline font-semibold">
            Login here
          </a>
        </p>
      </div>

      <style>{`
        .neon-text {
          text-shadow: 0 0 5px #f87171, 0 0 10px #f87171, 0 0 20px #f87171, 0 0 40px #f87171;
        }

        .animate-aura { animation: auraPulse 2s infinite alternate; }

        @keyframes auraPulse {
          0% { box-shadow: 0 0 20px 5px #f87171, 0 0 40px 10px #f87171, 0 0 60px 15px #f87171; }
          50% { box-shadow: 0 0 30px 10px #f87171, 0 0 50px 15px #f87171, 0 0 70px 20px #f87171; }
          100% { box-shadow: 0 0 20px 5px #f87171, 0 0 40px 10px #f87171, 0 0 60px 15px #f87171; }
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

export default LevelRegisterWithEmail;
