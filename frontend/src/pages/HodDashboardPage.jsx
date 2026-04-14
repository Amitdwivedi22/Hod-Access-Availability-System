import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import {
  LayoutDashboard, Users, UserCheck, BookOpen,
  BellRing, LogOut, Loader2, Edit, Trash2
} from "lucide-react";
import io from 'socket.io-client';

const socket = io(import.meta.env.VITE_BACKEND_URL || "http://localhost:5000");

const HodDashboardPage = () => {
  const { user, logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("overview");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    fetchData();
    fetchNotices();

    socket.on("newNotice", (notice) => {
      setNotices(prev => [notice, ...prev]);
    });

    return () => socket.off("newNotice");
  }, []);

  const fetchData = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/hod/all-data");
      setData(res.data.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchNotices = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/hod/notices");
      setNotices(res.data.notices);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-900 text-white flex flex-col transition-all">
        <div className="p-6">
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-200">
            HOD Portal
          </h2>
          <p className="text-sm text-indigo-300 mt-2">Welcome, {user?.name}</p>
        </div>
        <nav className="flex-1 mt-6 px-4 space-y-2">
          {[
            { id: "overview", icon: LayoutDashboard, label: "Overview" },
            { id: "faculty", icon: Users, label: "Faculty Monitor" },
            { id: "students", icon: UserCheck, label: "Student Progress" },
            { id: "attendance", icon: BookOpen, label: "Attendance Summary" },
            { id: "notices", icon: BellRing, label: "Notice Board" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${activeTab === item.id
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/20"
                : "text-indigo-200 hover:bg-indigo-800 hover:text-white"
                }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-indigo-800">
          <button
            onClick={logout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-all font-medium"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
          </div>
        ) : (
          <div className="max-w-7xl mx-auto">
            {activeTab === "overview" && <OverviewTab data={data} />}
            {activeTab === "faculty" && <FacultyTab contents={data.contents} faculty={data.facultyCount} />}
            {activeTab === "students" && <StudentsTab marks={data.marks} />}
            {activeTab === "attendance" && <AttendanceTab attendances={data.attendances} />}
            {activeTab === "notices" && <NoticesTab notices={notices} fetchNotices={fetchNotices} />}
          </div>
        )}
      </main>
    </div>
  );
};

export default HodDashboardPage;

// --- Subcomponents for Tabs ---
const OverviewTab = ({ data }) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
      <p className="text-gray-500 mt-1">High level metrics of the department.</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard title="Total Students" value={data.studentCount} icon={UserCheck} color="from-blue-500 to-blue-600" />
      <StatCard title="Total Faculty" value={data.facultyCount} icon={Users} color="from-purple-500 to-purple-600" />
      <StatCard title="Total Subjects" value={data.subjects?.length || 0} icon={BookOpen} color="from-green-500 to-green-600" />
      <StatCard title="Total Uploads" value={data.contents?.length || 0} icon={LayoutDashboard} color="from-orange-500 to-orange-600" />
    </div>
  </div>
);

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className={`p-6 rounded-2xl bg-gradient-to-br ${color} text-white shadow-lg overflow-hidden relative`}>
    <div className="relative z-10 flex flex-col items-start gap-4">
      <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-white/80 font-medium">{title}</p>
        <h3 className="text-4xl font-bold mt-1">{value}</h3>
      </div>
    </div>
    <div className="absolute -bottom-6 -right-6 h-32 w-32 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
  </div>
);

const FacultyTab = ({ contents }) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <h1 className="text-2xl font-bold text-gray-900">Faculty Uploads Monitoring</h1>
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Faculty Name</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Subject</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Type</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">File</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {contents.map(content => (
            <tr key={content._id} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 text-sm font-medium text-gray-900">{content.uploadedBy?.name || "Unknown"}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{content.subjectId?.subjectName || "Unknown"}</td>
              <td className="px-6 py-4 text-sm text-gray-600 capitalize">
                <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 font-medium text-xs border border-blue-100">
                  {content.type.replace("_", " ")}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-indigo-600 font-medium hover:underline">
                <a href={`http://localhost:5000${content.fileUrl}`} target="_blank" rel="noreferrer">View File</a>
              </td>
            </tr>
          ))}
          {contents.length === 0 && (
            <tr><td colSpan="4" className="text-center py-8 text-gray-500">No uploads found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const StudentsTab = ({ marks }) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <h1 className="text-2xl font-bold text-gray-900">Student Marks Progress</h1>
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Student USN</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Subject</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">IA-1</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">IA-2</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Assign</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Sem</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {marks.map(mark => (
            <tr key={mark._id} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 text-sm font-medium text-gray-900">{mark.studentId?.usn || "N/A"} - {mark.studentId?.name}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{mark.subjectId?.subjectName || "Unknown"}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{mark.internal1}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{mark.internal2}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{mark.assignmentMarks}</td>
              <td className="px-6 py-4 text-sm text-gray-600 font-bold">{mark.semesterMarks}</td>
            </tr>
          ))}
          {marks.length === 0 && (
            <tr><td colSpan="6" className="text-center py-8 text-gray-500">No marks recorded yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const AttendanceTab = () => {
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/hod/attendance-summary");
        setSummary(res.data.summary);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) return <div className="flex p-8 justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-bold text-gray-900">Overall Attendance Summary</h1>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Student Details</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Final Attendance (%)</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {summary.map(s => (
              <tr key={s.studentId} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{s.usn} - {s.name}</td>
                <td className="px-6 py-4 text-sm text-gray-800 font-bold">{s.averageAttendance}%</td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {s.averageAttendance < 75 ? (
                    <span className="px-3 py-1 rounded-full bg-red-50 text-red-600 font-medium text-xs border border-red-100">Shortage</span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-green-50 text-green-600 font-medium text-xs border border-green-100">Clear</span>
                  )}
                </td>
              </tr>
            ))}
            {summary.length === 0 && (
              <tr><td colSpan="3" className="text-center py-8 text-gray-500">No attendance data.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const NoticesTab = ({ notices, fetchNotices }) => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await axios.post("http://localhost:5000/api/hod/notice/create", { title, message });
      setTitle("");
      setMessage("");
      fetchNotices();
    } catch (err) {
      console.error(err);
    }
    setCreating(false);
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/hod/notice/delete/${id}`);
      fetchNotices();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Department Notice Board</h1>

        {/* Create Notice Form */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Create New Notice</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Notice Title"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
            <div>
              <textarea
                placeholder="Notice Details..."
                required
                rows="3"
                value={message}
                onChange={e => setMessage(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              ></textarea>
            </div>
            <button disabled={creating} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition flex items-center gap-2">
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              Publish Notice
            </button>
          </form>
        </div>

        {/* List of Notices */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Recent Notices</h3>
          {notices.map(notice => (
            <div key={notice._id} className="bg-white p-6 rounded-2xl shadow-sm border border-l-4 border-l-indigo-500 border-y-gray-100 border-r-gray-100 flex justify-between items-start group">
              <div>
                <h4 className="font-bold text-gray-900 text-lg">{notice.title}</h4>
                <p className="text-gray-600 mt-2 whitespace-pre-wrap">{notice.message}</p>
                <p className="text-xs text-gray-400 mt-4">By {notice.createdBy?.name || "HOD"} on {new Date(notice.createdAt).toLocaleDateString()}</p>
              </div>
              <button onClick={() => handleDelete(notice._id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100">
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
          {notices.length === 0 && <p className="text-gray-500">No notices broadcasted yet.</p>}
        </div>
      </div>
    </div>
  )
}
