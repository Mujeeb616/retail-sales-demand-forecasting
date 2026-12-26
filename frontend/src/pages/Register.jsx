
function Register() {
  return (
    <div>
      <h1>Create Your Account</h1>

      <p style={{ color: "#64748b", marginTop: "8px" }}>
        Register your shop to start managing sales and inventory.
      </p>

      <div className="dashboard-section" style={{
        marginTop: "25px",
        maxWidth: "500px"
      }}>
        <form>
          <label>Owner Name</label>
          <input type="text" placeholder="Enter your name" />

          <br /><br />

          <label>Shop Name</label>
          <input type="text" placeholder="Enter shop name" />

          <br /><br />

          <label>Email Address</label>
          <input type="email" placeholder="Enter your email" />

          <br /><br />

          <label>Password</label>
          <input type="password" placeholder="Create password" />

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
            Create Account
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;
