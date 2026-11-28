import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./styles/login.css";

export default function LoginPage() {
  const [Email, setEmail] = useState("");
  const [Password, setPassword] = useState("");
  const navigate = useNavigate();
  const navigateRegister = () => {
    navigate('/register');
  }
  const handleLogin = () => {
    navigate('/dashboard');
  };



  return (
    <div className="login-page">
      <form validate>
        <label className="lblEmail" htmlFor="email">Email</label>
        <input id="email" type="email" placeholder="Email" required value={Email} onChange={(e) => setEmail(e.target.value)} />
        <label className="lblPassword" htmlFor="password">
          Password
        </label>
        <input id="password" type="password" placeholder="Password" required value={Password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" onClick={handleLogin}>
          Login
        </button>
        <p><span onClick={navigateRegister} role="button" tabIndex={0} style={{ cursor: "pointer", color: "green", hover: { textDecoration: "underline" } }}>
          Don't have an account?
        </span></p>
      </form>
    </div>
  );
}
