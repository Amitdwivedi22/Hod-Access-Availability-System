import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { CopySlash, LayoutDashboard, FileText, ClipboardCheck, Bell, LogOut, Loader2 } from "lucide-react";
import io from 'socket.io-client';

const socket = io(import.meta.env.VITE_BACKEND_URL || "http://localhost:5000");

const StudentDashboardPage = () => {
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
      const res = await axios.get("http://localhost:5000/api/student/dashboard");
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
            Student Portal
          </h2>
          <p className="text-sm text-indigo-300 mt-2">Welcome, {user?.name}</p>
        </div>
        <nav className="flex-1 mt-6 px-4 space-y-2">
          {[
            { id: "overview", icon: LayoutDashboard, label: "Overview" },
            { id: "content", icon: FileText, label: "Course Content" },
            { id: "marks", icon: CopySlash, label: "My Marks" },
            { id: "attendance", icon: ClipboardCheck, label: "My Attendance" },
            { id: "notices", icon: Bell, label: "Notice Board" },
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
          <div className="mb-4 px-4 py-3 bg-indigo-800/50 rounded-xl">
            <p className="text-xs text-indigo-300">Final Attendance</p>
            <p className="text-2xl font-bold text-green-400">{data?.finalAttendance || 0}%</p>
          </div>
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
          <div className="max-w-6xl mx-auto">
            {activeTab === "overview" && <OverviewTab data={data} />}
            {activeTab === "content" && <ContentTab content={data.content} />}
            {activeTab === "marks" && <MarksTab marks={data.marks} />}
            {activeTab === "attendance" && <AttendanceTab attendance={data.attendance} final={data.finalAttendance} />}
            {activeTab === "notices" && <NoticesTab notices={notices} />}
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentDashboardPage;

// --- Subcomponents ---
const OverviewTab = ({ data }) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Academic Overview</h1>
      <p className="text-gray-500 mt-1">Check your latest updates</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg overflow-hidden relative">
        <div className="relative z-10 flex flex-col items-start gap-4">
          <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm"><ClipboardCheck className="h-6 w-6" /></div>
          <div>
            <p className="text-white/80 font-medium">Final Attendance</p>
            <h3 className="text-4xl font-bold mt-1">{data.finalAttendance}%</h3>
          </div>
        </div>
        <div className="absolute -bottom-6 -right-6 h-32 w-32 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
      </div>
      <div className="p-6 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg overflow-hidden relative">
        <div className="relative z-10 flex flex-col items-start gap-4">
          <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm"><FileText className="h-6 w-6" /></div>
          <div>
            <p className="text-white/80 font-medium">New Content Files</p>
            <h3 className="text-4xl font-bold mt-1">{data.content?.length || 0}</h3>
          </div>
        </div>
        <div className="absolute -bottom-6 -right-6 h-32 w-32 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
      </div>
    </div>
  </div>
);

const ContentTab = ({ content }) => {
  // Grouping content by type
  const grouped = content.reduce((acc, curr) => {
    acc[curr.type] = acc[curr.type] || [];
    acc[curr.type].push(curr);
    return acc;
  }, {});

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-bold text-gray-900">Course Materials</h1>
      {Object.keys(grouped).map(type => (
        <div key={type} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold text-gray-800 mb-4 capitalize">{type.replace("_", " ")}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {grouped[type].map(item => (
              <a href={`http://localhost:5000${item.fileUrl}`} target="_blank" rel="noreferrer" key={item._id} className="p-4 border border-indigo-100 bg-indigo-50/30 rounded-xl hover:shadow-md hover:border-indigo-300 transition block">
                <FileText className="h-6 w-6 text-indigo-500 mb-3" />
                <h4 className="font-semibold text-gray-900">{item.subjectId?.subjectName || "Subject"}</h4>
                <p className="text-sm text-indigo-600 mt-2 font-medium">Download / View →</p>
              </a>
            ))}
          </div>
        </div>
      ))}
      {content.length === 0 && <p className="text-gray-500">No course contents uploaded yet.</p>}
    </div>
  )
}

const MarksTab = ({ marks }) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <h1 className="text-2xl font-bold text-gray-900">My Marks</h1>
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Subject</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Internal 1</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Internal 2</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Assignment</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Semester Finals</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {marks.map(mark => (
            <tr key={mark._id} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 text-sm font-bold text-gray-900">{mark.subjectId?.subjectName || "Unknown"}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{mark.internal1}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{mark.internal2}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{mark.assignmentMarks}</td>
              <td className="px-6 py-4 text-sm text-gray-600 font-bold">{mark.semesterMarks}</td>
            </tr>
          ))}
          {marks.length === 0 && (
            <tr><td colSpan="5" className="text-center py-8 text-gray-500">No marks recorded yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
)

const AttendanceTab = ({ attendance, final }) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div className="flex justify-between items-end">
      <h1 className="text-2xl font-bold text-gray-900">My Attendance</h1>
      <div className="px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-800 font-bold">
        Final Average: {final}%
      </div>
    </div>
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Subject</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Percentage</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {attendance.map(a => (
            <tr key={a._id} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 text-sm font-bold text-gray-900">{a.subjectId?.subjectName || "Unknown"}</td>
              <td className={`px-6 py-4 text-sm font-bold ${a.attendancePercentage < 75 ? 'text-red-500' : 'text-green-500'}`}>{a.attendancePercentage}%</td>
            </tr>
          ))}
          {attendance.length === 0 && (
            <tr><td colSpan="2" className="text-center py-8 text-gray-500">No attendance recorded yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
)

const NoticesTab = ({ notices }) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <h1 className="text-2xl font-bold text-gray-900">Notice Board</h1>
    <div className="space-y-4">
      {notices.map(notice => (
        <div key={notice._id} className="bg-white p-6 rounded-2xl shadow-sm border border-l-4 border-l-purple-500">
          <h4 className="font-bold text-gray-900 text-lg">{notice.title}</h4>
          <p className="text-gray-600 mt-2 whitespace-pre-wrap">{notice.message}</p>
          <p className="text-xs text-gray-400 mt-4">By HOD • {new Date(notice.createdAt).toLocaleDateString()}</p>
        </div>
      ))}
      {notices.length === 0 && <p className="text-gray-500">No recent notices.</p>}
    </div>
  </div>
)
