
import "../../styles/common.css";

export default function Navbar({ role }: { role: string }) {
  return (
    <div className="navbar">
      <h3>VPN ACCESS SYSTEM</h3>

      <div className="nav-links">
        {role === "admin" && (
          <>
            <span>Requests</span>
            <span>Users</span>
          </>
        )}

        {role === "user" && <span>My Requests</span>}

        <button
          className="logout-btn"
          onClick={() => {
            localStorage.clear();
            window.location.reload();
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

