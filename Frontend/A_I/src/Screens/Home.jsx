import React, { useContext, useState, useEffect } from "react";
import { UserContext } from "../context/user.context";
import axios from "../Config/asiox";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const { user } = useContext(UserContext);
  const [projects, setProjects] = useState([]);
  const [projectName, setProjectName] = useState("");
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const fetchProjects = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    try {
      const res = await axios.get("/projects/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data;
      if (Array.isArray(data)) setProjects(data);
      else setProjects(data.projects ?? []);
    } catch (err) {
      console.error("Fetch Projects Error:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const createProject = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;
    setCreating(true);
    const token = localStorage.getItem("token");

    try {
      await axios.post(
        "/projects/create",
        { name: projectName.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProjectName("");
      await fetchProjects();
    } catch (err) {
      console.error("Create Project Error:", err.response?.data || err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center bg-gray-50 p-6">
      <div className="w-full max-w-xl text-center">
        <h1 className="text-3xl font-semibold mb-2">
          Welcome, {user?.name || "Explorer"} 
        </h1>
        <p className="text-gray-600 mb-8">
          Manage your projects & collaborate effortlessly.
        </p>

        {/* Create Project Form */}
        <form onSubmit={createProject} className="flex items-center gap-2 mb-10">
          <input
            type="text"
            placeholder="Enter new project name"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            type="submit"
            disabled={creating}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded transition disabled:opacity-60"
          >
            {creating ? "Creating..." : "Create"}
          </button>
        </form>

        {/* Projects Section */}
        {loading ? (
          <p className="text-gray-600">Loading projects...</p>
        ) : projects.length === 0 ? (
          <p className="text-gray-500">No projects found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 place-items-center">
            {projects.map((project) => (
              <div
                key={project._id}
                className="w-full max-w-[200px] border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition cursor-pointer"
                onClick={() => navigate("/project", { state: { project } })}
              >
                <p className="font-medium text-lg">{project.name}</p>
                <small className="text-gray-500">
                  {project.users?.length ?? 0} collaborators
                </small>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Home;
