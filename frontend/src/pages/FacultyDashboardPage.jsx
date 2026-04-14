import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { BookOpen, Upload, ClipboardList, PenTool, LogOut, CheckCircle2, Loader2, FileUp } from "lucide-react";

const FacultyDashboardPage = () => {
  const { user, logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("subjects");
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch subjects assigned to this faculty
  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/faculty/my-subjects");
      setSubjects(res.data.subjects);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-900 justify-between text-white flex flex-col transition-all">
        <div>
          <div className="p-6">
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-200">
              Faculty Portal
            </h2>
            <p className="text-sm text-indigo-300 mt-2">Welcome, Prof. {user?.name}</p>
          </div>
          <nav className="mt-6 px-4 space-y-2">
            {[
              { id: "subjects", icon: BookOpen, label: "My Subjects" },
              { id: "upload", icon: Upload, label: "Upload Content" },
              { id: "marks", icon: PenTool, label: "Marks Management" },
              { id: "attendance", icon: ClipboardList, label: "Attendance" },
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
        </div>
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
        <div className="max-w-4xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center mt-20">
              <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === "subjects" && <SubjectsTab subjects={subjects} fetchSubjects={fetchSubjects} />}
              {activeTab === "upload" && <UploadTab subjects={subjects} />}
              {activeTab === "marks" && <MarksTab subjects={subjects} />}
              {activeTab === "attendance" && <AttendanceTab subjects={subjects} />}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default FacultyDashboardPage;

// --- Subcomponents ---

const SubjectsTab = ({ subjects, fetchSubjects }) => {
  const [subjectName, setSubjectName] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await axios.post("http://localhost:5000/api/faculty/subject/create", {
        subjectName, department, semester: Number(semester)
      });
      setSubjectName(""); setDepartment(""); setSemester("");
      fetchSubjects();
    } catch (err) {
      console.error(err);
    }
    setCreating(false);
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-bold text-gray-900">My Subject Folders</h1>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Create New Subject Node</h3>
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-1">
            <label className="text-sm text-gray-600 font-medium ml-1">Subject Name</label>
            <input required type="text" value={subjectName} onChange={e => setSubjectName(e.target.value)} placeholder="e.g. Data Structures" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="space-y-1">
            <label className="text-sm text-gray-600 font-medium ml-1">Department</label>
            <input required type="text" value={department} onChange={e => setDepartment(e.target.value)} placeholder="e.g. CSE" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="space-y-1">
            <label className="text-sm text-gray-600 font-medium ml-1">Semester</label>
            <input required type="number" min="1" max="8" value={semester} onChange={e => setSemester(e.target.value)} placeholder="e.g. 4" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
          </div>
          <button disabled={creating} className="px-6 py-2 h-[42px] bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition flex items-center justify-center gap-2">
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create"}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {subjects.map(sub => (
          <div key={sub._id} className="p-5 border border-gray-200 bg-white rounded-2xl shadow-sm flex items-start gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900">{sub.subjectName}</h4>
              <p className="text-sm text-gray-500">{sub.department} • Semester {sub.semester}</p>
            </div>
          </div>
        ))}
        {subjects.length === 0 && <p className="text-gray-500 col-span-2 text-center py-4">No subjects organized yet.</p>}
      </div>
    </div>
  )
}

const UploadTab = ({ subjects }) => {
  const [subjectId, setSubjectId] = useState("");
  const [type, setType] = useState("notes");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setMessage("Please pick a file to upload");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("subjectId", subjectId);
    formData.append("type", type);

    setUploading(true);
    setMessage("");
    try {
      await axios.post("http://localhost:5000/api/faculty/upload/content", formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage("✅ Uploaded successfully!");
      setFile(null);
    } catch (err) {
      setMessage("❌ Upload failed: " + (err.response?.data?.message || err.message));
    }
    setUploading(false);
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-bold text-gray-900">Upload Content</h1>
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-2xl">
        <form onSubmit={handleUpload} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Subject</label>
            <select required value={subjectId} onChange={e => setSubjectId(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl">
              <option value="">-- Choose Subject --</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.subjectName} ({s.department})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content Type</label>
            <select required value={type} onChange={e => setType(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl">
              <option value="syllabus">Syllabus</option>
              <option value="notes">Notes</option>
              <option value="important_questions">Important Questions</option>
              <option value="assignment">Assignment</option>
              <option value="timetable">Timetable</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload File (.pdf, .jpg, .xlsx, .docx)</label>
            <input required type="file" onChange={e => setFile(e.target.files[0])} className="w-full p-2 border border-gray-300 rounded-xl file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-semibold hover:file:bg-indigo-100 transition-colors" />
          </div>
          {message && <p className={`text-sm font-medium ${message.includes('❌') ? 'text-red-500' : 'text-green-600'}`}>{message}</p>}
          <button disabled={uploading} className="w-full flex justify-center items-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/30 transition-all">
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><FileUp className="h-5 w-5" /> Upload Data</>}
          </button>
        </form>
      </div>
    </div>
  )
}

const MarksTab = ({ subjects }) => {
  const [studentId, setStudentId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [marks, setMarks] = useState({ internal1: 0, internal2: 0, assignmentMarks: 0, semesterMarks: 0 });
  const [status, setStatus] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("Loading...");
    try {
      await axios.post("http://localhost:5000/api/faculty/marks/add", {
        studentId, subjectId, ...marks
      });
      setStatus("✅ Marks Updated!");
    } catch (err) {
      setStatus("❌ Error: " + (err.response?.data?.message || err.message));
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-bold text-gray-900">Marks Management</h1>
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Subject</label>
              <select required value={subjectId} onChange={e => setSubjectId(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl">
                <option value="">-- Choose Subject --</option>
                {subjects.map(s => <option key={s._id} value={s._id}>{s.subjectName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Student Object ID</label>
              <input required type="text" placeholder="e.g. 64b3ef..." value={studentId} onChange={e => setStudentId(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl" />
              <p className="text-xs text-gray-400 mt-1">Hint: View Student ObjectId from DB for now.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['internal1', 'internal2', 'assignmentMarks', 'semesterMarks'].map(field => (
              <div key={field}>
                <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">{field.replace(/([A-Z])/g, ' $1').trim()}</label>
                <input type="number" value={marks[field]} onChange={e => setMarks({ ...marks, [field]: Number(e.target.value) })} className="w-full p-3 border border-gray-300 rounded-xl" />
              </div>
            ))}
          </div>

          {status && <p className="text-sm font-medium">{status}</p>}

          <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition">Save Marks</button>
        </form>
      </div>
    </div>
  )
}

const AttendanceTab = ({ subjects }) => {
  const [studentId, setStudentId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [percentage, setPercentage] = useState(0);
  const [status, setStatus] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("Loading...");
    try {
      await axios.post("http://localhost:5000/api/faculty/attendance/add", {
        studentId, subjectId, attendancePercentage: percentage
      });
      setStatus("✅ Attendance Updated!");
    } catch (err) {
      setStatus("❌ Error: " + (err.response?.data?.message || err.message));
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-bold text-gray-900">Attendance Management</h1>
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Subject</label>
            <select required value={subjectId} onChange={e => setSubjectId(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl">
              <option value="">-- Choose Subject --</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.subjectName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Student Object ID</label>
            <input required type="text" placeholder="e.g. 64b3ef..." value={studentId} onChange={e => setStudentId(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Attendance Percentage (%)</label>
            <input required type="number" min="0" max="100" value={percentage} onChange={e => setPercentage(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl" />
          </div>

          {status && <p className="text-sm font-medium">{status}</p>}

          <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition">Commit Attendance</button>
        </form>
      </div>
    </div>
  )
}
