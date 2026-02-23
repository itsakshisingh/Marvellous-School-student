import { useState, useEffect } from 'react';
import AgoraRTC from "agora-rtc-sdk-ng";

const ProctorMonitoring = () => {
  const [agoraClient, setAgoraClient] = useState(null);
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [joined, setJoined] = useState(false);
  const [activeExams, setActiveExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const token = localStorage.getItem('accessToken');
  const API_BASE_URL = 'https://marv.bhoomi.cloud/api';

  // Get active proctoring sessions
  const getActiveSessions = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/proctor/active-sessions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const sessions = await response.json();
        setActiveExams(sessions);
        setError(null);
      } else {
        // If API doesn't exist yet, show mock data for testing
        console.warn('Active sessions API not available, using mock data');
        setActiveExams([
          {
            examId: "6981a1ad42a6ec5e09976110",
            examTitle: "Physics Test - Chapter 1",
            studentName: "John Doe",
            startTime: new Date().toISOString(),
            channelName: "exam_6981a1ad42a6ec5e09976110"
          }
        ]);
      }
    } catch (err) {
      console.error('Failed to get active sessions:', err);
      // Show mock data for testing
      setActiveExams([
        {
          examId: "6981a1ad42a6ec5e09976110", 
          examTitle: "Physics Test - Chapter 1",
          studentName: "John Doe",
          startTime: new Date().toISOString(),
          channelName: "exam_6981a1ad42a6ec5e09976110"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Join student's Agora channel
  const joinStudentChannel = async (examId) => {
    try {
      const channelName = `exam_${examId}`;
      console.log("🎥 Teacher joining channel:", channelName);
      
      // Get teacher token
      const res = await fetch(`${API_BASE_URL}/proctor/teacher-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ channelName, role: 'teacher' }),
      });
      
      let data;
      if (res.ok) {
        data = await res.json();
      } else {
        // If teacher token API doesn't exist, use regular token API
        console.warn('Teacher token API not available, using regular token API');
        const fallbackRes = await fetch(`${API_BASE_URL}/proctor/agora-token`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            channelName,
            uid: 0,
          }),
        });
        
        if (!fallbackRes.ok) {
          throw new Error("Failed to get Agora token");
        }
        
        data = await fallbackRes.json();
      }
      
      console.log("✅ Got teacher token:", data);
      
      const client = AgoraRTC.createClient({
        mode: "rtc",
        codec: "vp8",
      });
      
      // Handle remote user events
      client.on("user-published", async (user, mediaType) => {
        console.log("👤 Student joined:", user.uid, mediaType);
        await client.subscribe(user, mediaType);
        
        if (mediaType === "video") {
          const videoTrack = user.videoTrack;
          console.log("📹 Playing student video...");
          videoTrack.play(`student-video-${user.uid}`);
        }
        
        if (mediaType === "audio") {
          const audioTrack = user.audioTrack;
          console.log("🎤 Playing student audio...");
          audioTrack.play(); // Audio will play through speakers
        }
        
        setRemoteUsers(prev => {
          const existing = prev.find(u => u.uid === user.uid);
          if (existing) {
            return prev.map(u => u.uid === user.uid ? { ...u, [mediaType]: true } : u);
          } else {
            return [...prev, { ...user, [mediaType]: true }];
          }
        });
      });
      
      client.on("user-unpublished", (user, mediaType) => {
        console.log("👤 Student unpublished:", user.uid, mediaType);
        setRemoteUsers(prev => prev.map(u => 
          u.uid === user.uid ? { ...u, [mediaType]: false } : u
        ));
      });
      
      client.on("user-left", (user) => {
        console.log("👤 Student left:", user.uid);
        setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
      });
      
      await client.join(
        import.meta.env.VITE_AGORA_APP_ID,
        channelName,
        data.token,
        null
      );
      
      console.log("✅ Teacher joined channel successfully");
      setAgoraClient(client);
      setJoined(true);
      
    } catch (error) {
      console.error("❌ Failed to join channel:", error);
      alert("Failed to join monitoring session: " + error.message);
    }
  };

  // Leave channel
  const leaveChannel = async () => {
    if (agoraClient) {
      await agoraClient.leave();
      setAgoraClient(null);
      setJoined(false);
      setRemoteUsers([]);
      console.log("🚪 Teacher left channel");
    }
  };

  useEffect(() => {
    if (!token) {
      alert('Please login first');
      return;
    }
    
    getActiveSessions();
    const interval = setInterval(getActiveSessions, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading active sessions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🎥 Live Proctoring Monitor
          </h1>
          <p className="text-gray-600">
            Monitor students taking exams in real-time with video and audio streaming
          </p>
        </div>
        
        {!joined ? (
          // Active Sessions List
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">
                Active Exam Sessions ({activeExams.length})
              </h2>
              <button
                onClick={getActiveSessions}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                🔄 Refresh
              </button>
            </div>

            {activeExams.length === 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">📺</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Active Sessions</h3>
                <p className="text-gray-600">
                  No students are currently taking proctored exams. Sessions will appear here when students start their exams.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeExams.map((exam) => (
                  <div key={exam.examId} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-800 line-clamp-2">
                        {exam.examTitle}
                      </h3>
                      <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold flex items-center gap-1">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                        Live
                      </span>
                    </div>
                    
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-500">Student:</span>
                        <span className="text-sm text-gray-800 font-semibold">{exam.studentName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-500">Started:</span>
                        <span className="text-sm text-gray-800">
                          {new Date(exam.startTime).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-500">Channel:</span>
                        <span className="text-sm text-gray-800 font-mono bg-gray-100 px-2 py-1 rounded">
                          exam_{exam.examId}
                        </span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => joinStudentChannel(exam.examId)}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md font-semibold flex items-center justify-center gap-2"
                    >
                      🎥 Start Monitoring
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          // Monitoring Interface
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-gray-800">Live Monitoring Session</h2>
                <p className="text-gray-600 mt-1">
                  Monitoring {remoteUsers.length} student{remoteUsers.length !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={leaveChannel}
                className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition font-semibold flex items-center gap-2"
              >
                🚪 Leave Session
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {remoteUsers.map((user) => (
                <div key={user.uid} className="bg-gray-100 rounded-lg p-4 shadow-md">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-800">Student {user.uid}</h3>
                    <div className="flex gap-2">
                      {user.video && (
                        <span className="text-green-600 bg-green-100 px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                          📹 Video
                        </span>
                      )}
                      {user.audio && (
                        <span className="text-blue-600 bg-blue-100 px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                          🎤 Audio
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div 
                    id={`student-video-${user.uid}`}
                    className="w-full h-48 bg-gray-900 rounded-lg flex items-center justify-center"
                  >
                    {!user.video && (
                      <div className="text-gray-400 text-center">
                        <div className="text-4xl mb-2">📹</div>
                        <p className="text-sm">No video stream</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-3 flex items-center justify-center gap-4 text-sm">
                    <div className={`flex items-center gap-1 ${user.video ? 'text-green-600' : 'text-gray-400'}`}>
                      📹 Camera {user.video ? 'ON' : 'OFF'}
                    </div>
                    <div className={`flex items-center gap-1 ${user.audio ? 'text-blue-600' : 'text-gray-400'}`}>
                      🎤 Mic {user.audio ? 'ON' : 'OFF'}
                    </div>
                  </div>
                </div>
              ))}
              
              {remoteUsers.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">👥</span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Waiting for Students</h3>
                  <p className="text-gray-500 text-lg">
                    Students will appear here when they join the exam session
                  </p>
                  <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-400">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <span>Listening for connections...</span>
                  </div>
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