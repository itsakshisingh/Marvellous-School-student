# 🚨 Quick Fix for Duplicate Videos & Missing Buttons

## Problem 1: Duplicate Videos (2 Photos)
**Cause:** React Strict Mode calls functions twice in development

**Quick Fix:** Add this to your `startAgoraProctoring` function:

```javascript
// Clear any existing video content first
const videoElement = document.getElementById("local-video");
if (videoElement) {
  videoElement.innerHTML = ''; // Clear existing videos
  cameraTrack.play("local-video");
}
```

## Problem 2: Buttons Not Visible

**Current Issue:** Buttons are inside the video container and might be hidden

**Quick Fix:** Add separate buttons OUTSIDE the video container:

```jsx
{/* Video Container */}
{joined && (
  <div className="fixed bottom-4 right-4 z-50">
    <div className="bg-white rounded-xl shadow-2xl border-2 border-blue-500 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-2 flex items-center justify-between">
        <span className="text-xs font-semibold">Live Monitoring</span>
        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
      </div>
      <div id="local-video" className="w-48 h-36 bg-gray-900"></div>
    </div>
  </div>
)}

{/* Separate Control Buttons - Always Visible */}
{joined && (
  <div className="fixed bottom-4 right-56 z-50">
    <div className="bg-gray-900 rounded-lg px-4 py-3 flex gap-3 shadow-2xl">
      <button
        onClick={toggleCamera}
        className={`px-4 py-2 rounded-lg font-bold text-sm ${
          isCameraOn 
            ? 'bg-green-500 hover:bg-green-600 text-white' 
            : 'bg-red-500 hover:bg-red-600 text-white'
        }`}
      >
        📹 {isCameraOn ? 'ON' : 'OFF'}
      </button>
      
      <button
        onClick={toggleMic}
        className={`px-4 py-2 rounded-lg font-bold text-sm ${
          isMicOn 
            ? 'bg-green-500 hover:bg-green-600 text-white' 
            : 'bg-red-500 hover:bg-red-600 text-white'
        }`}
      >
        🎤 {isMicOn ? 'ON' : 'OFF'}
      </button>
    </div>
  </div>
)}
```

## Expected Result:
- ✅ Only 1 video (no duplicates)
- ✅ Buttons always visible next to video
- ✅ Green = ON, Red = OFF
- ✅ Clear text labels

## Manual Steps:
1. Find the video section in TakeQuiz.jsx (around line 1660)
2. Replace with the code above
3. Test - buttons should be visible next to video
4. Click buttons to toggle camera/mic

This will fix both issues immediately! 😊