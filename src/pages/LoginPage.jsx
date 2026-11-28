import React from 'react';
import navigate from 'react-router-dom';


export default function LoginPage() {
  const navigate = useNavigate();

  const handleSubmit = () => {
    navigate('/dashboard');
  };

  

  return (
    <form onSubmit={handleSubmit}>
      <input type="email" placeholder="Email" />
      <input type="password" placeholder="Password" />
      <button type="submit">Login</button>
    </form>
  );
}
