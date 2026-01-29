import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { TerminalLayout } from "@/components/terminal/TerminalLayout";
import { RadarVisualization, RadarBlip } from "@/components/terminal/RadarVisualization";
import { JourneyMap } from "@/components/terminal/JourneyMap";
import {
  SIMULATED_NEARBY_USERS,
  SIMULATED_PROFILES,
  TEST_EVENT,
  formatTimeRemaining,
  getBlipStatus,
} from "@/data/simulatedNearby";
import "@/styles/terminal-theme.css";

type PrototypeView = "main" | "search" | "code-entry" | "radar" | "profile";

export default function TerminalPrototype() {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState<PrototypeView>("main");
  const [searchQuery, setSearchQuery] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null);
  const [nearbyUsers, setNearbyUsers] = useState<RadarBlip[]>(SIMULATED_NEARBY_USERS);
  const [typingText, setTypingText] = useState("");
  const [showCursor, setShowCursor] = useState(true);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setNearbyUsers((prev) =>
        prev.map((user) => ({
          ...user,
          timeRemaining: Math.max(0, (user.timeRemaining || 120) - 1),
          status: getBlipStatus(Math.max(0, (user.timeRemaining || 120) - 1)),
          angle: (user.angle + Math.random() * 2 - 1 + 360) % 360,
        }))
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Typing animation for welcome message
  useEffect(() => {
    const message = "PROXIMITY_SCANNER INITIALIZED... SCANNING FOR CONTACTS...";
    let i = 0;
    const typeInterval = setInterval(() => {
      if (i <= message.length) {
        setTypingText(message.slice(0, i));
        i++;
      } else {
        clearInterval(typeInterval);
      }
    }, 50);
    return () => clearInterval(typeInterval);
  }, []);

  // Blinking cursor
  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 500);
    return () => clearInterval(cursorInterval);
  }, []);

  const handleCodeSubmit = () => {
    if (codeInput.toUpperCase() === TEST_EVENT.code) {
      setCurrentView("radar");
    }
  };

  const handleBlipClick = (blip: RadarBlip) => {
    setSelectedProfile(blip.id);
    setCurrentView("profile");
  };

  const getJourneySteps = () => {
    const steps = [
      {
        id: "event-entry",
        label: "Event Entry",
        description: "Navigate to event or enter code",
        status: currentView !== "main" ? "complete" : "active",
      },
      {
        id: "search",
        label: "Event Search",
        description: "Find event by name or browse list",
        status:
          currentView === "radar" || currentView === "profile"
            ? "complete"
            : currentView === "search"
            ? "active"
            : "pending",
      },
      {
        id: "code-entry",
        label: "Code Entry",
        description: "Enter 6-digit event access code",
        status:
          currentView === "radar" || currentView === "profile"
            ? "complete"
            : currentView === "code-entry"
            ? "active"
            : "pending",
      },
      {
        id: "radar",
        label: "Radar Scan",
        description: "View nearby participants in real-time",
        status:
          currentView === "profile"
            ? "complete"
            : currentView === "radar"
            ? "active"
            : "pending",
      },
      {
        id: "profile",
        label: "Profile View",
        description: "View detailed profile information",
        status: currentView === "profile" ? "active" : "pending",
      },
    ];
    return steps as any;
  };

  const renderMainView = () => (
    <div className="px-4 py-6 space-y-6 max-w-lg mx-auto">
      {/* Welcome message */}
      <div className="terminal-card p-4">
        <div className="text-xs terminal-text-dim mb-2">SYSTEM MESSAGE</div>
        <div className="terminal-text font-mono text-sm">
          {typingText}
          {showCursor && <span className="terminal-cursor" />}
        </div>
      </div>

      {/* Event info */}
      <div className="terminal-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[hsl(120_100%_50%)]">■</span>
          <span className="terminal-text text-sm uppercase">Active Event</span>
        </div>
        <div className="space-y-2 font-mono text-sm">
          <div>
            <span className="terminal-text-dim">NAME: </span>
            <span className="terminal-text">{TEST_EVENT.name}</span>
          </div>
          <div>
            <span className="terminal-text-dim">CODE: </span>
            <span className="terminal-text-amber">{TEST_EVENT.code}</span>
          </div>
          <div>
            <span className="terminal-text-dim">VENUE: </span>
            <span className="terminal-text">{TEST_EVENT.venue}</span>
          </div>
          <div>
            <span className="terminal-text-dim">STATUS: </span>
            <span className="terminal-text">[ACTIVE]</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <button
          onClick={() => setCurrentView("search")}
          className="terminal-button w-full text-left"
        >
          {">"} SEARCH_EVENTS
        </button>
        <button
          onClick={() => setCurrentView("code-entry")}
          className="terminal-button terminal-button-amber w-full text-left"
        >
          {">"} ENTER_ACCESS_CODE
        </button>
        <button
          onClick={() => setCurrentView("radar")}
          className="terminal-button w-full text-left"
        >
          {">"} LAUNCH_RADAR_SCANNER
        </button>
      </div>

      {/* Journey Map */}
      <JourneyMap steps={getJourneySteps()} />
    </div>
  );

  const renderSearchView = () => (
    <div className="px-4 py-6 space-y-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setCurrentView("main")}
          className="terminal-text text-sm hover:terminal-text-amber"
        >
          {"<"} BACK
        </button>
        <span className="terminal-text text-sm uppercase">/ SEARCH_EVENTS</span>
      </div>

      <div className="terminal-card p-4">
        <div className="terminal-prompt mb-2">
          <span className="terminal-text-dim">QUERY: </span>
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ENTER SEARCH TERM..."
          className="terminal-input uppercase"
          autoFocus
        />
      </div>

      {/* Search results */}
      <div className="terminal-card p-4">
        <div className="text-xs terminal-text-dim mb-3">RESULTS:</div>
        {TEST_EVENT.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        searchQuery === "" ? (
          <button
            onClick={() => setCurrentView("radar")}
            className="w-full text-left p-3 border border-[hsl(120_60%_20%)] hover:border-[hsl(120_100%_50%)] transition-colors"
          >
            <div className="terminal-text text-sm">{TEST_EVENT.name}</div>
            <div className="terminal-text-dim text-xs mt-1">
              CODE: {TEST_EVENT.code} | {TEST_EVENT.venue}
            </div>
          </button>
        ) : (
          <div className="terminal-text-dim text-sm">NO_MATCHES_FOUND</div>
        )}
      </div>

      <JourneyMap steps={getJourneySteps()} />
    </div>
  );

  const renderCodeEntryView = () => (
    <div className="px-4 py-6 space-y-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setCurrentView("main")}
          className="terminal-text text-sm hover:terminal-text-amber"
        >
          {"<"} BACK
        </button>
        <span className="terminal-text text-sm uppercase">/ ENTER_CODE</span>
      </div>

      <div className="terminal-card p-6">
        <div className="text-center mb-6">
          <div className="terminal-text-amber text-lg mb-2">
            ACCESS CODE REQUIRED
          </div>
          <div className="terminal-text-dim text-sm">
            ENTER 6-DIGIT ALPHANUMERIC CODE
          </div>
        </div>

        <input
          type="text"
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value.toUpperCase().slice(0, 6))}
          placeholder="______"
          className="terminal-input text-center text-2xl tracking-[0.5em] uppercase mb-4"
          maxLength={6}
          autoFocus
        />

        <div className="text-center terminal-text-dim text-xs mb-4">
          HINT: TRY "{TEST_EVENT.code}"
        </div>

        <button
          onClick={handleCodeSubmit}
          disabled={codeInput.length !== 6}
          className={`terminal-button w-full ${
            codeInput.length !== 6 ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {">"} AUTHENTICATE
        </button>

        {codeInput.length === 6 && codeInput !== TEST_EVENT.code && (
          <div className="terminal-text-red text-center text-sm mt-4">
            ERROR: INVALID_ACCESS_CODE
          </div>
        )}
      </div>

      <JourneyMap steps={getJourneySteps()} />
    </div>
  );

  const renderRadarView = () => (
    <div className="px-4 py-6 space-y-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentView("main")}
            className="terminal-text text-sm hover:terminal-text-amber"
          >
            {"<"} BACK
          </button>
          <span className="terminal-text text-sm uppercase">/ RADAR_SCAN</span>
        </div>
        <div className="terminal-text-amber text-xs font-mono">
          EVENT: {TEST_EVENT.code}
        </div>
      </div>

      {/* Radar */}
      <div className="terminal-card aspect-square">
        <RadarVisualization
          blips={nearbyUsers}
          onBlipClick={handleBlipClick}
          radius={30}
          className="w-full h-full"
        />
      </div>

      {/* Contact list */}
      <div className="terminal-card p-4">
        <div className="text-xs terminal-text-dim mb-3">DETECTED_CONTACTS:</div>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {nearbyUsers.map((user) => {
            const profile = SIMULATED_PROFILES[user.id];
            return (
              <button
                key={user.id}
                onClick={() => handleBlipClick(user)}
                className={`w-full text-left p-2 border transition-colors ${
                  user.status === "critical"
                    ? "border-[hsl(0_100%_50%)] hover:bg-[hsl(0_100%_50%_/_0.1)]"
                    : user.status === "warning"
                    ? "border-[hsl(38_100%_50%)] hover:bg-[hsl(38_100%_50%_/_0.1)]"
                    : "border-[hsl(120_60%_20%)] hover:border-[hsl(120_100%_50%)]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span
                      className={`text-sm ${
                        user.status === "critical"
                          ? "terminal-text-red"
                          : user.status === "warning"
                          ? "terminal-text-amber"
                          : "terminal-text"
                      }`}
                    >
                      [{user.initials}] {profile?.displayName}
                    </span>
                  </div>
                  <div
                    className={`text-xs font-mono ${
                      user.status === "critical"
                        ? "terminal-text-red"
                        : user.status === "warning"
                        ? "terminal-text-amber"
                        : "terminal-text-dim"
                    }`}
                  >
                    TTL: {formatTimeRemaining(user.timeRemaining || 0)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <JourneyMap steps={getJourneySteps()} className="mt-4" />
    </div>
  );

  const renderProfileView = () => {
    const user = nearbyUsers.find((u) => u.id === selectedProfile);
    const profile = selectedProfile ? SIMULATED_PROFILES[selectedProfile] : null;

    if (!user || !profile) {
      return (
        <div className="px-4 py-6 max-w-lg mx-auto">
          <div className="terminal-text-red">ERROR: PROFILE_NOT_FOUND</div>
        </div>
      );
    }

    return (
      <div className="px-4 py-6 space-y-4 max-w-lg mx-auto">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentView("radar")}
            className="terminal-text text-sm hover:terminal-text-amber"
          >
            {"<"} BACK
          </button>
          <span className="terminal-text text-sm uppercase">/ PROFILE_VIEW</span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="terminal-card p-4 space-y-4"
        >
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <div className="terminal-text-amber text-xs mb-1">CONTACT_ID: {user.id}</div>
              <div className="terminal-text text-xl">{profile.displayName}</div>
              {profile.phoneticName && (
                <div className="terminal-text-dim text-sm italic">
                  /{profile.phoneticName}/
                </div>
              )}
            </div>
            <div
              className={`px-2 py-1 border text-xs ${
                user.status === "critical"
                  ? "border-[hsl(0_100%_50%)] terminal-text-red"
                  : user.status === "warning"
                  ? "border-[hsl(38_100%_50%)] terminal-text-amber"
                  : "border-[hsl(120_100%_50%)] terminal-text"
              }`}
            >
              TTL: {formatTimeRemaining(user.timeRemaining || 0)}
            </div>
          </div>

          {/* Bio */}
          <div>
            <div className="terminal-text-dim text-xs mb-1">BIO:</div>
            <div className="terminal-text text-sm">{profile.shortBio}</div>
          </div>

          {/* Interests */}
          <div>
            <div className="terminal-text-dim text-xs mb-2">INTERESTS:</div>
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((interest) => (
                <span
                  key={interest}
                  className="px-2 py-1 border border-[hsl(120_60%_30%)] terminal-text-dim text-xs"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>

          {/* Metadata */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[hsl(120_60%_20%)]">
            <div>
              <div className="terminal-text-dim text-xs">RELATION:</div>
              <div className="terminal-text text-sm">{profile.relation}</div>
            </div>
            {profile.tableNumber && (
              <div>
                <div className="terminal-text-dim text-xs">TABLE:</div>
                <div className="terminal-text text-sm">#{profile.tableNumber}</div>
              </div>
            )}
          </div>

          {/* Conversation starter */}
          <div className="p-3 border border-[hsl(38_100%_50%)] bg-[hsl(38_100%_50%_/_0.05)]">
            <div className="terminal-text-amber text-xs mb-1">
              CONVERSATION_STARTER:
            </div>
            <div className="terminal-text text-sm">
              "Ask about their experience with {profile.interests[0]}!"
            </div>
          </div>
        </motion.div>

        <JourneyMap steps={getJourneySteps()} />
      </div>
    );
  };

  return (
    <TerminalLayout title={`PROXIMITY_SCANNER // ${TEST_EVENT.code}`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {currentView === "main" && renderMainView()}
          {currentView === "search" && renderSearchView()}
          {currentView === "code-entry" && renderCodeEntryView()}
          {currentView === "radar" && renderRadarView()}
          {currentView === "profile" && renderProfileView()}
        </motion.div>
      </AnimatePresence>
    </TerminalLayout>
  );
}
