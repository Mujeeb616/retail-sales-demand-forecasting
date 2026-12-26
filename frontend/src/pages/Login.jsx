
function Login() {
  return (
    <div>
      <h1>Welcome Back!</h1>

      <p style={{ color: "#64748b", marginTop: "8px" }}>
        Login to manage your retail business.
      </p>

      <div className="dashboard-section" style={{
        marginTop: "25px",
        maxWidth: "500px"
      }}>
        <form>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
          />

          <br /><br />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
          />

          <br /><br />

          <button type="submit" style={{
            padding: "12px 20px",
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            width: "100%"
          }}>
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
