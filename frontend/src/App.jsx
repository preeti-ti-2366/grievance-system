import { useState, useEffect } from "react";

function App() {
  const [isLogin, setIsLogin] = useState(false);
  const [token, setToken] = useState(localStorage.getItem("token"));

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Academic");

  const [grievances, setGrievances] = useState([]);
  const [search, setSearch] = useState("");

  // REGISTER
  const handleRegister = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:5000/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();
    alert(data.message);
  };

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:5000/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message);
      return;
    }

    localStorage.setItem("token", data.token);
    setToken(data.token);
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  // SUBMIT GRIEVANCE
  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:5000/api/grievances", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title, description, category })
    });

    const data = await res.json();
    alert(data.message);

    setTitle("");
    setDescription("");
    setCategory("Academic");

    fetchGrievances();
  };

  // FETCH ALL
  const fetchGrievances = async () => {
    const res = await fetch("http://localhost:5000/api/grievances/all", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();
    setGrievances(data);
  };

  // SEARCH
  const handleSearch = async () => {
    const res = await fetch(
      `http://localhost:5000/api/grievances/search?title=${search}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await res.json();
    setGrievances(data);
  };

  // DELETE
  const handleDelete = async (id) => {
    await fetch(`http://localhost:5000/api/grievances/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    fetchGrievances();
  };

  // UPDATE
  const handleUpdate = async (id) => {
    const newStatus = prompt("Enter status (Pending/Resolved)");

    if (!newStatus) return;

    await fetch(`http://localhost:5000/api/grievances/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status: newStatus })
    });

    fetchGrievances();
  };

  useEffect(() => {
    if (token) fetchGrievances();
  }, [token]);

  // ================= AUTH UI =================
  if (!token) {
    return (
      <div style={styles.container}>
        <form
          style={styles.form}
          onSubmit={isLogin ? handleLogin : handleRegister}
        >
          <h2>{isLogin ? "Login" : "Register"}</h2>

          {!isLogin && (
            <input
              style={styles.input}
              placeholder="Name"
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            style={styles.input}
            placeholder="Email"
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button style={styles.button}>
            {isLogin ? "Login" : "Register"}
          </button>

          <p style={styles.toggle} onClick={() => setIsLogin(!isLogin)}>
            {isLogin
              ? "Don't have an account? Register"
              : "Already have an account? Login"}
          </p>
        </form>
      </div>
    );
  }

  // ================= DASHBOARD =================
  return (
    <div style={styles.dashboard}>
      <h2>Dashboard</h2>

      <button style={styles.logout} onClick={handleLogout}>
        Logout
      </button>

      {/* Submit */}
      <form style={styles.form} onSubmit={handleSubmit}>
        <h3>Submit Grievance</h3>

        <input
          style={styles.input}
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <input
          style={styles.input}
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <select
          style={styles.input}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Academic</option>
          <option>Hostel</option>
          <option>Transport</option>
          <option>Other</option>
        </select>

        <button style={styles.button}>Submit</button>
      </form>

      {/* Search */}
      <div style={{ margin: "20px 0" }}>
        <input
          style={styles.input}
          placeholder="Search by title"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button style={styles.button} onClick={handleSearch}>
          Search
        </button>
      </div>

      {/* List */}
      <h3>Your Grievances</h3>

      {grievances.map((g) => (
        <div key={g._id} style={styles.card}>
          <h4>{g.title}</h4>
          <p>{g.description}</p>
          <p><b>Category:</b> {g.category}</p>
          <p><b>Status:</b> {g.status}</p>

          <button onClick={() => handleUpdate(g._id)}>
            Update
          </button>

          <button onClick={() => handleDelete(g._id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    background: "#f5f5f5"
  },
  form: {
    background: "#fff",
    padding: "20px",
    margin: "20px 0",
    borderRadius: "10px",
    boxShadow: "0 0 10px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  input: {
    padding: "10px",
    borderRadius: "5px",
    border: "1px solid #ccc"
  },
  button: {
    padding: "10px",
    background: "#007bff",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    marginTop: "5px"
  },
  toggle: {
    textAlign: "center",
    color: "blue",
    cursor: "pointer"
  },
  dashboard: {
    padding: "20px"
  },
  logout: {
    marginBottom: "10px",
    padding: "8px",
    background: "red",
    color: "#fff",
    border: "none",
    borderRadius: "5px"
  },
  card: {
    background: "#fff",
    padding: "10px",
    margin: "10px 0",
    borderRadius: "8px",
    boxShadow: "0 0 5px rgba(0,0,0,0.1)"
  }
};

export default App;