# 🎯 Complete Hide/Show Video Feature

## Step 1: Add Hide State (Add this with other states)

```javascript
const [isVideoHidden, setIsVideoHidden] = useState(false);
```

## Step 2: Add Toggle Function (Add after other functions)

```javascript
// Toggle video visibility
const toggleVideoVisibility = () => {
  setIsVideoHidden(!isVideoHidden);
};
```

## Step 3: Replace Entire Video Component

Find the video section and replace with this complete code:

```jsx
{/* Draggable Video Monitor with Hide/Show */}
{joined && (
  <div 
    className="fixed z-50 select-none"
    style={{ 
      left: `${videoPosition.x}px`, 
      top: `${videoPosition.y}px`,
      cursor: isDragging ? 'grabbing' : 'grab'
    }}
  >
    {!isVideoHidden ? (
      // Full Video Window
      <div className="bg-white rounded-xl shadow-2xl border-2 border-blue-500 overflow-hidden">
        {/* Draggable Header with Hide Button */}
        <div 
          className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-2 flex items-center justify-between cursor-grab active:cursor-grabbing"
          onMouseDown={handleMouseDown}
        >
          <span className="text-xs font-semibold">📹 Live Monitoring (Drag Me)</span>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <button
              onClick={toggleVideoVisibility}
              className="text-white hover:text-gray-200 text-lg font-bold px-1"
              title="Hide Video"
            >
              ➖
            </button>
          </div>
        </div>
        
        {/* Video Container */}
        <div id="local-video" className="w-48 h-36 bg-gray-900 relative"></div>
        
        {/* Control Buttons */}
        <div className="bg-gray-900 px-3 py-2 flex items-center justify-center gap-3">
          <button
            onClick={toggleCamera}
            className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
              isCameraOn 
                ? 'bg-green-500 hover:bg-green-600 text-white' 
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
          >
            📹 {isCameraOn ? 'ON' : 'OFF'}
          </button>
          
          <button
            onClick={toggleMic}
            className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
              isMicOn 
                ? 'bg-green-500 hover:bg-green-600 text-white' 
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
          >
            🎤 {isMicOn ? 'ON' : 'OFF'}
          </button>
          
          {/* Position Reset Button */}
          <button
            onClick={() => setVideoPosition({ x: window.innerWidth - 270, y: 100 })}
            className="px-2 py-1 rounded text-xs bg-gray-700 hover:bg-gray-600 text-white"
            title="Reset to Right Side"
          >
            ↗️
          </button>
        </div>
      </div>
    ) : (
      // Minimized Show Button Only
      <div className="bg-blue-600 rounded-lg shadow-2xl border-2 border-blue-500 p-3">
        <button
          onClick={toggleVideoVisibility}
          className="text-white hover:text-gray-200 font-bold text-sm flex items-center gap-2"
          title="Show Video"
        >
          📹 Show
          <span className="text-lg">➕</span>
        </button>
      </div>
    )}
  </div>
)}
```

## 🎯 How It Works:

### When Video is Visible (Default):
- **Full video window** with camera feed
- **➖ Hide button** in header (next to red dot)
- **All controls** visible (Camera ON/OFF, Mic ON/OFF, Reset)
- **Draggable** by header

### When Video is Hidden:
- **Small blue button** only: "📹 Show ➕"
- **Still draggable** - can move the show button anywhere
- **Video feed continues** in background (proctoring active)
- **One click** to show full window again

## 🎮 User Experience:

1. **Default**: Full video window in right side
2. **Click ➖**: Video hides, only "📹 Show ➕" button remains
3. **Click "📹 Show ➕"**: Full video window appears again
4. **Drag anywhere**: Both full window and show button are draggable
5. **Proctoring continues**: Camera/mic stay active even when hidden

## ✨ Benefits:

✅ **Maximum screen space** when hidden
✅ **Quick toggle** - one click hide/show
✅ **Proctoring continues** even when hidden
✅ **Still draggable** in both states
✅ **Clear visual indicators** (➖ to hide, ➕ to show)
✅ **Perfect for exam focus** - hide when answering, show when needed

## 🎯 Perfect for Students:

- **Hide during complex questions** for maximum focus
- **Show when needed** for proctoring compliance
- **Drag to optimal position** before hiding
- **One-click toggle** - super easy to use

This gives students complete control over their exam experience while maintaining proctoring integrity! 😊