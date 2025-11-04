import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Video } from 'lucide-react'; 

// Note: This component assumes the JitsiMeetExternalAPI script 
// (<script src='https://meet.jit.si/external_api.js'></script>) is loaded 
// globally in the surrounding HTML environment.

const JITSI_HOST = 'meet.jit.si';
const JITSI_CONTAINER_ID = 'jitsi-container';

const App = () => {
    const [currentTab, setCurrentTab] = useState('live');
    const [roomName, setRoomName] = useState('');
    const [roomInfo, setRoomInfo] = useState('');
    const jitsiApiRef = useRef(null); // Ref to hold the Jitsi API instance

    // Effect to initialize the room name on component mount
    useEffect(() => {
        // Generate a unique room name for easy starting
        if (!roomName) {
            setRoomName('LiveClass-' + Math.random().toString(36).substring(2, 8).toUpperCase());
        }
        setCurrentTab('live');
    }, []);

    // Cleanup effect to dispose of the Jitsi API when the component unmounts
    useEffect(() => {
        return () => {
            if (jitsiApiRef.current) {
                jitsiApiRef.current.dispose();
                jitsiApiRef.current = null;
            }
        };
    }, []);

    const showTab = (tabName) => {
        setCurrentTab(tabName);
    };

    const disposeMeeting = useCallback(() => {
        if (jitsiApiRef.current) {
            jitsiApiRef.current.dispose();
            jitsiApiRef.current = null;
            // Clear the container and reset the welcome screen manually
            const container = document.getElementById(JITSI_CONTAINER_ID);
            if (container) {
                container.innerHTML = `<div id="welcome-screen" class="w-full h-full flex flex-col items-center justify-center bg-gray-100 p-8">
                    <svg class="w-16 h-16 text-emerald-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                    <p class="text-xl text-gray-600">Enter a room name and click "Join/Start Class" to begin your live session.</p>
                </div>`;
            }
        }
    }, []);


    const startMeeting = () => {
        const name = roomName.trim();

        if (!name) {
            setRoomInfo("Please enter a valid room name.");
            return;
        }

        setRoomInfo(`Joining room: ${name}`);
        
        // 1. Dispose of existing API instance if running
        disposeMeeting();

        // 2. Jitsi Configuration
        const options = {
            roomName: name,
            parentNode: document.getElementById(JITSI_CONTAINER_ID),
            width: '100%',
            height: '100%',
            configOverwrite: {
                prejoinPageEnabled: false,
                enableClosePage: false,
                toolbarButtons: [
                    'microphone', 'camera', 'desktop', 'fullscreen',
                    'fodevices', 'hangup', 'chat', 'raisehand',
                    'tileview', 'etherpad', 'settings', 'shortcuts',
                    'closedcaptions', 'recording', 'livestreaming', // Recording enabled
                ],
            },
            interfaceConfigOverwrite: {
                DEFAULT_BACKGROUND: '#FFFFFF'
            }
        };

        // 3. Initialize the Jitsi Meet IFrame API
        if (typeof JitsiMeetExternalAPI === 'undefined') {
             setRoomInfo("Error: Jitsi Meet External API script not loaded. Check your index.html file.");
             return;
        }
        
        const api = new JitsiMeetExternalAPI(JITSI_HOST, options);
        jitsiApiRef.current = api;
        
        // Event Listeners
        api.addEventListener('readyToClose', () => {
            setRoomInfo("Meeting closed. Enter a new room name to start again.");
            disposeMeeting();
        });
    };
    
    // --- Render Helpers ---

    const renderWelcomeScreen = () => (
        <div id="welcome-screen" className="w-full h-full flex flex-col items-center justify-center bg-gray-100 p-8">
            <Video className="w-16 h-16 text-emerald-500 mb-4" />
            <p className="text-xl text-gray-600">Enter a room name and click "Join/Start Class" to begin your live session.</p>
        </div>
    );

    const renderLibraryView = () => (
        <div id="library-view" className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">Recorded & Uploaded Content</h2>
            
            <p className="text-gray-600 mb-6">
                Note: Jitsi recordings typically save to a configured storage service (like Dropbox or a Jibri server). This section simulates your cloud video library.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="video-list">
                {/* Mock Video Cards */}
                {[
                    { title: "Introduction to Calculus", date: "2025-10-20", type: "Recorded", color: "bg-red-500" },
                    { title: "Quarterly Project Review", date: "2025-11-01", type: "Uploaded", color: "bg-yellow-500" },
                    { title: "Stoichiometry Lab Demo", date: "2025-10-15", type: "Recorded", color: "bg-blue-500" },
                ].map((video, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-xl hover:shadow-lg transition duration-200 ease-in-out">
                        <div className={`h-32 ${video.color} bg-opacity-10 text-${video.color.split('-')[1]}-700 flex items-center justify-center rounded-md mb-3 text-sm font-medium`}>
                            VIDEO PLACEHOLDER ({video.type})
                        </div>
                        <h3 className="font-bold text-lg">{video.title}</h3>
                        <p className="text-sm text-gray-500">Recorded: {video.date}</p>
                        <button className="mt-2 w-full py-2 bg-indigo-500 text-white text-sm rounded-lg hover:bg-indigo-600 transition duration-150">
                            View/Download
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="p-4 md:p-8 bg-gray-50 min-h-screen font-sans">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <header className="text-center mb-8">
                    <h1 className="text-4xl font-extrabold text-gray-900">Digital Classroom Hub</h1>
                    <p className="text-gray-500 mt-2">Live Teaching & Video Management System</p>
                </header>

                {/* Tab Navigation */}
                <div className="flex border-b border-gray-200 mb-6">
                    <button 
                        className={`flex-1 py-3 text-lg font-medium text-gray-700 hover:text-emerald-600 transition duration-150 ease-in-out ${currentTab === 'live' ? 'border-b-3 border-emerald-500 text-emerald-600 font-bold' : 'border-b-2 border-transparent'}`} 
                        onClick={() => showTab('live')}
                    >
                        Live Class
                    </button>
                    <button 
                        className={`flex-1 py-3 text-lg font-medium text-gray-700 hover:text-emerald-600 transition duration-150 ease-in-out ${currentTab === 'library' ? 'border-b-3 border-emerald-500 text-emerald-600 font-bold' : 'border-b-2 border-transparent'}`} 
                        onClick={() => showTab('library')}
                    >
                        Video Library (Uploads/Recordings)
                    </button>
                </div>

                {/* Live Class View */}
                {currentTab === 'live' && (
                    <div id="live-view">
                        <div className="bg-white p-6 mb-8 rounded-xl shadow-lg">
                            <h2 className="text-2xl font-semibold mb-4 text-gray-800">Start a Live Session</h2>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <input
                                    type="text"
                                    id="room-name"
                                    className="flex-grow p-3 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                                    placeholder="Enter Class/Room Name (e.g., Math_101)"
                                    value={roomName}
                                    onChange={(e) => setRoomName(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') startMeeting(); }}
                                />
                                <button onClick={startMeeting} className="px-6 py-3 bg-emerald-500 text-white font-bold rounded-lg hover:bg-emerald-600 transition duration-150 shadow-md flex-shrink-0">
                                    Join/Start Class
                                </button>
                            </div>
                            <p className={`text-sm mt-3 ${roomInfo.includes('Error') ? 'text-red-500' : 'text-gray-500'}`}>
                                {roomInfo || "Generate a class name or enter your own."}
                            </p>
                        </div>
                        
                        {/* Jitsi Video Container */}
                        <div id={JITSI_CONTAINER_ID} className="w-full" style={{ height: '80vh', borderRadius: '0.75rem', overflow: 'hidden', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' }}>
                            {/* Render welcome screen if no Jitsi API is initialized */}
                            {!jitsiApiRef.current && renderWelcomeScreen()}
                        </div>
                    </div>
                )}

                {/* Video Library View */}
                {currentTab === 'library' && renderLibraryView()}
            </div>
        </div>
    );
};

export default App;
