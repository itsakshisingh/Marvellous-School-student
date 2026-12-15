# 🎯 Teacher/Admin Monitoring Solution

## Problem: Teacher Cannot See/Hear Student

Student ka camera/mic ON hai aur Agora channel mein publish ho raha hai, lekin **teacher ke paas monitoring interface nahi hai**.

## ✅ Complete Solution:

### 1. Teacher Dashboard Monitoring Page

Create: `src/pages/ProctorMonitoring.jsx`

```jsx
import { useState, useEffect } from 'react';
import AgoraRTC from "agora-rtc-sdk-ng";

const ProctorMonitoring = () => {
  const [agoraClient, setAgoraClient] = useState(null);
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [joined, setJoined] = useState(false);
  const [activeExams, setActiveExams] = useState([]);
  
  const token = localStorage.getItem('accessToken');
  const API_BASE_URL = 'https://marvellousbackend.blueheavenspa.com/api';

  // Get active proctoring sessions
  const getActiveSessions = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/proctor/active-sessions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const sessions = await response.json();
      setActiveExams(sessions);
    } catch (err) {
      console.error('Failed to get active sessions:', err);
    }
  };

  // Join student's Agora channel
  const joinStudentChannel = async (examId) => {
    try {
      const channelName = `exam_${examId}`;
      
      // Get teacher token
      const res = await fetch(`${API_BASE_URL}/proctor/teacher-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ channelName, role: 'teacher' }),
      });
      
      const data = await res.json();
      
      const client = AgoraRTC.createClient({
        mode: "rtc",
        codec: "vp8",
      });
      
      // Handle remote user events
      client.on("user-published", async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        
        if (mediaType === "video") {
          const videoTrack = user.videoTrack;
          videoTrack.play(`student-video-${user.uid}`);
        }
        
        if (mediaType === "audio") {
          const audioTrack = user.audioTrack;
          audioTrack.play(); // Audio will play through speakers
        }
        
        setRemoteUsers(prev => [...prev, user]);
      });
      
      client.on("user-unpublished", (user) => {
        setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
      });
      
      await client.join(
        import.meta.env.VITE_AGORA_APP_ID,
        channelName,
        data.token,
        null
      );
      
      setAgoraClient(client);
      setJoined(true);
      
    } catch (error) {
      console.error("Failed to join channel:", error);
      alert("Failed to join monitoring session");
    }
  };

  // Leave channel
  const leaveChannel = async () => {
    if (agoraClient) {
      await agoraClient.leave();
      setAgoraClient(null);
      setJoined(false);
      setRemoteUsers([]);
    }
  };

  useEffect(() => {
    getActiveSessions();
    const interval = setInterval(getActiveSessions, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          🎥 Live Proctoring Monitor
        </h1>
        
        {!joined ? (
          // Active Sessions List
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeExams.map((exam) => (
              <div key={exam.examId} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">{exam.examTitle}</h3>
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                    🔴 Live
                  </span>
                </div>
                
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-gray-600">
                    <strong>Student:</strong> {exam.studentName}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Started:</strong> {new Date(exam.startTime).toLocaleTimeString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Channel:</strong> exam_{exam.examId}
                  </p>
                </div>
                
                <button
                  onClick={() => joinStudentChannel(exam.examId)}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
                >
                  🎥 Start Monitoring
                </button>
              </div>
            ))}
          </div>
        ) : (
          // Monitoring Interface
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">Live Monitoring Session</h2>
              <button
                onClick={leaveChannel}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                🚪 Leave Session
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {remoteUsers.map((user) => (
                <div key={user.uid} className="bg-gray-100 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">Student {user.uid}</h3>
                    <div className="flex gap-2">
                      {user.hasVideo && <span className="text-green-600">📹</span>}
                      {user.hasAudio && <span className="text-green-600">🎤</span>}
                    </div>
                  </div>
                  
                  <div 
                    id={`student-video-${user.uid}`}
                    className="w-full h-48 bg-gray-900 rounded-lg"
                  ></div>
                </div>
              ))}
              
              {remoteUsers.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-500 text-lg">
                    Waiting for students to join...
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProctorMonitoring;
```

### 2. Add Route in App.jsx

```jsx
import ProctorMonitoring from './pages/ProctorMonitoring';

// Add this route
<Route path="/proctor-monitoring" element={<ProctorMonitoring />} />
```

### 3. Backend API Endpoints Needed

```javascript
// Get active proctoring sessions
GET /api/proctor/active-sessions
Response: [
  {
    examId: "123",
    examTitle: "Physics Test",
    studentName: "John Doe", 
    startTime: "2024-01-01T10:00:00Z",
    channelName: "exam_123"
  }
]

// Get teacher Agora token
POST /api/proctor/teacher-token
Body: { channelName: "exam_123", role: "teacher" }
Response: { token: "agora_token_here", channelName: "exam_123" }
```

### 4. Teacher Dashboard Link

Add monitoring link in teacher dashboard:

```jsx
<Link 
  to="/proctor-monitoring"
  className="bg-red-600 text-white px-4 py-2 rounded-lg"
>
  🎥 Live Proctoring Monitor
</Link>
```

## 🎯 How It Works:

1. **Student starts exam** → Joins Agora channel `exam_123`
2. **Teacher opens monitoring** → Sees active sessions list
3. **Teacher clicks "Start Monitoring"** → Joins same channel `exam_123`
4. **Teacher can see/hear student** → Video + Audio streaming
5. **Real-time monitoring** → Live proctoring active

## ✅ Result:

- **Teacher sees student's video** 📹
- **Teacher hears student's audio** 🎤  
- **Real-time monitoring** ⏱️
- **Multiple students support** 👥
- **Easy join/leave** 🚪

Ye implement karo - teacher ko student ki video aur audio dono mil jayegi! 😊