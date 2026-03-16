import { useEffect, useState } from "react";
import API from "../../services/api";
import "../../styles/admin.css";

export default function UsersList() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    API.get("/admin/users").then(res => setUsers(res.data));
  }, []);

  return (
    <div>
      <h3>All Users</h3>
      {users.map((u: any, i) => (
        <div key={i} className="card">
          {u.email} — {u.role}
        </div>
      ))}
    </div>
  );
}
