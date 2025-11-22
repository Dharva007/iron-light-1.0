// src/Screens/project.jsx
import React, { useEffect, useState, useContext, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "../Config/asiox"; // ensure this exists
import { UserContext } from "../context/user.context";

/**
 * Utility: localStorage chat key per project
 */
const chatStorageKey = (projectId) => `project_chat_${projectId}`;

/**
 * UserSelect Modal (fetches /users/all, multi-select)
 */
function UserSelectModal({ open, onClose, onConfirm, preSelected = [] }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(preSelected || []);
  const [error, setError] = useState("");

  useEffect(() => {
    setSelected(preSelected || []);
  }, [preSelected, open]);

  useEffect(() => {
    if (!open) return;
    let mounted = true;
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await axios.get("/users/all");
        const list = res.data?.users || [];
        if (mounted) setUsers(list);
      } catch (err) {
        console.error("users/all error", err);
        setError("Failed to load users");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchUsers();
    return () => (mounted = false);
  }, [open]);

  if (!open) return null;

  const toggle = (id) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (u.name || u.email || "").toLowerCase().includes(q);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      <div className="relative w-full max-w-3xl mx-4 bg-white rounded-lg shadow-lg z-10">
        <header className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold">Add Collaborators</h3>
          <button className="p-2" onClick={onClose}><i className="ri-close-line text-xl"></i></button>
        </header>

        <div className="p-4">
          <div className="mb-3 flex gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="flex-1 border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
            <div className="text-sm text-gray-500 px-2 py-2">{selected.length} selected</div>
          </div>

          {loading ? (
            <div className="text-sm text-gray-500">Loading users...</div>
          ) : error ? (
            <div className="text-sm text-red-500">{error}</div>
          ) : filtered.length === 0 ? (
            <div className="text-sm text-gray-500">No users found</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[48vh] overflow-auto">
              {filtered.map((u) => {
                const id = u._id || u.id || u.email;
                const sel = selected.includes(id);
                return (
                  <button
                    key={id}
                    onClick={() => toggle(id)}
                    className={`w-full text-left p-3 rounded border flex items-center gap-3 transition ${
                      sel ? "bg-amber-100 border-amber-300" : "hover:bg-gray-50 bg-white"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <i className="ri-user-3-fill" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{u.name || u.email}</div>
                      <div className="text-xs text-gray-500">{u.email}</div>
                    </div>
                    <input type="checkbox" checked={sel} readOnly />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-4 border-t flex justify-end gap-2">
          <button className="px-4 py-2 rounded border" onClick={onClose}>Cancel</button>
          <button
            className="px-4 py-2 rounded bg-amber-500 text-white"
            onClick={() => onConfirm(selected)}
          >
            Add ({selected.length})
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * ChatMessage component simple
 */
function ChatMessage({ msg, isSelf }) {
  return (
    <div className={`flex ${isSelf ? "justify-end" : "justify-start"} mb-2`}>
      <div className={`${isSelf ? "bg-amber-100 text-gray-900" : "bg-gray-100 text-gray-800"} p-3 rounded-md max-w-[80%]`}>
        <div className="text-xs font-medium mb-1">{msg.senderName || msg.sender || (isSelf ? "You" : "User")}</div>
        <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
        <div className="text-[10px] text-gray-400 mt-1 text-right">{new Date(msg.ts).toLocaleTimeString()}</div>
      </div>
    </div>
  );
}

/**
 * Main Project Screen
 */
export default function Project() {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [creating, setCreating] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [activeProject, setActiveProject] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedToAdd, setSelectedToAdd] = useState([]);
  const [collaborators, setCollaborators] = useState([]); // array of user objects or ids
  const [messages, setMessages] = useState([]); // chat messages for activeProject
  const [msgInput, setMsgInput] = useState("");
  const [sendAsAI, setSendAsAI] = useState(false); // optional: call /api/chat if true
  const messagesRef = useRef(null);

  // fetch projects
  const fetchProjects = async () => {
    try {
      setLoadingProjects(true);
      const res = await axios.get("/projects/all");
      const list = res.data?.projects || res.data || [];
      setProjects(list);
    } catch (err) {
      console.error("projects/all error", err);
      // if unauthorized, redirect to login maybe
      // if (err.response?.status === 401) navigate('/login');
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // open project (either from location state or click)
  useEffect(() => {
    const p = location?.state?.project || null;
    if (p) {
      openProject(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  // open project helper
  const openProject = (p) => {
    setActiveProject(p);
    // set collaborators (if populated)
    const usersList = p?.users || [];
    setCollaborators(usersList);
    loadMessagesForProject(p?._id || p?.id || p?.projectId || p?._id);
  };

  // create project
  const handleCreateProject = async (e) => {
    e?.preventDefault();
    const name = projectName.trim();
    if (!name) return;
    try {
      setCreating(true);
      const res = await axios.post("/projects/create", { name });
      alert(res.data?.message || "Project created");
      setProjectName("");
      await fetchProjects();
    } catch (err) {
      console.error("create project error", err);
      alert(err?.response?.data?.error || err?.response?.data?.message || "Failed to create project");
    } finally {
      setCreating(false);
    }
  };

  // load messages from localStorage
  const loadMessagesForProject = (projectId) => {
    if (!projectId) {
      setMessages([]);
      return;
    }
    const raw = localStorage.getItem(chatStorageKey(projectId));
    const list = raw ? JSON.parse(raw) : [];
    setMessages(list);
    // scroll to bottom after small delay
    setTimeout(() => {
      messagesRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 50);
  };

  // persist messages
  const saveMessagesForProject = (projectId, list) => {
    localStorage.setItem(chatStorageKey(projectId), JSON.stringify(list));
    // emit storage event for other tabs (some browsers don't emit on same tab)
    window.dispatchEvent(new StorageEvent("storage", { key: chatStorageKey(projectId), newValue: JSON.stringify(list) }));
  };

  // listen to storage event to update across tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (!activeProject) return;
      const key = chatStorageKey(activeProject?._id || activeProject?.id || activeProject?.projectId);
      if (e.key === key) {
        const newVal = e.newValue ? JSON.parse(e.newValue) : [];
        setMessages(newVal);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProject]);

  // send message (local) and optional AI call to backend /api/chat
  const handleSendMessage = async () => {
    const text = msgInput.trim();
    if (!text || !activeProject) return;
    const senderId = user?._id || user?.id || user?.email || "you";
    const senderName = user?.name || user?.email || "You";
    const m = { id: `m_${Date.now()}`, sender: senderId, senderName, text, ts: Date.now(), role: "user" };

    const projectId = activeProject?._id || activeProject?.id || activeProject?.projectId;
    const newList = [...messages, m];
    setMessages(newList);
    saveMessagesForProject(projectId, newList);
    setMsgInput("");

    // scroll
    setTimeout(() => messagesRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 50);

    if (sendAsAI) {
      // call backend AI chat endpoint if exists
      try {
        const apiMsgs = newList.map((msg) => ({ role: msg.role === "assistant" ? "assistant" : "user", content: msg.text }));
        const res = await axios.post("/api/chat", { messages: apiMsgs });
        const replyText = res.data?.reply || "AI no reply";
        const aiMsg = { id: `m_${Date.now()+1}`, sender: "ai", senderName: "Assistant", text: replyText, ts: Date.now(), role: "assistant" };
        const newWithAI = [...newList, aiMsg];
        setMessages(newWithAI);
        saveMessagesForProject(projectId, newWithAI);
        setTimeout(() => messagesRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 50);
      } catch (err) {
        console.error("AI chat error", err);
      }
    }
  };

  // Add collaborators: open modal -> returns selected ids -> call backend
  const handleOpenAdd = () => {
    setModalOpen(true);
  };

  const handleConfirmAdd = async (selectedIds) => {
    setModalOpen(false);
    if (!activeProject) return alert("Open a project first.");
    if (!selectedIds || selectedIds.length === 0) return;
    try {
      const projectId = activeProject._id || activeProject.id || activeProject.projectId;
      const res = await axios.put("/projects/add-user", { projectId, users: selectedIds });
      alert(res.data?.message || "Collaborators added");
      const updated = res.data?.project || res.data;
      if (updated?.users) setCollaborators(updated.users);
      // if project state came from list, update that project in projects list too
      setSelectedToAdd([]);
    } catch (err) {
      console.error("add-user error", err);
      alert(err?.response?.data?.error || "Failed to add collaborators");
    }
  };

  // remove collaborator locally
  const handleRemove = (id) => {
    if (!confirm("Remove collaborator locally? This will not remove it on server.")) return;
    setCollaborators((prev) => prev.filter((u) => (u._id || u.id || u.email) !== id));
  };

  // utility to load project details (get single project) - optional if you have endpoint
  const fetchProjectById = async (projectId) => {
    try {
      // if you have endpoint, call it; otherwise rely on projects list
      // const res = await axios.get(`/projects/${projectId}`);
      // setActiveProject(res.data.project);
    } catch (err) {
      console.error("fetchProjectById", err);
    }
  };

  // when activeProject changes, load messages and maybe collaborators
  useEffect(() => {
    if (!activeProject) return;
    const pid = activeProject._id || activeProject.id || activeProject.projectId;
    loadMessagesForProject(pid);
    // collaborators set earlier when openProject called
  }, [activeProject]);

  return (
    <div className="h-screen flex flex-col md:flex-row">
      {/* Left: Projects list & create */}
      <aside className="md:w-80 w-full bg-gray-100 border-r p-4 overflow-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Projects</h2>
          <button className="text-sm text-blue-600" onClick={() => navigate("/")}>Back</button>
        </div>

        <form onSubmit={handleCreateProject} className="mb-4 flex gap-2">
          <input
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="New project name"
            className="flex-1 px-3 py-2 rounded border focus:ring-2 focus:ring-amber-300"
          />
          <button className="px-3 py-2 bg-amber-500 text-white rounded" disabled={creating}>
            {creating ? "Creating..." : "Create"}
          </button>
        </form>

        <div>
          {loadingProjects ? <div>Loading...</div> : projects.length === 0 ? <div className="text-sm text-gray-500">No projects</div> : (
            <div className="space-y-2">
              {projects.map((p) => {
                const pid = p._id || p.id;
                const active = activeProject && (activeProject._id || activeProject.id) === pid;
                return (
                  <div
                    key={pid}
                    onClick={() => openProject(p)}
                    className={`p-3 rounded border cursor-pointer ${active ? "bg-amber-200 border-amber-400" : "bg-white hover:bg-gray-50"}`}
                  >
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-gray-500">{(p.users && p.users.length) ? `${p.users.length} collaborators` : "No collaborators"}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>

      {/* Middle: Project details & Chat */}
      <main className="flex-1 p-6 overflow-auto">
        {!activeProject ? (
          <div className="max-w-2xl mx-auto text-center py-20">
            <h3 className="text-xl font-semibold">Open a project to start</h3>
            <p className="text-sm text-gray-500 mt-2">Select or create a project on the left.</p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="text-2xl font-semibold">{activeProject.name}</h3>
                <div className="text-sm text-gray-500">Project ID: {activeProject._id || activeProject.id}</div>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-2 bg-amber-500 text-white rounded" onClick={() => setModalOpen(true)}>Add Collaborator</button>
                <button className="px-3 py-2 border rounded" onClick={() => {
                  // quick refresh
                  fetchProjects();
                  fetchProjectById(activeProject._id || activeProject.id);
                }}>Refresh</button>
              </div>
            </div>

            {/* collaborators */}
            <div className="mb-4">
              <h4 className="text-sm font-medium mb-2">Collaborators</h4>
              <div className="flex flex-wrap gap-2">
                {collaborators.length === 0 ? <div className="text-sm text-gray-500">No collaborators</div> : collaborators.map((u) => {
                  const id = u._id || u.id || u.email;
                  return (
                    <div key={id} className="flex items-center gap-2 bg-white p-2 rounded shadow text-sm">
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                        <i className="ri-user-3-fill" />
                      </div>
                      <div>
                        <div className="font-medium">{u.name || u.email}</div>
                        <div className="text-xs text-gray-500">{u.email}</div>
                      </div>
                      <button className="ml-2 p-1 text-red-500" onClick={() => handleRemove(id)} title="Remove (local)">
                        <i className="ri-close-line" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chat area */}
            <div className="bg-white rounded shadow p-4">
              <div className="max-h-[50vh] overflow-auto pr-3" id="messages" aria-live="polite">
                {messages.length === 0 ? <div className="text-sm text-gray-500">No messages yet. Say hi!</div> : messages.map((m) => (
                  <ChatMessage key={m.id} msg={m} isSelf={(user && (m.sender === (user._id || user.id || user.email))) || (!user && m.sender === "you")} />
                ))}
                <div ref={messagesRef => messagesRef && (messagesRef.current = document.getElementById('messages'))}></div>
              </div>

              <div className="mt-3 flex flex-col sm:flex-row gap-2">
                <textarea
                  value={msgInput}
                  onChange={(e) => setMsgInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 border rounded px-3 py-2 min-h-[56px] focus:ring-2 focus:ring-amber-300"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={sendAsAI} onChange={(e) => setSendAsAI(e.target.checked)} />
                    <span>Send via AI</span>
                  </label>
                  <button onClick={handleSendMessage} className="px-4 py-2 bg-amber-500 text-white rounded">
                    Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Right: optional helper / info */}
      <aside className="hidden lg:block lg:w-80 bg-gray-50 border-l p-4 overflow-auto">
        <h4 className="font-semibold mb-2">Project Info</h4>
        <div className="text-sm text-gray-600 mb-4">
          This panel shows quick info. Use Add Collaborator to invite people. Chat messages are stored locally (demo).
        </div>
        <div>
          <button className="px-3 py-2 rounded bg-blue-600 text-white" onClick={() => {
            // clear local messages for active project (debug)
            if (!activeProject) return alert("Open a project");
            if (!confirm("Clear local messages for this project?")) return;
            const key = chatStorageKey(activeProject._id || activeProject.id || activeProject.projectId);
            localStorage.removeItem(key);
            loadMessagesForProject(activeProject._id || activeProject.id || activeProject.projectId);
          }}>Clear Chat (local)</button>
        </div>
      </aside>

      <UserSelectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmAdd}
        preSelected={selectedToAdd}
      />
    </div>
  );
}
