import React, { useState, useEffect, useRef } from "react";
import { 
  Shield, 
  Phone, 
  MapPin, 
  Activity, 
  Mic, 
  Volume2, 
  VolumeX, 
  FileCode, 
  Users, 
  FolderTree, 
  Compass, 
  Award, 
  AlertTriangle, 
  Play, 
  Square, 
  UserCheck, 
  Wifi, 
  WifiOff, 
  FileText, 
  Menu, 
  ExternalLink,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Lock,
  ArrowRight,
  RefreshCw,
  Clock,
  Battery,
  AlertCircle,
  HelpCircle,
  Folder,
  CheckCircle,
  Send
} from "lucide-react";
import { FIRESTORE_SCHEMA, FLUTTER_PROJECT, LAUNCH_ROADMAP, DESIGN_SYSTEM } from "./docsData";
import { Language, SecurityLevel, LogEntry, FirstAidGuide, QuickContact, FolderNode } from "./types";

export default function App() {
  // Mobile Simulator state variables
  const [isAuthorized, setIsAuthorized] = useState<boolean>(true); // Start authorized for interactive ease
  const [currentAppScreen, setCurrentAppScreen] = useState<"home" | "guardian" | "emergency" | "fakecall" | "firstaid" | "gps">("home");
  const [locale, setLocale] = useState<Language>("English");
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [securityPhrase, setSecurityPhrase] = useState<string>("Tell mom about the blue notebook");
  const [safetyStatus, setSafetyStatus] = useState<SecurityLevel>("Safe");
  
  // Real-time logs for the Evidence Protection simulator
  const [evidenceLogs, setEvidenceLogs] = useState<LogEntry[]>([
    { id: "1", time: "22:19:33", type: "system", message: "Guardian AI System engine initialized." },
    { id: "2", time: "22:20:01", type: "status", message: "GPS Status: Flawless lock standard (3m precision)." },
  ]);

  // Voice activation text field to simulate spoken panic cue
  const [spokenInput, setSpokenInput] = useState<string>("");
  const [isClassifying, setIsClassifying] = useState<boolean>(false);
  const [lastClassifierResult, setLastClassifierResult] = useState<any>(null);

  // First Aid conversation states
  const [firstAidInput, setFirstAidInput] = useState<string>("Someone fainted and is unconscious");
  const [isLoadingFirstAid, setIsLoadingFirstAid] = useState<boolean>(false);
  const [firstAidResponse, setFirstAidResponse] = useState<FirstAidGuide | null>(null);

  // Audio speech synthesis reading trigger
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [audioFeedbackPhrase, setAudioFeedbackPhrase] = useState<string>("");

  // Guardian Walk settings
  const [safetyTimerSeconds, setSafetyTimerSeconds] = useState<number>(30);
  const [isWalkTimerActive, setIsWalkTimerActive] = useState<boolean>(false);
  
  // Emergency alarm settings
  const [emergencyCountdown, setEmergencyCountdown] = useState<number>(5);
  const [emergencyTimerId, setEmergencyTimerId] = useState<any>(null);

  // Left hand tab states
  const [activeTab, setActiveTab] = useState<"blueprint" | "directory" | "workflows" | "roadmap">("blueprint");
  
  // Flutter folder view controller
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    "guardian_ai_mobile": true,
    "lib": true,
    "presentation": true,
  });

  // GPS Simulation variables
  const [simulatedPathOffset, setSimulatedPathOffset] = useState<number>(0);
  const [userRouteCoords] = useState<{lat: number, lng: number}[]>([
    { lat: 12.9716, lng: 77.5946 },
    { lat: 12.9722, lng: 77.5952 },
    { lat: 12.9730, lng: 77.5959 },
    { lat: 12.9736, lng: 77.5968 },
    { lat: 12.9745, lng: 77.5975 },
    { lat: 12.9752, lng: 77.5985 }
  ]);

  // Web Speech recognition simulator helper
  const [isSpeechRecognitionActive, setIsSpeechRecognitionActive] = useState<boolean>(false);
  const [speechRecognitionError, setSpeechRecognitionError] = useState<string>("");

  // Voice commands suggestions quick click list
  const PANIC_SUGGESTIONS = [
    { text: "Help me, I am scared", lang: "English", display: "Help Me (English)" },
    { text: "Enikku danger aanu, help cheyyu", lang: "Malayalam", display: "അപകടത്തിലാണ് (Malayalam)" },
    { text: "Mujhe bachao, main khatre mein hoon", lang: "Hindi", display: "बचाओ मुझे (Hindi)" },
    { text: "Enakku bayama irukku, udhavi sei", lang: "Tamil", display: "உதவி செய் (Tamil)" },
    { text: "Tell mom about the blue notebook.", lang: "English", display: "Notebook (Secret Phrase Trigger)" },
    { text: "Get me out of this boring meeting", lang: "English", display: "Get Me Out (Escape Trigger)" },
    { text: "Walk with me", lang: "English", display: "Walk with me (Guardian)" },
  ];

  // Contacts
  const emergencyContacts: QuickContact[] = [
    { id: "c1", name: "Anjali Krishna (Mom)", relation: "Mother", phone: "+91 94472 12345", status: "Online" },
    { id: "c2", name: "Rahul Dev (Dad)", relation: "Father", phone: "+91 98950 54321", status: "In Call" },
    { id: "c3", name: "Deepak TK (Partner)", relation: "Guardian", phone: "+91 96112 00998", status: "Online" }
  ];

  // Speech helper: speaks text using browser Speech Synthesis
  const speakAloud = (text: string) => {
    if (!text) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      // Attempt to pick a generic comforting voice or standard language
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error("Speech Synthesis failed:", e);
    }
  };

  const stopSpeaking = () => {
    try {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } catch (e) {}
  };

  // Add a nice, formatted log to the Evidence Protection Panel
  const addLog = (type: "status" | "audio" | "danger" | "action" | "system", message: string) => {
    const timeStr = new Date().toLocaleTimeString();
    setEvidenceLogs(prev => [
      { id: Date.now().toString(), time: timeStr, type, message },
      ...prev.slice(0, 50)
    ]);
  };

  // Run Safety Check-in timer for Guardian Mode simulation
  useEffect(() => {
    let interval: any = null;
    if (isWalkTimerActive && currentAppScreen === "guardian" && safetyTimerSeconds > 0) {
      interval = setInterval(() => {
        setSafetyTimerSeconds(prev => {
          if (prev <= 1) {
            // Timer finished, escalate to emergency countdown automatically
            triggerEmergencyDispatch("Guardian Screen timer elapsed without verification PIN.");
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWalkTimerActive, currentAppScreen, safetyTimerSeconds]);

  // Run Countdown timer for Emergency countdown screen
  useEffect(() => {
    let countdownInterval: any = null;
    if (currentAppScreen === "emergency" && emergencyCountdown > 0) {
      countdownInterval = setInterval(() => {
        setEmergencyCountdown(prev => {
          if (prev <= 1) {
            // Alarm complete! Trigger live GPS tracking and full rescue deployment
            addLog("danger", "SOS Countdown Complete. Primary cellular and SMS dispatch packets forwarded containing precision GPS index.");
            addLog("status", "Location streaming active. Nearby responder cells alerted.");
            setCurrentAppScreen("gps");
            clearInterval(countdownInterval);
            return 5;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(countdownInterval);
  }, [currentAppScreen, emergencyCountdown]);

  // Simulate slight coordinate changes over time for breadcrumb mapping
  useEffect(() => {
    let mappedTimer: any = null;
    if (currentAppScreen === "gps" || currentAppScreen === "guardian") {
      mappedTimer = setInterval(() => {
        setSimulatedPathOffset(prev => (prev + 1) % userRouteCoords.length);
        addLog("status", `Telemetry frame generated. GPS coordinate: ${(userRouteCoords[simulatedPathOffset]?.lat || 12.9716).toFixed(5)}, ${(userRouteCoords[simulatedPathOffset]?.lng || 77.5946).toFixed(5)}. Battery 87%.`);
      }, 7000);
    }
    return () => clearInterval(mappedTimer);
  }, [currentAppScreen, simulatedPathOffset]);

  // Main system voice command processor - connects to REAL server-side Gemini API
  const handleVoiceCommandSubmit = async (queryTextToUse?: string) => {
    const query = queryTextToUse || spokenInput;
    if (!query.trim()) return;

    setIsClassifying(true);
    addLog("system", `Analyzing audio stream transcript: "${query}" (Preferred Language: ${locale})`);

    // Basic local client check-in before hitting API for instant responsiveness
    if (query.toLowerCase().trim() === securityPhrase.toLowerCase().trim()) {
      addLog("danger", `SECRET CODEWORD DETECTED. Silently starting Emergency recording pipelines...`);
      triggerEmergencyDispatch("Secret phrase verbal bypass: " + query);
      setIsClassifying(false);
      setSpokenInput("");
      return;
    }

    try {
      const response = await fetch("/api/guardian/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voiceQuery: query, language: locale }),
      });
      const data = await response.json();

      setLastClassifierResult(data);
      setSafetyStatus(data.classification);
      addLog("status", `AI Classifier response: Safety level classified as [${data.classification}].`);
      
      if (data.reply) {
        speakAloud(data.reply);
      }

      // Check actions
      if (data.isSecretCodeMatched || data.classification === "Emergency") {
        addLog("danger", `Initiating critical alarm. Reason: AI detected severe immediate distress context.`);
        triggerEmergencyDispatch(`Declamatory panic cue: ${query} -> AI classified as Emergency`);
      } else if (data.isFakeCallTriggered) {
        addLog("action", `AI processed escape mode request. Loading synthetic incoming call screen.`);
        setCurrentAppScreen("fakecall");
      } else if (query.toLowerCase().includes("walk with me") || query.toLowerCase().includes("stay with me")) {
        addLog("status", `Activating Guardian Mode. Microphones active, gps streaming, check-in intervals synced.`);
        setCurrentAppScreen("guardian");
        setSafetyTimerSeconds(30);
        setIsWalkTimerActive(true);
      } else if (data.classification === "High Risk" || data.classification === "Concerned") {
        addLog("action", `System modified state to [${data.classification}]. Launching backup audio storage tape.`);
      }

    } catch (err: any) {
      console.error("Error calling query classification endpoint:", err);
      // Failover fallback local trigger
      addLog("system", "WAN connection query failed. Swapping instantly to edge-rules safety classifier.");
      const queryLower = query.toLowerCase();
      if (queryLower.includes("help") || queryLower.includes("danger") || queryLower.includes("sos")) {
        triggerEmergencyDispatch("Edge-rule trigger: Help/Danger keyword found.");
      }
    } finally {
      setIsClassifying(false);
      setSpokenInput("");
    }
  };

  // First Aid guide fetcher - connects to server-side Gemini API
  const handleFetchFirstAid = async (customQuery?: string) => {
    const activeQuery = customQuery || firstAidInput;
    if (!activeQuery.trim()) return;

    setIsLoadingFirstAid(true);
    addLog("system", `Requesting step-by-step emergency first-aid guidelines for: "${activeQuery}"`);
    
    try {
      const response = await fetch("/api/guardian/firstaid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: activeQuery, language: locale }),
      });
      const data = await response.json();
      setFirstAidResponse(data);
      
      if (data.vocalReadout) {
        speakAloud(data.vocalReadout);
        setAudioFeedbackPhrase(data.vocalReadout);
      }
      
      addLog("status", `Received first-aid guidelines (Emergency Recommended: ${data.emergencyRecommended ? 'YES' : 'NO'})`);
    } catch (err) {
      console.error("Error loading first aid:", err);
      addLog("system", "Failed to compile live first aid response. Generating edge guidelines.");
    } finally {
      setIsLoadingFirstAid(false);
    }
  };

  // Immediate Emergency triggers
  const triggerEmergencyDispatch = (reason: string) => {
    setSafetyStatus("Emergency");
    setEmergencyCountdown(5);
    setCurrentAppScreen("emergency");
    addLog("danger", `CRITICAL ALARM DEPLOYED. Origin: ${reason}`);
    addLog("audio", "Secure record buffer enabled. Saving compressed ambient audio context locally.");
  };

  const cancelEmergencyDispatch = () => {
    setSafetyStatus("Safe");
    setCurrentAppScreen("home");
    addLog("status", "Emergency alarm canceled. Secure code PIN matches.");
    stopSpeaking();
  };

  // Speech recognition API simulator
  const startRealSpeechRecognition = () => {
    setSpeechRecognitionError("");
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechRecognitionError("Web Speech API is not supported in this browser environment. Please select a quick command below.");
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = locale === "Malayalam" ? "ml-IN" : locale === "Hindi" ? "hi-IN" : locale === "Tamil" ? "ta-IN" : "en-US";

      rec.onstart = () => {
        setIsSpeechRecognitionActive(true);
        addLog("system", `Device microphone listening for active triggers (Locale: ${locale})...`);
      };

      rec.onresult = (event: any) => {
        const transcriptText = event.results[0][0].transcript;
        setSpokenInput(transcriptText);
        addLog("system", `Speech Captured: "${transcriptText}"`);
        handleVoiceCommandSubmit(transcriptText);
      };

      rec.onerror = (e: any) => {
        setIsSpeechRecognitionActive(false);
        setSpeechRecognitionError(`Microphone audio stream error: ${e.error}`);
        addLog("system", `Speech Recognition Error: ${e.error}`);
      };

      rec.onend = () => {
        setIsSpeechRecognitionActive(false);
      };

      rec.start();
    } catch (e: any) {
      setSpeechRecognitionError("Error initializing system microphone block.");
      setIsSpeechRecognitionActive(false);
    }
  };

  // Dynamic tree renderer for Flutter folders
  const toggleFolder = (name: string) => {
    setExpandedFolders(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const renderFolderTree = (node: FolderNode, depth: number = 0) => {
    const isExpanded = expandedFolders[node.name];
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node.name} className="select-none font-mono text-sm leading-relaxed" style={{ paddingLeft: `${depth * 14}px` }}>
        <div 
          onClick={() => hasChildren && toggleFolder(node.name)}
          className={`flex items-center gap-1.5 py-1 px-2 rounded-md transition-colors cursor-pointer ${
            hasChildren ? "hover:bg-slate-800 text-slate-100" : "text-slate-400 font-normal"
          }`}
        >
          {node.type === "folder" ? (
            <>
              <Folder size={14} className={isExpanded ? "text-orange-400" : "text-amber-500"} />
              <span className="font-semibold text-slate-200">{node.name}/</span>
              {hasChildren && <span className="text-[10px] text-slate-500">{isExpanded ? "Collapse" : "Expand"}</span>}
            </>
          ) : (
            <>
              <FileCode size={14} className="text-emerald-400" />
              <span className="text-slate-300">{node.name}</span>
            </>
          )}
          {node.explanation && (
            <span className="text-[11px] text-slate-500 ml-2 hidden md:inline truncate italic">
              — {node.explanation}
            </span>
          )}
        </div>
        
        {hasChildren && isExpanded && (
          <div className="border-l border-slate-700/60 ml-3.5 pl-1.5 transition-all">
            {node.children!.map(child => renderFolderTree(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans transition-all selection:bg-rose-500 selection:text-white">
      
      {/* Top Professional Header */}
      <header className="border-b border-slate-900 bg-slate-900/40 backdrop-blur-md sticky top-0 z-30 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 text-rose-500 rounded-xl shadow-lg ring-4 ring-rose-500/5 animate-pulse">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white">Guardian AI</h1>
              <span className="text-[9px] uppercase tracking-wider font-extrabold bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full">
                Production-Ready Spec
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Interactive Architecture Blueprint & Fully Functional Voice Triage Sandbox</p>
          </div>
        </div>

        {/* Global Blueprint Configurations */}
        <div className="flex flex-wrap items-center gap-3.5 bg-slate-900/90 py-1.5 px-3 rounded-xl border border-slate-850 text-xs shadow-inner">
          <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
            <span className="text-slate-500">Language:</span>
            <select 
              value={locale} 
              onChange={(e) => {
                setLocale(e.target.value as Language);
                addLog("system", `Preferred mobile synthesis language switched to ${e.target.value}.`);
              }}
              className="bg-transparent text-white focus:outline-none cursor-pointer font-semibold"
            >
              <option value="English">English</option>
              <option value="Malayalam">Malayalam (മലയാളം)</option>
              <option value="Hindi">Hindi (हिन्दी)</option>
              <option value="Tamil">Tamil (தமிழ்)</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
            <span className="text-slate-500">WAN Link:</span>
            <button 
              onClick={() => {
                setIsOnline(!isOnline);
                addLog("system", `WAN network state changed to: ${!isOnline ? "Offline (Cellular Fallback enabled)" : "Online (Active Gemini link)"}`);
              }} 
              className={`flex items-center gap-1 font-semibold focus:outline-none transition-colors ${isOnline ? "text-emerald-400" : "text-orange-400"}`}
            >
              {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
              {isOnline ? "Online" : "Offline (SMS Mode)"}
            </button>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-slate-500">Security Phrase:</span>
            <input 
              type="text" 
              value={securityPhrase}
              onChange={(e) => setSecurityPhrase(e.target.value)}
              placeholder="Custom bypass code"
              className="bg-slate-950 border border-slate-800 text-[11px] rounded text-slate-300 px-2 py-0.5 focus:outline-none focus:border-rose-500 w-44 font-mono font-medium"
            />
          </div>
        </div>
      </header>

      {/* Main Content Areas split horizontally */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Hand: Tab-Based Product Blueprints (7 cols) */}
        <div className="lg:col-span-7 flex flex-col bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden shadow-2xl">
          
          {/* Navigation for tab suite */}
          <div className="flex border-b border-slate-900 bg-slate-900/40 p-2 gap-1 overflow-x-auto">
            <button
              onClick={() => setActiveTab("blueprint")}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0 transition-all ${
                activeTab === "blueprint" 
                  ? "bg-slate-800 text-white shadow" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/30"
              }`}
            >
              <FileText size={14} className="text-blue-400" />
              Database Schema & APIs
            </button>
            <button
              onClick={() => setActiveTab("directory")}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0 transition-all ${
                activeTab === "directory" 
                  ? "bg-slate-800 text-white shadow" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/30"
              }`}
            >
              <FolderTree size={14} className="text-emerald-400" />
              Flutter Clean Code Tree
            </button>
            <button
              onClick={() => setActiveTab("workflows")}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0 transition-all ${
                activeTab === "workflows" 
                  ? "bg-slate-800 text-white shadow" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/30"
              }`}
            >
              <Compass size={14} className="text-orange-400" />
              Emergency Workflows
            </button>
            <button
              onClick={() => setActiveTab("roadmap")}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0 transition-all ${
                activeTab === "roadmap" 
                  ? "bg-slate-800 text-white shadow" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/30"
              }`}
            >
              <Award size={14} className="text-pink-400" />
              Development Launch Plan
            </button>
          </div>

          {/* Active Tab Panel */}
          <div className="p-5 flex-1 overflow-y-auto block max-h-[760px] custom-scroll-area">
            
            {/* TAB 1: DATABASE SCHEMA & API SPEC */}
            {activeTab === "blueprint" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <span className="p-1.5 bg-blue-500/15 rounded-lg text-blue-400"><Lock size={15}/></span>
                    Cloud Firestore Production Schema Design
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-xl">
                    Structured collections with strict authorization policies. Modeled specifically to guarantee transaction durability and record immutability.
                  </p>
                </div>

                <div className="space-y-4">
                  {FIRESTORE_SCHEMA.map(col => (
                    <div key={col.name} className="bg-slate-900/60 border border-slate-850 rounded-xl overflow-hidden shadow-md">
                      <div className="bg-slate-900 px-4 py-2.5 flex justify-between items-center border-b border-slate-850">
                        <span className="font-mono text-xs font-bold text-blue-300">collection: "{col.name}"</span>
                        <span className="text-[10px] py-0.5 px-1.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">Durable storage</span>
                      </div>
                      <div className="p-3.5 space-y-3">
                        <p className="text-xs text-slate-300">{col.description}</p>
                        <div className="overflow-x-auto">
                          <table className="w-full text-[11px] font-mono text-left text-slate-400 border-collapse">
                            <thead>
                              <tr className="border-b border-slate-800 text-slate-300 text-left bg-slate-950/40">
                                <th className="p-2 w-1/3">Field Name</th>
                                <th className="p-2 w-1/4">Data Type</th>
                                <th className="p-2">Description / Domain Specs</th>
                                <th className="p-2 text-right">Req</th>
                              </tr>
                            </thead>
                            <tbody>
                              {col.fields.map(field => (
                                <tr key={field.name} className="border-b border-slate-850/60 hover:bg-slate-900/40 transition">
                                  <td className="p-2 text-white font-medium">{field.name}</td>
                                  <td className="p-2 text-blue-400">{field.type}</td>
                                  <td className="p-2 text-slate-400 normal-case">{field.description}</td>
                                  <td className="p-2 text-right">{field.required ? (
                                    <span className="text-red-500 text-xs">●</span>
                                  ) : (
                                    <span className="text-slate-600">-</span>
                                  )}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* API Specs section */}
                <div className="pt-4 border-t border-slate-900">
                  <h3 className="text-sm font-bold text-slate-200 mb-2 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    API Architecture Endpoint Index
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    <div className="bg-slate-900/30 p-3 rounded-xl border border-slate-850">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded">POST</span>
                        <span className="font-mono text-xs text-slate-300">/api/guardian/classify</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-2">
                        Proxies the audio transcript output to server-initialized Gemini 3.5-flash for real-time risk classification and soothing response vocal synthesis. Safe by default.
                      </p>
                    </div>

                    <div className="bg-slate-900/30 p-3 rounded-xl border border-slate-850">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded">POST</span>
                        <span className="font-mono text-xs text-slate-300">/api/guardian/firstaid</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-2">
                        Translates symptoms immediately into clear, urgent, step-by-step checklists read aloud using standard TTS. Safeguards panic metrics automatically.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: EXPLORABLE FLUTTER CODE DIRECTORY */}
            {activeTab === "directory" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
                    <FolderTree size={16} className="text-emerald-400" />
                    Flutter Production Architecture Layout
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Explore our professional **Clean Architecture & BLoC** directory layout. Click folders to open or close, demonstrating state pattern segregation perfect for Flutter.
                  </p>
                </div>

                <div className="bg-slate-900/80 border border-slate-850 rounded-2xl p-4 shadow-inner max-h-[500px] overflow-y-auto">
                  <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-800 text-xs text-slate-400">
                    <Activity size={12} className="text-emerald-500" />
                    <span>Project Package: Pubspec config matched.</span>
                  </div>
                  {renderFolderTree(FLUTTER_PROJECT)}
                </div>

                <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850 space-y-2">
                  <span className="text-xs font-bold text-slate-300">Implementation Highlights:</span>
                  <ul className="list-disc pl-4 text-xs text-slate-400 space-y-1">
                    <li><strong className="text-slate-200">State Management:</strong> Governed cleanly via <code className="text-emerald-400">flutter_bloc</code> to guarantee robust recovery logic on network interruption.</li>
                    <li><strong className="text-slate-200">Native Bridges:</strong> Custom platform channels lock microphone threads on Android and bypass DND silences on iOS for critical alerts.</li>
                    <li><strong className="text-slate-200">Edge Parsing:</strong> Micro-expression regex matches emergency phrases offline immediately using locally stored databases.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 3: WORKFLOWS AND TRANSITIONS */}
            {activeTab === "workflows" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
                    <Compass size={16} className="text-orange-400" />
                    Guardian Safe-to-Rescue State Mechanics
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    System reactions and network routings depending on voice classification outputs and internet connectivity.
                  </p>
                </div>

                {/* State diagram canvas simulation */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  
                  {/* State 1: Safe */}
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/20 text-center relative hover:scale-[1.02] transition pointer-events-none">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">STATE 01</span>
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 flex items-center justify-center mx-auto my-2.5">
                      <CheckCircle size={18} />
                    </div>
                    <span className="text-xs font-bold text-emerald-400 block">SAFE</span>
                    <span className="text-[10px] text-slate-500 mt-1 block">Local Mic listening, waiting for trigger code</span>
                  </div>

                  {/* State 2: Concerned */}
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/20 text-center relative hover:scale-[1.02] transition pointer-events-none">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">STATE 02</span>
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto my-2.5">
                      <Mic size={18} />
                    </div>
                    <span className="text-xs font-bold text-blue-400 block">CONCERNED</span>
                    <span className="text-[10px] text-slate-500 mt-1 block">Guardian timer active. GPS stream frequency steps up.</span>
                  </div>

                  {/* State 3: High Risk */}
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/20 text-center relative hover:scale-[1.02] transition pointer-events-none">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">STATE 03</span>
                    <div className="w-10 h-10 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 flex items-center justify-center mx-auto my-2.5">
                      <AlertTriangle size={18} />
                    </div>
                    <span className="text-xs font-bold text-orange-400 block">HIGH RISK</span>
                    <span className="text-[10px] text-slate-500 mt-1 block">Simultaneous audio recording, secure server stream.</span>
                  </div>

                  {/* State 4: Emergency */}
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/20 text-center relative hover:scale-[1.02] transition pointer-events-none">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">STATE 04</span>
                    <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/30 text-red-500 flex items-center justify-center mx-auto my-2.5">
                      <Phone size={18} />
                    </div>
                    <span className="text-xs font-bold text-red-400 block">EMERGENCY</span>
                    <span className="text-[10px] text-slate-500 mt-1 block">Cellular SMS dispatch fires, emergency center alerts.</span>
                  </div>

                </div>

                {/* Workflow sequence list */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-850 space-y-3">
                  <h4 className="text-xs font-bold text-slate-200">Emergency Trigger Workflow Timeline (Sequential Actions)</h4>
                  
                  <div className="relative border-l-2 border-slate-800 ml-2.5 pl-4 space-y-4">
                    <div className="relative">
                      <div className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-red-500 ring-4 ring-red-500/10"></div>
                      <span className="text-[11px] font-mono text-rose-400 font-semibold uppercase">Instant Trigger Action:</span>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Voice capture matching security phrase or AI panic classification immediately deploys 5-second countdown override overlay with safety siren check-in.
                      </p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-orange-500"></div>
                      <span className="text-[11px] font-mono text-orange-400 font-semibold uppercase">Evidence Safety Block:</span>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Continuous background tape initialized. High performance WAV PCM audio stored in immutable client SQLite blocks; prepped for dual dispatch stream.
                      </p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-indigo-500"></div>
                      <span className="text-[11px] font-mono text-indigo-400 font-semibold uppercase">Alert Dispatch Dispatcher:</span>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Sends critical location reports to Firebase Cloud Messaging (FCM), notifying registered emergency contacts instantly bypasses standard volume controls (iOS critical alarm channels).
                      </p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-emerald-500"></div>
                      <span className="text-[11px] font-mono text-emerald-400 font-semibold uppercase">WAN Outage Safety:</span>
                      <p className="text-xs text-slate-300 mt-0.5">
                        If mobile WAN signal fails completely, local state machine bypasses Firebase, serializing GPS coordinates into emergency cellular protocols and executing cellular SOS SMS directly.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: PRODUCTION LAUNCH ROADMAP */}
            {activeTab === "roadmap" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
                    <Award size={16} className="text-pink-400" />
                    Production-Ready Launch & Design Specifications
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 animate-fadeIn">
                    Comprehensive checklist sequence spanning initial build to full multi-language app-store dispatch certification.
                  </p>
                </div>

                {/* Launch plan steps */}
                <div className="space-y-3.5">
                  {LAUNCH_ROADMAP.map((step, idx) => (
                    <div key={idx} className="bg-slate-900/55 border border-slate-850 p-4 rounded-xl space-y-2 hover:border-slate-800 transition">
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-[10px] font-bold text-pink-400 bg-pink-500/10 border border-pink-500/20 px-2 py-0.5 rounded-full uppercase tracking-wide">
                          {step.phase}
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono">Month T+{idx * 2 + 1}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-100">{step.title}</h4>
                      <ul className="space-y-1">
                        {step.deliverables.map((item, dIdx) => (
                          <li key={dIdx} className="text-xs text-slate-400 flex items-start gap-1.5">
                            <span className="text-pink-500 mt-1">✓</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Mobile design system references */}
                <div className="border-t border-slate-900 pt-5 space-y-4">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest text-slate-400">Accessibility Palette & Display Metrics</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {DESIGN_SYSTEM.colors.map(col => (
                      <div key={col.name} className="p-3 bg-slate-900/30 rounded-xl border border-slate-850 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg shrink-0 border border-slate-800" style={{ backgroundColor: col.hex }}></div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-slate-200 block truncate">{col.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{col.hex}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-slate-950/40 border border-slate-900 p-3.5 rounded-xl space-y-2">
                    <span className="text-xs font-bold text-slate-300">UX Legibility & Accessibility Benchmarks:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] text-slate-400 font-mono">
                      <div className="p-2 border border-slate-850/60 rounded bg-slate-950/20">
                        <span className="text-slate-500 block">Tap Sizing</span>
                        <span className="text-white font-bold">{DESIGN_SYSTEM.accessibility[0].value}</span>
                      </div>
                      <div className="p-2 border border-slate-850/60 rounded bg-slate-950/20">
                        <span className="text-slate-500 block">AA/AAA Contrast</span>
                        <span className="text-emerald-400 font-bold">{DESIGN_SYSTEM.accessibility[1].value}</span>
                      </div>
                      <div className="p-2 border border-slate-850/60 rounded bg-slate-950/20">
                        <span className="text-slate-500 block">Feedback Channel</span>
                        <span className="text-rose-400 font-bold">Independent Vibration</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Secure Evidence Protection Panel Footer */}
          <div className="border-t border-slate-900 bg-slate-905 p-4 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                Evidence Protection Console Stream (Simulated Device Audit Record)
              </span>
              <button 
                onClick={() => setEvidenceLogs([{ id: "1", time: new Date().toLocaleTimeString(), type: "system", message: "Log streams purged and recycled." }])}
                className="text-[10px] text-slate-500 hover:text-slate-300 flex items-center gap-1 transition"
              >
                <RefreshCw size={10} />
                Clear System Audits
              </button>
            </div>
            
            <div className="bg-slate-950/90 border border-slate-850 rounded-xl p-3 font-mono text-[10px] h-32 overflow-y-auto space-y-1 text-slate-400 custom-scroll-area shadow-inner">
              {evidenceLogs.map(log => {
                let badgeColor = "text-slate-500";
                if (log.type === "danger") badgeColor = "text-red-400 font-bold";
                if (log.type === "audio") badgeColor = "text-violet-400";
                if (log.type === "status") badgeColor = "text-emerald-400";
                if (log.type === "action") badgeColor = "text-yellow-400";

                return (
                  <div key={log.id} className="flex gap-2 leading-relaxed hover:bg-slate-900/60 py-0.5 rounded px-1 transition-colors">
                    <span className="text-slate-600">[{log.time}]</span>
                    <span className={`uppercase font-bold shrink-0 ${badgeColor}`}>{log.type}</span>
                    <span className="text-slate-300 break-words flex-1 text-[11px]">— {log.message}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Hand: Fully Functional Phone Simulator Frame (5 cols) */}
        <div className="lg:col-span-12 xl:col-span-5 lg:col-start-8 flex flex-col items-center select-none">
          
          {/* Smart Phone Case Wrapper */}
          <div className="w-[335px] min-h-[720px] bg-slate-900 border-[7px] border-slate-950 rounded-[48px] shadow-2xl relative overflow-hidden flex flex-col outline outline-4 outline-slate-850 outline-offset-1 shrink-0">
            
            {/* Top Phone Notch / Dynamic Island */}
            <div className="absolute top-0 inset-x-0 h-7 bg-slate-900 flex justify-center items-center z-40 pointer-events-none">
              <div className="w-24 h-4 bg-slate-950 rounded-full flex justify-between items-center px-3.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600/50"></span>
                <span className="w-1 h-1 rounded-full bg-slate-800"></span>
              </div>
            </div>

            {/* Simulated Phone Status Bar */}
            <div className="h-10 bg-slate-900 text-slate-300 text-[10px] font-medium flex justify-between items-end px-6 pb-1.5 z-40 pointer-events-none">
              <span className="font-mono">10:52 AM</span>
              <div className="flex items-center gap-1.5 text-[9px] font-bold">
                <span className="text-emerald-400">5G</span>
                <Battery size={11} className="text-slate-300" />
                <span>87%</span>
              </div>
            </div>

            {/* SCREEN CONTAINER */}
            <div className={`flex-1 relative flex flex-col transition-all ${
              currentAppScreen === "emergency" ? "bg-red-950" : "bg-white text-slate-900"
            }`}>

              {/* SIMULATED FIREBASE GOOGLE SIGN IN SPLASH GATEWAY */}
              {!isAuthorized ? (
                <div className="flex-1 flex flex-col justify-between p-6 bg-slate-950 text-white relative">
                  <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6">
                    <div className="w-20 h-20 bg-rose-500/10 border-2 border-rose-500/30 text-rose-500 flex items-center justify-center rounded-3xl ring-8 ring-rose-500/5 animate-pulse">
                      <Shield size={40} />
                    </div>
                    <div>
                      <h2 className="text-xl font-black tracking-tight">GUARDIAN AI</h2>
                      <p className="text-xs text-slate-400 mt-1 max-w-[200px] mx-auto">Instant Voice Triage Safety Assistant</p>
                    </div>

                    <div className="border border-slate-900 bg-slate-900/40 p-3 rounded-2xl text-[10px] text-slate-400 max-w-xs leading-relaxed space-y-1 font-mono text-left">
                      <span className="text-slate-300 block font-bold uppercase tracking-wider">PREVIEW COMPLIANCE LOG:</span>
                      <span>● Authorized sandbox access.</span>
                      <span>● Firebase Auth integration simulated.</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      setIsAuthorized(true);
                      addLog("system", "Google Firebase authentication simulated successfully. User UID generated: auth_sim_8923");
                    }}
                    className="w-full bg-white text-slate-950 hover:bg-slate-200 transition py-3 px-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 shadow"
                  >
                    <svg className="w-4 h-4 text-slate-950" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.7 0 3.3.6 4.5 1.8l2.42-2.42C17.347 1.637 14.935 1 12.24 1c-5.52 0-10 4.48-10 10s4.48 10 10 10c5.54 0 9.76-3.76 9.76-9.715c0-.7-.07-1.35-.2-1.996z"/>
                    </svg>
                    Secure Sign-In with Google
                  </button>
                </div>
              ) : (
                
                // MAIN EMBEDDED PHONE APPLICATION CONTENT (IF PRE-AUTHORIZED)
                <div className="flex-1 flex flex-col">
                  
                  {/* APP TITLE BAR / EMERGENCY FLOATING HEADER */}
                  <div className={`pt-2 px-4 pb-2.5 border-b flex justify-between items-center transition-colors ${
                    currentAppScreen === "emergency" 
                      ? "bg-red-950 border-red-900 text-white" 
                      : "bg-slate-50 border-slate-100 text-slate-900"
                  }`}>
                    <div className="flex items-center gap-1.5 focus:outline-none">
                      <Shield className={`w-4 h-4 ${currentAppScreen === "emergency" ? "text-white" : "text-rose-500"}`} />
                      <span className="text-xs font-black tracking-wider uppercase font-sans">Guardian AI</span>
                    </div>

                    {/* Safety visual tags */}
                    <div className="flex items-center gap-1">
                      <span className={`w-1.5 h-1.5 rounded-full inline-block ${isOnline ? "bg-emerald-400" : "bg-orange-400"} animate-pulse`}></span>
                      <span className={`text-[9px] font-bold uppercase tracking-wider ${
                        currentAppScreen === "emergency" ? "text-red-300" : "text-slate-500"
                      }`}>
                        {safetyStatus} • {locale.slice(0, 3)}
                      </span>
                    </div>
                  </div>

                  {/* ACTIVE SCREEN INTERACTION CORE */}
                  <div className="flex-1 flex flex-col p-4 overflow-y-auto select-none relative custom-scroll-area">
                    
                    {/* SCREEN 1: DASHBOARD (HOME SCREEN) */}
                    {currentAppScreen === "home" && (
                      <div className="flex-1 flex flex-col space-y-4">
                        
                        {/* Centered Large Pulsating SOS Trigger Button */}
                        <div className="flex-1 flex flex-col justify-center items-center py-4">
                          <button 
                            id="mobile_sos_button"
                            onClick={() => triggerEmergencyDispatch("SOS touch trigger centerpiece")}
                            className="w-32 h-32 rounded-full col-span-1 border-[6px] border-red-500/20 bg-gradient-to-br from-red-500 to-rose-600 hover:scale-105 active:scale-95 transition-all text-white flex flex-col items-center justify-center relative shadow-xl shadow-red-500/20 group cursor-pointer"
                          >
                            <span className="w-full absolute inset-0 rounded-full bg-red-500 animate-ping opacity-25 pointer-events-none"></span>
                            <span className="text-2xl font-black tracking-wider font-sans leading-none">SOS</span>
                            <span className="text-[9px] font-extrabold uppercase mt-1 opacity-90 tracking-widest text-white/95">ALERT NOW</span>
                          </button>
                          <span className="text-[10px] text-slate-500 font-extrabold tracking-wider uppercase mt-4 block text-center animate-pulse">
                            Tap Centerpiece or Speak to Activate
                          </span>
                        </div>

                        {/* Quick preset trigger prompts carousel */}
                        <div className="space-y-1.5 bg-slate-50 p-2 text-slate-900 border border-slate-100 rounded-2xl shadow-inner">
                          <span className="text-[10px] font-black text-slate-400 block tracking-wider uppercase px-1">
                            Simulated Voice Prompts (Click to Say)
                          </span>
                          <div className="flex gap-1.5 overflow-x-auto py-1 scrollbar-none custom-scroll-area">
                            {PANIC_SUGGESTIONS.map((suggestion, sIdx) => (
                              <button
                                key={sIdx}
                                onClick={() => {
                                  setSpokenInput(suggestion.text);
                                  handleVoiceCommandSubmit(suggestion.text);
                                }}
                                className="bg-white border border-slate-100 hover:border-slate-300 text-[10px] font-semibold py-1.5 px-2.5 rounded-xl shadow-xs transition shrink-0 hover:bg-slate-50 active:bg-slate-100 text-slate-700 cursor-pointer"
                              >
                                {suggestion.display}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Safety Status card (Static state indicators) */}
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 grid grid-cols-2 gap-2 text-[10px] text-slate-700">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0"></span>
                            <span>GPS: <strong className="text-slate-950 font-bold uppercase">Active</strong></span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0 animate-pulse"></span>
                            <span>Mic: <strong className="text-slate-950 font-bold uppercase">Streaming</strong></span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0"></span>
                            <span>Auth: <strong className="text-slate-950 font-bold uppercase">Verified</strong></span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0"></span>
                            <span>Guardians: <strong className="text-slate-950 font-bold uppercase">3 Ready</strong></span>
                          </div>
                        </div>

                        {/* Navigation controls array of secondary mobile viewports */}
                        <div className="grid grid-cols-2 gap-2">
                          <button 
                            onClick={() => {
                              setCurrentAppScreen("guardian");
                              addLog("action", "Home Navigation: Opened Guardian Walk mode screen.");
                            }}
                            className="bg-slate-900 text-white font-bold py-2.5 px-3 rounded-xl flex items-center justify-between text-left text-[11px] transition-all hover:bg-slate-800 shadow cursor-pointer"
                          >
                            <span className="leading-tight block">
                              <span className="text-[8px] uppercase tracking-wider block opacity-65 font-medium">Guardian Mode</span>
                              Walk With Me
                            </span>
                            <ChevronRight size={14} className="text-orange-400" />
                          </button>

                          <button 
                            onClick={() => {
                              setCurrentAppScreen("gps");
                              addLog("action", "Home Navigation: Loaded Live Map coordination streams.");
                            }}
                            className="bg-slate-50 border border-slate-100 text-slate-800 font-bold py-2.5 px-3 rounded-xl flex items-center justify-between text-left text-[11px] transition-all hover:bg-slate-100 shadow-sm cursor-pointer"
                          >
                            <span className="leading-tight block">
                              <span className="text-[8px] uppercase tracking-wider block text-slate-500 font-medium">Coordinate Link</span>
                              Map Stream
                            </span>
                            <MapPin size={13} className="text-emerald-500" />
                          </button>

                          <button 
                            onClick={() => {
                              setCurrentAppScreen("firstaid");
                              addLog("action", "Home Navigation: Loaded First-Aid AI assistant portal.");
                              handleFetchFirstAid();
                            }}
                            className="bg-slate-50 border border-slate-100 text-slate-800 font-bold py-2.5 px-3 rounded-xl flex items-center justify-between text-left text-[11px] transition-all hover:bg-slate-100 shadow-sm cursor-pointer"
                          >
                            <span className="leading-tight block">
                              <span className="text-[8px] uppercase tracking-wider block text-slate-500 font-medium">Expert Aid AI</span>
                              First-Aid Guide
                            </span>
                            <Activity size={13} className="text-blue-500" />
                          </button>

                          <button 
                            onClick={() => {
                              setCurrentAppScreen("fakecall");
                              addLog("action", "Silent Escape: Simulated incoming fallback call escape trigger.");
                            }}
                            className="bg-slate-50 border border-slate-100 text-slate-800 font-bold py-2.5 px-3 rounded-xl flex items-center justify-between text-left text-[11px] transition-all hover:bg-slate-100 shadow-sm cursor-pointer"
                          >
                            <span className="leading-tight block">
                              <span className="text-[8px] uppercase tracking-wider block text-slate-500 font-medium">Threat Escape</span>
                              Fake Phone Call
                            </span>
                            <Phone size={13} className="text-indigo-500 animate-bounce" />
                          </button>
                        </div>

                        {/* Text form fallback for manually entered speech simulation */}
                        <div className="pt-2 border-t border-slate-150 flex gap-1.5 focus-within:ring-rose-500">
                          <input 
                            type="text"
                            value={spokenInput}
                            onChange={(e) => setSpokenInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleVoiceCommandSubmit()}
                            placeholder='Simulate speech: "Help me!"'
                            className="flex-1 bg-slate-50 border border-slate-150 text-[11px] px-3 py-2.5 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none"
                          />
                          <button 
                            onClick={() => handleVoiceCommandSubmit()}
                            disabled={isClassifying}
                            className="bg-slate-900 hover:bg-slate-800 text-white p-2.5 rounded-xl transition text-[11px] font-bold flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            {isClassifying ? (
                              <RefreshCw size={14} className="animate-spin" />
                            ) : (
                              <Send size={14} />
                            )}
                          </button>
                          <button 
                            onClick={() => startRealSpeechRecognition()}
                            className="bg-rose-500 hover:bg-rose-600 border border-rose-600 text-white p-2.5 rounded-xl transition flex items-center justify-center shrink-0 cursor-pointer"
                            title="Active real microphone Speech to Text"
                          >
                            <Mic size={14} className={isSpeechRecognitionActive ? "animate-pulse scale-125" : ""} />
                          </button>
                        </div>
                        {speechRecognitionError && (
                          <p className="text-[9px] text-red-500 leading-tight block text-center px-2">
                            {speechRecognitionError}
                          </p>
                        )}
                      </div>
                    )}


                    {/* SCREEN 2: GUARDIAN WALK MONITOR MODE */}
                    {currentAppScreen === "guardian" && (
                      <div className="flex-1 flex flex-col justify-between py-2 space-y-4 text-slate-900">
                        <div className="space-y-4 text-center">
                          <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[10px]">
                            <span className="font-semibold text-slate-500 uppercase tracking-widest block text-left">Guardian monitoring</span>
                            <span className="text-emerald-500 font-extrabold flex items-center gap-1">
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping inline-block"></span>
                              Active Walk
                            </span>
                          </div>

                          {/* Giant Animated wave canvas mimicking microphone monitoring */}
                          <div className="h-28 bg-slate-900 rounded-2xl flex items-center justify-center gap-1.5 px-4 relative overflow-hidden shadow-inner">
                            <span className="absolute top-2 left-3 text-[9px] font-mono text-slate-500 uppercase tracking-wider">Listening Waveform</span>
                            <div className="h-10 w-2.5 bg-rose-500 rounded-full animate-[pulse_1s_infinite_100ms]" style={{ height: "40px" }}></div>
                            <div className="h-14 w-2.5 bg-rose-500 rounded-full animate-[pulse_1s_infinite_300ms]" style={{ height: "70px" }}></div>
                            <div className="h-16 w-2.5 bg-rose-400 rounded-full animate-[pulse_1.2s_infinite_50ms]" style={{ height: "100px" }}></div>
                            <div className="h-20 w-2.5 bg-rose-400 rounded-full animate-[pulse_0.8s_infinite_400ms]" style={{ height: "115px" }}></div>
                            <div className="h-12 w-2.5 bg-rose-500 rounded-full animate-[pulse_1.1s_infinite_200ms]" style={{ height: "60px" }}></div>
                            <div className="h-8 w-2.5 bg-rose-500 rounded-full animate-[pulse_1.4s_infinite_150ms]" style={{ height: "30px" }}></div>
                          </div>

                          {/* Continuous timer countdown */}
                          <div className="bg-slate-50 p-4 border border-slate-100 rounded-3xl space-y-1 shadow-md">
                            <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest block leading-none">Safety Periodic verification countdown</span>
                            <span className="text-4xl font-extrabold tracking-tight text-slate-950 font-mono block">
                              0:{safetyTimerSeconds < 10 ? `0${safetyTimerSeconds}` : safetyTimerSeconds}
                            </span>
                            <span className="text-[9px] text-slate-400 block max-w-xs mx-auto leading-tight">
                              Must supply confirmation response passcode within interval parameters to block auto-escalatings.
                            </span>
                          </div>
                        </div>

                        {/* Trigger / Cancel switches */}
                        <div className="space-y-2">
                          <button 
                            onClick={() => {
                              addLog("status", "Guardian Mode periodic verification validated successfully via manual check-in.");
                              setSafetyTimerSeconds(30);
                            }}
                            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow"
                          >
                            Verify Safe Status (Confirm PIN)
                          </button>

                          <button 
                            onClick={() => triggerEmergencyDispatch("Manual distress trigger inside Guardian screen")}
                            className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow"
                          >
                            <AlertTriangle size={14} />
                            Trigger Distress Immediately
                          </button>

                          <button 
                            onClick={() => {
                              setIsWalkTimerActive(false);
                              setCurrentAppScreen("home");
                              setSafetyStatus("Safe");
                              addLog("status", "Guardian Walk monitoring disabled successfully.");
                            }}
                            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 px-4 rounded-xl text-[10px] uppercase text-center focus:outline-none transition-all cursor-pointer"
                          >
                            Exit Guardian Walk Mode
                          </button>
                        </div>
                      </div>
                    )}


                    {/* SCREEN 3: ACTIVE count-down emergency state */}
                    {currentAppScreen === "emergency" && (
                      <div className="flex-1 flex flex-col justify-between py-2 text-white text-center">
                        <div className="space-y-3">
                          <div className="py-1 px-3 bg-red-600 border border-red-500 inline-block rounded-full mx-auto text-[9px] font-extrabold uppercase tracking-widest animate-pulse">
                            EMERGENCY ALARM SIGNAL ACTIVE
                          </div>
                          
                          <p className="text-xs text-red-200 font-medium max-w-[240px] mx-auto leading-relaxed">
                            A secure incident dispatch packets will deploy immediately when timer expires.
                          </p>
                        </div>

                        {/* GIANT COUNTDOWN */}
                        <div className="my-8">
                          <span className="text-7xl font-sans font-black tracking-tighter text-white inline-block animate-bounce font-mono">
                            {emergencyCountdown}
                          </span>
                          <span className="text-[10px] font-black uppercase text-red-300 block tracking-widest mt-2">
                            SECONDS REMAINING
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          <button 
                            onClick={() => {
                              setCurrentAppScreen("gps");
                              addLog("danger", "Manual Override triggered: Send instantly without countdown.");
                            }}
                            className="w-full bg-white hover:bg-slate-200 text-red-950 font-bold py-3 px-4 rounded-xl text-xs shadow-md transition-all cursor-pointer"
                          >
                            Send Alert Now
                          </button>

                          <button 
                            onClick={() => cancelEmergencyDispatch()}
                            className="w-full bg-red-600/35 hover:bg-red-600/50 border border-red-500/50 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition cursor-pointer"
                          >
                            Cancel Alert (Requires PIN)
                          </button>

                          <div className="pt-2 border-t border-red-900 text-[10px] text-red-300 flex items-center justify-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping"></span>
                            <span>Secure audio, raw wave coordinates writing...</span>
                          </div>
                        </div>
                      </div>
                    )}


                    {/* SCREEN 4: SPECIFIC GPS MAP SCREEN */}
                    {currentAppScreen === "gps" && (
                      <div className="flex-1 flex flex-col justify-between py-1 text-slate-900 space-y-3">
                        <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-[10px] leading-tight space-y-1 shadow-inner">
                          <span className="font-extrabold uppercase text-slate-500 block">Telemetry Transmission Active</span>
                          <p className="text-slate-700">Coordinate tracking links dispatched to <strong>3 contacts</strong>.</p>
                        </div>

                        {/* Graphical Simulated Trace Map */}
                        <div className="flex-1 h-44 bg-slate-900 border border-slate-800 rounded-2xl relative overflow-hidden flex items-center justify-center shadow-md">
                          <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
                          
                          {/* Pulse coordinate dot */}
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center z-10">
                            <span className="w-4 h-4 bg-emerald-500 rounded-full animate-ping absolute opacity-75"></span>
                            <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full border border-white relative z-20"></span>
                          </div>

                          {/* Map labels */}
                          <div className="absolute left-3 top-3 text-[9px] font-mono text-slate-400 text-left">
                            <span>Lat: {userRouteCoords[simulatedPathOffset % userRouteCoords.length].lat.toFixed(5)}</span>
                            <br />
                            <span>Lng: {userRouteCoords[simulatedPathOffset % userRouteCoords.length].lng.toFixed(5)}</span>
                          </div>

                          <div className="absolute right-3 bottom-3 text-[9px] font-bold text-emerald-400 uppercase bg-slate-950 py-1 px-2 border border-slate-800 rounded">
                            GPS Streaming
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[9px] text-slate-500 font-mono text-center">
                            Stream packet ID: gsm_dis_frame_{simulatedPathOffset}
                          </div>

                          <button 
                            onClick={() => {
                              setCurrentAppScreen("home");
                              setSafetyStatus("Safe");
                              addLog("status", "Continuous location share links terminated safely by owner input.");
                            }}
                            className="w-full bg-slate-950 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            Stop Live Tracking Map
                          </button>
                        </div>
                      </div>
                    )}


                    {/* SCREEN 5: FAKE PHONE CALL ESCAPE TRIGGER SCREEN */}
                    {currentAppScreen === "fakecall" && (
                      <div className="flex-1 flex flex-col justify-between py-6 bg-slate-950 text-white text-center relative z-10 rounded-2xl p-4">
                        <div className="space-y-4">
                          <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-800 mx-auto flex items-center justify-center border-4 border-slate-900 shadow">
                            <Users size={44} className="text-slate-400" />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black block">INCOMING SECURE SIMULATOR CALL</span>
                            <h3 className="text-xl font-bold tracking-tight text-white mt-1">Anjali Krishna (Mom)</h3>
                            <span className="text-xs text-slate-400">Mobile +91 94472 12345</span>
                          </div>
                        </div>

                        {/* Vibration instruction */}
                        <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-[9px] text-slate-400 leading-normal max-w-xs mx-auto">
                          <span>Use this simulated conversation interface helper to excuse yourself exit safely from uneasy situations.</span>
                        </div>

                        {/* Accept / Decline triggers */}
                        <div className="flex justify-around items-center gap-4 px-3">
                          <div className="flex flex-col items-center">
                            <button 
                              onClick={() => {
                                addLog("status", "Fake escape call declined by customer.");
                                setCurrentAppScreen("home");
                              }}
                              className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 font-bold flex items-center justify-center shadow-lg transition active:scale-95 text-white cursor-pointer"
                            >
                              <Phone size={20} className="rotate-[135deg]" />
                            </button>
                            <span className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-wider block">Decline</span>
                          </div>

                          <div className="flex flex-col items-center">
                            <button 
                              onClick={() => {
                                addLog("status", "User engaged in escape audio feedback dialog simulation.");
                                speakAloud("Hey sweetie! I am on my way to pick you up right now. Are you waiting near the main street intersection? Keep talking to me, I'll be there in exactly two minutes.");
                              }}
                              className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 font-bold flex items-center justify-center shadow-lg transition active:scale-95 text-white animate-pulse cursor-pointer"
                            >
                              <Phone size={20} />
                            </button>
                            <span className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-wider block">Accept</span>
                          </div>
                        </div>
                      </div>
                    )}


                    {/* SCREEN 6: FIRST AID VOICE ASSISTANT */}
                    {currentAppScreen === "firstaid" && (
                      <div className="flex-1 flex flex-col justify-between py-1 text-slate-900 space-y-3">
                        <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl shadow-inner space-y-1.5">
                          <div className="flex justify-between items-center text-[9px]">
                            <span className="font-extrabold uppercase text-slate-400">FAILSENSE FIRST AID SUPPORT</span>
                            <span className="text-blue-500 font-bold uppercase tracking-wide">AI Connected</span>
                          </div>
                          
                          {/* Selector of symptoms needing help */}
                          <div className="flex gap-1 overflow-x-auto whitespace-nowrap py-1 scrollbar-none custom-scroll-area">
                            <button 
                              onClick={() => {
                                setFirstAidInput("Bleeding heavily from deep arm wound");
                                handleFetchFirstAid("Bleeding heavily from deep arm wound");
                              }}
                              className="py-1 px-2.5 bg-white border border-slate-100 rounded-lg text-[10px] font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
                            >
                              Arm Bleeding (Severe)
                            </button>
                            <button 
                              onClick={() => {
                                setFirstAidInput("Chest pain and short of breath");
                                handleFetchFirstAid("Chest pain and short of breath");
                              }}
                              className="py-1 px-2.5 bg-white border border-slate-100 rounded-lg text-[10px] font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
                            >
                              Chest Pain
                            </button>
                            <button 
                              onClick={() => {
                                setFirstAidInput("Choking on object unable to cough");
                                handleFetchFirstAid("Choking on object unable to cough");
                              }}
                              className="py-1 px-2.5 bg-white border border-slate-100 rounded-lg text-[10px] font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
                            >
                              Choking Help
                            </button>
                          </div>
                        </div>

                        {/* First-aid response guide print window */}
                        <div className="flex-1 bg-slate-950/5 border border-slate-200/60 rounded-2xl p-3.5 space-y-2.5 overflow-y-auto max-h-[190px] custom-scroll-area">
                          {isLoadingFirstAid ? (
                            <div className="h-28 flex flex-col justify-center items-center gap-2 text-center text-slate-400">
                              <RefreshCw size={20} className="animate-spin text-blue-500" />
                              <span className="text-[10px] font-bold uppercase tracking-wider">Compiling Medical Rescue Steps...</span>
                            </div>
                          ) : firstAidResponse ? (
                            <div className="space-y-3.5 animate-fadeIn">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-[#F97316]">Guidelines</span>
                                {firstAidResponse.emergencyRecommended && (
                                  <span className="text-[9px] uppercase px-1.5 py-0.5 bg-red-500/15 border border-red-500/30 font-bold text-red-500 rounded">
                                    CONTACT EMS recommended
                                  </span>
                                )}
                              </div>
                              <ul className="text-slate-800 text-[11px] font-semibold space-y-1.5 leading-relaxed text-left">
                                {firstAidResponse.guide.map((step, idx) => (
                                  <li key={idx} className="p-1 px-2.5 bg-white border border-slate-100 rounded-lg shadow-xs flex items-start gap-1.5">
                                    <strong className="text-blue-500 font-bold shrink-0">{idx + 1}.</strong>
                                    <span>{step}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-400 text-center py-6">
                              Enter custom symptoms or choose a quick helper button above, then click submit. Real-time checklist steps will compile instantly.
                            </p>
                          )}
                        </div>

                        {/* Voice synthesise feedback bar and submit */}
                        <div className="space-y-1.5">
                          {isSpeaking && (
                            <div className="bg-blue-50 border border-blue-100 py-1.5 px-3 rounded-lg flex justify-between items-center text-[9px] text-blue-800 animate-pulse">
                              <span className="font-semibold">Vocalizing instructions aloud...</span>
                              <button onClick={() => stopSpeaking()} className="font-bold underline text-blue-600 focus:outline-none">Mute</button>
                            </div>
                          )}

                          <div className="flex gap-1 focus-within:ring-rose-500">
                            <input 
                              type="text" 
                              value={firstAidInput}
                              onChange={(e) => setFirstAidInput(e.target.value)}
                              onKeyDown={(e) => e.key === "Enter" && handleFetchFirstAid()}
                              placeholder="Describe symptoms triage (e.g. Fainted)"
                              className="flex-1 bg-slate-50 border border-slate-150 text-[11px] px-3 py-2.5 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none"
                            />
                            <button 
                              onClick={() => handleFetchFirstAid()}
                              className="bg-slate-900 text-white hover:bg-slate-805 p-3 rounded-xl transition text-[11px] font-bold flex items-center justify-center shrink-0 cursor-pointer shadow-sm"
                            >
                              <Send size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* SIMULATED BOTTOM HARDWARE / SOFTWARE VIEW NAVIGATION BAR */}
                  <div className="bg-slate-900 border-t border-slate-850 px-2 py-2.5 flex justify-around items-center text-[9px] text-slate-500 font-bold tracking-wider z-25">
                    <button 
                      onClick={() => {
                        setCurrentAppScreen("home");
                        stopSpeaking();
                      }}
                      className={`flex flex-col items-center gap-1 focus:outline-none transition-colors ${currentAppScreen === "home" ? "text-rose-400" : "text-slate-400 hover:text-slate-200"}`}
                    >
                      <Shield size={16} />
                      <span>Home</span>
                    </button>

                    <button 
                      onClick={() => {
                        setCurrentAppScreen("firstaid");
                        stopSpeaking();
                      }}
                      className={`flex flex-col items-center gap-1 focus:outline-none transition-colors ${currentAppScreen === "firstaid" ? "text-rose-400" : "text-slate-400 hover:text-slate-200"}`}
                    >
                      <Activity size={16} />
                      <span>First Aid</span>
                    </button>

                    <button 
                      onClick={() => {
                        setCurrentAppScreen("gps");
                        stopSpeaking();
                      }}
                      className={`flex flex-col items-center gap-1 focus:outline-none transition-colors ${currentAppScreen === "gps" ? "text-rose-400" : "text-slate-400 hover:text-slate-200"}`}
                    >
                      <MapPin size={16} />
                      <span>Stream Map</span>
                    </button>
                  </div>

                </div>
              )}

              {/* iPhone simulated physical home unlock indicator line */}
              <div className="absolute bottom-1 inset-x-0 h-1 flex justify-center pointer-events-none z-45">
                <div className="w-28 h-1 bg-slate-400/50 rounded-full"></div>
              </div>

            </div>
          </div>

          {/* Quick Sandbox interactive checklist below phone to show capabilities */}
          <div className="mt-4 max-w-[335px] w-full text-slate-400 text-[11px] leading-relaxed bg-slate-900/40 border border-slate-900 p-3.5 rounded-2xl space-y-1.5 shadow-lg">
            <span className="text-[10px] font-bold text-slate-200 uppercase tracking-widest block">Interactive Sandbox Guidelines:</span>
            <p>1. Tap the big red <strong>SOS Button</strong> inside phone to test countdown alerts & simulation telemetry logs in the left bottom box.</p>
            <p>2. Select the **Malayalam**, **Hindi**, or **Tamil** language menu in header, then click any fast suggestion button to hear real Gemini responses spoken aloud.</p>
          </div>

        </div>

      </main>

      {/* Elegant, clean Footer */}
      <footer className="border-t border-slate-900 bg-slate-900/20 py-4 px-6 text-center text-xs text-slate-500 font-medium">
        <span>Guardian AI • Designed with complete WCAG AAA High Contrast standards • Powered by Google Gemini 3.5 Server Infrastructure</span>
      </footer>

    </div>
  );
}
