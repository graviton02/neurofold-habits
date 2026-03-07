"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card } from "./ui/card";

type Tab = "profile" | "stats" | "actions";

const DEFAULT_STAT_NAMES = {
  cognition: "Cognition",
  body: "Body",
  discipline: "Discipline",
  creation: "Creation",
};

const STAT_COLORS = {
  cognition: "text-cyan-400",
  body: "text-green-400",
  discipline: "text-yellow-400",
  creation: "text-orange-400",
};

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const settings = useQuery(api.queries.getSettings);
  const profile = useQuery(api.queries.getProfile);
  const updateSettings = useMutation(api.mutations.updateSettings);
  const updateActionTemplates = useMutation(
    api.mutations.updateActionTemplates
  );

  const [localStatNames, setLocalStatNames] = useState<
    typeof DEFAULT_STAT_NAMES
  >(settings?.statNames || DEFAULT_STAT_NAMES);
  const [activeActionStat, setActiveActionStat] = useState<keyof typeof STAT_COLORS>("cognition");
  const [newActionName, setNewActionName] = useState("");
  const [newActionXp, setNewActionXp] = useState(10);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">(
    "idle"
  );

  const handleStatNameChange = (
    statId: keyof typeof DEFAULT_STAT_NAMES,
    value: string
  ) => {
    setLocalStatNames((prev) => ({
      ...prev,
      [statId]: value,
    }));
  };

  const handleSaveStatNames = async () => {
    setSaveStatus("saving");
    try {
      await updateSettings({ statNames: localStatNames });
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (error) {
      console.error("Failed to save settings:", error);
      setSaveStatus("idle");
    }
  };

  const handleAddActionTemplate = async () => {
    if (!newActionName.trim() || newActionXp <= 0) return;

    const currentTemplates =
      settings?.actionTemplates[activeActionStat] || [];
    const updatedTemplates = [
      ...currentTemplates,
      { name: newActionName.trim(), xpValue: newActionXp },
    ];

    try {
      await updateActionTemplates({
        statId: activeActionStat,
        templates: updatedTemplates,
      });
      setNewActionName("");
      setNewActionXp(10);
    } catch (error) {
      console.error("Failed to add action template:", error);
    }
  };

  const handleRemoveActionTemplate = async (index: number) => {
    const currentTemplates =
      settings?.actionTemplates[activeActionStat] || [];
    const updatedTemplates = currentTemplates.filter((_, i) => i !== index);

    try {
      await updateActionTemplates({
        statId: activeActionStat,
        templates: updatedTemplates,
      });
    } catch (error) {
      console.error("Failed to remove action template:", error);
    }
  };

  if (!settings || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-pixel text-sm text-cyan-400 animate-pulse">
          LOADING SETTINGS...
        </p>
      </div>
    );
  }

  return (
    <div className="crt-overlay h-screen flex flex-col overflow-y-auto p-4 md:p-6">
      {/* Header */}
      <header className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="font-pixel text-lg md:text-xl text-cyan-400">
            &gt; SYSTEM.SETTINGS()
          </h1>
          <Link
            href="/app"
            className="font-pixel text-xs px-2 py-1 border-2 border-white/20 text-white/60 hover:border-cyan-400 hover:text-cyan-400 transition-all"
          >
            [BACK]
          </Link>
        </div>
        <div className="h-[1px] bg-gradient-to-r from-cyan-400/50 to-transparent mb-4" />
      </header>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {(["profile", "stats", "actions"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`font-pixel text-xs md:text-sm px-3 py-2 border-2 transition-all ${
              activeTab === tab
                ? "border-cyan-400 bg-cyan-400/10 text-cyan-400 shadow-lg shadow-cyan-400/50"
                : "border-white/20 text-white/60 hover:border-white/40 hover:text-white/80"
            }`}
          >
            [{tab.toUpperCase()}]
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 space-y-4">
        {/* Profile Tab */}
        {activeTab === "profile" && (
          <Card className="bg-black/40 border-white/10 p-6">
            <div className="space-y-6">
              <div>
                <p className="font-pixel text-xs text-white/60 mb-2">
                  [PROFILE STATUS]
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-black/60 p-4 border border-white/20">
                    <p className="font-pixel text-[10px] text-white/40 mb-1">
                      LEVEL
                    </p>
                    <p className="font-pixel text-2xl text-cyan-400">
                      {profile.level}
                    </p>
                  </div>
                  <div className="bg-black/60 p-4 border border-white/20">
                    <p className="font-pixel text-[10px] text-white/40 mb-1">
                      TOTAL XP
                    </p>
                    <p className="font-pixel text-xl text-cyan-400">
                      {profile.totalXp.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="font-pixel text-xs text-white/60 mb-3">
                  [STAT BREAKDOWN]
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {(
                    Object.entries(STAT_COLORS) as [
                      keyof typeof STAT_COLORS,
                      string,
                    ][]
                  ).map(([statId, colorClass]) => (
                    <div
                      key={statId}
                      className="bg-black/60 p-3 border border-white/20"
                    >
                      <p className="font-pixel text-[9px] text-white/40 mb-1">
                        {localStatNames[
                          statId as keyof typeof DEFAULT_STAT_NAMES
                        ].toUpperCase()}
                      </p>
                      <p className={`font-pixel text-lg ${colorClass}`}>
                        {profile.levelByStat[statId as keyof typeof DEFAULT_STAT_NAMES]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Stats Tab */}
        {activeTab === "stats" && (
          <Card className="bg-black/40 border-white/10 p-6">
            <div className="space-y-6">
              <p className="font-pixel text-xs text-white/60">
                [CUSTOMIZE STAT NAMES]
              </p>

              <div className="space-y-4">
                {(
                  Object.entries(DEFAULT_STAT_NAMES) as [
                    keyof typeof DEFAULT_STAT_NAMES,
                    string,
                  ][]
                ).map(([statId, defaultName]) => (
                  <div key={statId} className="space-y-2">
                    <label className="font-pixel text-xs text-white/60">
                      {defaultName.toUpperCase()}
                    </label>
                    <input
                      type="text"
                      value={
                        localStatNames[
                          statId as keyof typeof DEFAULT_STAT_NAMES
                        ]
                      }
                      onChange={(e) =>
                        handleStatNameChange(
                          statId as keyof typeof DEFAULT_STAT_NAMES,
                          e.target.value
                        )
                      }
                      className="w-full bg-black/80 border-2 border-white/20 px-3 py-2 font-pixel text-sm text-cyan-400 placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:shadow-lg focus:shadow-cyan-400/30 transition-all"
                      placeholder={defaultName}
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={handleSaveStatNames}
                disabled={saveStatus === "saving"}
                className={`w-full font-pixel text-xs py-3 border-2 transition-all ${
                  saveStatus === "saved"
                    ? "border-green-400 bg-green-400/10 text-green-400"
                    : "border-cyan-400 bg-cyan-400/10 text-cyan-400 hover:shadow-lg hover:shadow-cyan-400/50"
                }`}
              >
                {saveStatus === "saving"
                  ? "> SAVING..."
                  : saveStatus === "saved"
                    ? "> SAVED ✓"
                    : "> SAVE CHANGES"}
              </button>
            </div>
          </Card>
        )}

        {/* Actions Tab */}
        {activeTab === "actions" && (
          <Card className="bg-black/40 border-white/10 p-6">
            <div className="space-y-6">
              <p className="font-pixel text-xs text-white/60">
                [ACTION TEMPLATES]
              </p>

              {/* Stat Selector */}
              <div className="flex gap-2 flex-wrap">
                {(
                  Object.keys(STAT_COLORS) as (keyof typeof STAT_COLORS)[]
                ).map((statId) => (
                  <button
                    key={statId}
                    onClick={() =>
                      setActiveActionStat(
                        statId as keyof typeof STAT_COLORS
                      )
                    }
                    className={`font-pixel text-xs px-3 py-2 border-2 transition-all ${
                      activeActionStat === statId
                        ? "border-cyan-400 bg-cyan-400/10 text-cyan-400"
                        : "border-white/20 text-white/60 hover:border-white/40"
                    }`}
                  >
                    {localStatNames[
                      activeActionStat === statId
                        ? (statId as keyof typeof DEFAULT_STAT_NAMES)
                        : (statId as keyof typeof DEFAULT_STAT_NAMES)
                    ]}
                  </button>
                ))}
              </div>

              {/* Action Templates List */}
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {(
                  settings.actionTemplates[activeActionStat] || []
                ).map((template, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center bg-black/60 p-3 border border-white/20"
                  >
                    <div>
                      <p className="font-pixel text-sm text-cyan-400">
                        {template.name}
                      </p>
                      <p className="font-pixel text-xs text-white/50">
                        {template.xpValue} XP
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveActionTemplate(idx)}
                      className="font-pixel text-xs px-2 py-1 border border-red-400/50 text-red-400 hover:bg-red-400/10 transition-all"
                    >
                      REMOVE
                    </button>
                  </div>
                ))}
              </div>

              {/* Add New Template */}
              <div className="space-y-3 bg-black/60 p-4 border border-white/20">
                <p className="font-pixel text-xs text-white/60">
                  [ADD NEW TEMPLATE]
                </p>
                <input
                  type="text"
                  value={newActionName}
                  onChange={(e) => setNewActionName(e.target.value)}
                  placeholder="Action name..."
                  className="w-full bg-black/80 border-2 border-white/20 px-3 py-2 font-pixel text-sm text-cyan-400 placeholder-white/30 focus:border-cyan-400 focus:outline-none transition-all"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={newActionXp}
                    onChange={(e) => setNewActionXp(Math.max(1, parseInt(e.target.value) || 10))}
                    min="1"
                    className="flex-1 bg-black/80 border-2 border-white/20 px-3 py-2 font-pixel text-sm text-cyan-400 focus:border-cyan-400 focus:outline-none transition-all"
                  />
                  <button
                    onClick={handleAddActionTemplate}
                    className="font-pixel text-xs px-4 py-2 border-2 border-green-400 bg-green-400/10 text-green-400 hover:shadow-lg hover:shadow-green-400/50 transition-all"
                  >
                    ADD
                  </button>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
