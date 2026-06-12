import { DatabaseCollection, FolderNode } from "./types";

export const FIRESTORE_SCHEMA: DatabaseCollection[] = [
  {
    name: "users",
    description: "Primary user profile, authentication metadata, and active emergency configuration state.",
    fields: [
      { name: "userId", type: "String", description: "Unique Google Authenticated UID", required: true },
      { name: "fullName", type: "String", description: "User's legal name used in dispatch alerts", required: true },
      { name: "phone", type: "String", description: "Mobile phone number with country code", required: true },
      { name: "emergencyLanguage", type: "String", description: "Preferred communication language (en/ml/hi/ta)", required: true },
      { name: "secretPhraseHash", type: "String", description: "SHA-256 hashed silent trigger keyword/phrase", required: true },
      { name: "batteryLevel", type: "Number", description: "Last streamed device battery percentage (0-100)", required: false },
      { name: "updatedAt", type: "Timestamp", description: "Last synchronization epoch", required: true }
    ]
  },
  {
    name: "emergency_contacts",
    description: "Authorized guardians who receive critical SMS notifications and real-time live-tracking authorization.",
    fields: [
      { name: "contactId", type: "String", description: "Unique identifier for the contact entry", required: true },
      { name: "userId", type: "String", description: "Reference to the primary owner ID in users/ collection", required: true },
      { name: "name", type: "String", description: "Guardian name for SMS personalization", required: true },
      { name: "phone", type: "String", description: "Mobile number to receive cellular alerts", required: true },
      { name: "relationship", type: "String", description: "Relationship token (e.g., Mom, Husband, Friend)", required: true },
      { name: "isVerified", type: "Boolean", description: "Verified cellular token check status", required: true }
    ]
  },
  {
    name: "safety_tracks",
    description: "Live real-time breadcrumbs of user locations capturing high-frequency coordinates in Guardian walk mode or Active emergencies.",
    fields: [
      { name: "trackId", type: "String", description: "Unique tracking session token matching active dispatch url", required: true },
      { name: "userId", type: "String", description: "Owner of the current GPS stream", required: true },
      { name: "coordinates", type: "Array (GeoPoint)", description: "[GeoPoint(lat, lng)] chronological pathway breadcrumbs", required: true },
      { name: "status", type: "String", description: "Session state tag: 'active_walk' | 'emergency_active' | 'ended'", required: true },
      { name: "elapsedSeconds", type: "Number", description: "Total tracking time in seconds", required: true },
      { name: "startedAt", type: "Timestamp", description: "Timestamp when tracking commenced", required: true }
    ]
  },
  {
    name: "emergency_incidents",
    description: "Comprehensive immutable record-set generated for law enforcement, dispatchers, and judicial auditing during life-safety alarms.",
    fields: [
      { name: "incidentId", type: "String", description: "UUID of the safety dispatch record", required: true },
      { name: "userId", type: "String", description: "User ID who triggered the alarm", required: true },
      { name: "audioLogUrl", type: "String", description: "Secure storage hyper-link to encrypted PCM/AAC audio witness tape", required: false },
      { name: "triageLog", type: "Array (JSON)", description: "Chronological sequence of safety levels classified during audio monitoring", required: true },
      { name: "resolvedAt", type: "Timestamp", description: "Safety confirmation override timestamp (or null if active)", required: false },
      { name: "gpsPoint", type: "GeoPoint", description: "Final precision dispatch coordinate", required: true }
    ]
  }
];

export const FLUTTER_PROJECT: FolderNode = {
  name: "guardian_ai_mobile",
  type: "folder",
  children: [
    {
      name: "android",
      type: "folder",
      explanation: "Native Android platform folder container. Holds background receiver intents and system audio channel locks."
    },
    {
      name: "ios",
      type: "folder",
      explanation: "Native iOS platform folder container. Holds Critical Alert channel configurations bypass-ring profiles."
    },
    {
      name: "lib",
      type: "folder",
      explanation: "Modular flutter application codebase divided under clean architecture principles.",
      children: [
        {
          name: "core",
          type: "folder",
          explanation: "Shared utilities, API configuration handlers, system constants, theme tokens, and speech synthesizer configurations.",
          children: [
            { name: "constants", type: "folder", explanation: "App palette configuration, responsive layout scales, emergency phone databases." },
            { name: "services", type: "folder", explanation: "Encapsulated singletons for LocationStreamer, SpeechRecognizer, and GeminiClient." },
            { name: "theme", type: "folder", explanation: "Mobile high-contrast typography matrix configurations and color styles." }
          ]
        },
        {
          name: "data",
          type: "folder",
          explanation: "Implements core application integrations. Consumes external endpoints and translates them to functional Domain models.",
          children: [
            { name: "models", type: "folder", explanation: "LocationDto, IncidentModel, ContactDto mapping data layers." },
            { name: "repositories", type: "folder", explanation: "FirebaseUserRepository, OfflineSmsDispatcher, SecureLocalStorageImpl." },
            { name: "sources", type: "folder", explanation: "AppDatabaseProvider, RemoteGeminiApiSource." }
          ]
        },
        {
          name: "domain",
          type: "folder",
          explanation: "Pure business logic layer completely free of UI SDK dependencies. Fully unit-testable.",
          children: [
            { name: "entities", type: "folder", explanation: "User, Incident, TrackingPath entity representations." },
            { name: "usecases", type: "folder", explanation: "TriggerEmergencyAlert, ProcessSpeechInput, ManageGuardianWalkRoute." }
          ]
        },
        {
          name: "presentation",
          type: "folder",
          explanation: "Clean state management using Flutter Bloc pattern. Holds state, widgets, screen files, and UI layout controls.",
          children: [
            {
              name: "blocs",
              type: "folder",
              explanation: "BLoC stream classes tracking location tracking, text speech processing, first aid dialogs, and alarm telemetry.",
              children: [
                { name: "emergency_bloc.dart", type: "file", explanation: "Coordinates alarm dispatch triggers, secure audio tape initialization, and cell routing." },
                { name: "speech_bloc.dart", type: "file", explanation: "Manages live audio recording buffer and local fallback regex checks." }
              ]
            },
            {
              name: "screens",
              type: "folder",
              explanation: "Highly visible high-fidelity mobile app physical views optimized for rapid action.",
              children: [
                { name: "home_screen.dart", type: "file", explanation: "Dynamic dashboard containing large SOS centerpiece and live quick tiles." },
                { name: "alarm_screen.dart", type: "file", explanation: "Crimson UI carrying rapid countdown loops, panic triggers, and remote connection check." },
                { name: "guardian_walk_screen.dart", type: "file", explanation: "Continuous recording dashboard monitoring ambient sound waves and timers." },
                { name: "first_aid_screen.dart", type: "file", explanation: "Smart voice triage carrying immediate emergency instructions." }
              ]
            },
            { name: "widgets", type: "folder", explanation: "Shared layout elements, HighContrastButtons, AudioWaveforms, SpeedDialDialer." }
          ]
        }
      ]
    },
    {
      name: "pubspec.yaml",
      type: "file",
      explanation: "System build definitions, and core plugin dependencies: firebase_core, google_maps_flutter, flutter_tts, and speech_to_text."
    }
  ]
};

export const LAUNCH_ROADMAP = [
  {
    phase: "Phase 1: High-Response Core Dispatch (Month 1-2)",
    title: "Critical Infrastructure, Local SQLite, and Hardware Intercept",
    deliverables: [
      "Launch Flutter basic architecture, locking state management using isolated clean domain layers.",
      "Integrate precision Geolocator streams emitting low-frequency coordinates under power-saving battery locks.",
      "Initiate hardware trigger integration: listening for physical power inputs (e.g. triple press button call listener)."
    ]
  },
  {
    phase: "Phase 2: Intelligent Sound & Triage (Month 3-5)",
    title: "Secure Audio Recording Service, Multilingual Local-Match, and Server-Side Gemini Setup",
    deliverables: [
      "Implement SecureLocalTapeRecorder streaming audio encrypted on-the-fly to isolated mobile storage.",
      "Synthesize natural language processing matching: linking device microphone triggers directly to the remote Gemini classifier.",
      "Launch multi-language voice outputs supporting direct Malayalam, Hindi, Tamil, and English transcript reads."
    ]
  },
  {
    phase: "Phase 3: Failsafe Communications & Verification (Month 6-7)",
    title: "Offline Cellular Fallback, SMS GPS Link Synthesis, and Simulated Escape Actions",
    deliverables: [
      "Publish OfflineSmsManager detecting lack of WAN connections, translating active coordinate payloads to tight GSM strings.",
      "Generate synthetic incoming-call templates mimicking standard operating systems to bypass threat-escalation situations.",
      "Integrate critical alert channels bypassing iOS DND settings to dispatch authentic siren alarms on guardians' devices."
    ]
  },
  {
    phase: "Phase 4: Store Compliance, Auditing & Launch (Month 8-9)",
    title: "GDPR Consent Protocols, Immutable Incident Audio Logs, and Global Dispatch Rollout",
    deliverables: [
      "Implement judicial security policies: locking recording streams in immutable server logs under dual verification locks.",
      "Complete comprehensive App Store and Google Play reviews related to location tracking and continuous background microphone usage."
    ]
  }
];

export const DESIGN_SYSTEM = {
  colors: [
    { name: "Emergency Alert", hex: "#EF4444", description: "Critical primary color. Used to draw attention to alarms, immediate action items, and countdown triggers." },
    { name: "Safety Ground", hex: "#22C55E", description: "Denotes normal, secure, or completed check-ins. Promotes biological calm." },
    { name: "Concern Caution", hex: "#F97316", description: "Informs user of active monitoring situations or moderate level alert parameters." },
    { name: "Primary Deep Block", hex: "#0F172A", description: "High contrast dark midnight base maximizing outdoor screen legibility under direct sunlight." }
  ],
  typography: [
    { scale: "Heading Display", font: "64px Ultra-Bold Sans", contrast: "21:1 on Alert Canvas", useCase: "Used for big numbers on emergency counters or large SOS indicators" },
    { scale: "Quick Actions Tiles", font: "18px Medium Semi-Bold", contrast: "14:1 on Ground Tiles", useCase: "Primary touch buttons designed to prevent misclicks in high-stress states" },
    { scale: "Body Readouts", font: "16px Regular", contrast: "7:1 on Light Panels", useCase: "Action steps for first aid instructions needing rapid readability" }
  ],
  accessibility: [
    { check: "Tap Targets Sizing", value: "Minimum 48dp x 48dp", description: "Ensures that shivering or injured users can launch critical functions without precision coordinates." },
    { check: "High Contrast Out", value: "Compliant with WCAG AAA", description: "Colors selected explicitly for visibility through tears, screen dust, and bright daylight." },
    { check: "Vibrational Feedbacks", value: "Distinctive Haptics Patterns", description: "Creates custom vibration frequencies representing safety, hazard warning, or dispatch status." }
  ]
};
