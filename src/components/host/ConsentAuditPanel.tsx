import { useEffect, useState } from "react";
import { MobileCard } from "@/components/ui/MobileCard";
import { Chip } from "@/components/ui/Chip";
import { MobileButton } from "@/components/ui/MobileButton";
import {
  ShieldCheck, ShieldAlert, RefreshCw, ChevronDown, ChevronUp,
  Lock, Unlock, Eye, UserCheck, Link2, FileText
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getUserFriendlyError } from "@/lib/errorHandler";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

type ConsentEntry = {
  id: string;
  user_id: string | null;
  display_name: string;
  target_user_id: string | null;
  consent_type: string | null;
  status: string | null;
  action: string | null;
  scopes: string[] | null;
  event_context: any;
  created_at: string;
  entry_hash: string | null;
  prev_hash: string | null;
};

type ChainStatus = {
  total_entries: number;
  valid_entries: number;
  chain_intact: boolean;
};

const consentTypeConfig: Record<string, { icon: typeof Lock; label: string; color: string }> = {
  EVENT_CHECKIN: { icon: UserCheck, label: "Event Check-in", color: "text-primary" },
  PROXIMITY_TRACKING: { icon: Eye, label: "Proximity Tracking", color: "text-amber-600" },
  PROFILE_SHARING: { icon: Link2, label: "Profile Sharing", color: "text-blue-600" },
  CONNECTION_REQUEST: { icon: Link2, label: "Connection Request", color: "text-emerald-600" },
  PROFILE_VISIBILITY: { icon: Eye, label: "Profile Visibility", color: "text-violet-600" },
  PROXIMITY_DISCOVERY: { icon: Eye, label: "Proximity Discovery", color: "text-orange-600" },
  DATA_EXPORT: { icon: FileText, label: "Data Export", color: "text-slate-600" },
  ACCOUNT_DELETION: { icon: ShieldAlert, label: "Account Deletion", color: "text-destructive" },
};

export function ConsentAuditPanel({ eventId }: { eventId: string }) {
  const [entries, setEntries] = useState<ConsentEntry[]>([]);
  const [chainStatus, setChainStatus] = useState<ChainStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    fetchData();
  }, [eventId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ledgerRes, chainRes] = await Promise.all([
        supabase.rpc("get_event_consent_ledger", { p_event_id: eventId }),
        supabase.rpc("verify_event_consent_chain", { p_event_id: eventId }),
      ]);

      if (ledgerRes.error) throw ledgerRes.error;
      if (chainRes.error) throw chainRes.error;

      setEntries((ledgerRes.data as ConsentEntry[]) || []);
      const chainData = chainRes.data as ChainStatus[] | ChainStatus | null;
      if (Array.isArray(chainData) && chainData.length > 0) {
        setChainStatus(chainData[0]);
      } else if (chainData && !Array.isArray(chainData)) {
        setChainStatus(chainData);
      }
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setVerifying(true);
    try {
      const { data, error } = await supabase.rpc("verify_event_consent_chain", { p_event_id: eventId });
      if (error) throw error;
      const result = Array.isArray(data) ? data[0] : data;
      setChainStatus(result as ChainStatus);
      if ((result as ChainStatus)?.chain_intact) {
        toast.success("Chain integrity verified — all entries valid");
      } else {
        toast.error("Chain integrity compromised — potential tampering detected");
      }
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setVerifying(false);
    }
  };

  // Group entries by user
  const userGroups = entries.reduce<Record<string, { name: string; entries: ConsentEntry[] }>>((acc, entry) => {
    const key = entry.user_id || "unknown";
    if (!acc[key]) acc[key] = { name: entry.display_name, entries: [] };
    acc[key].entries.push(entry);
    return acc;
  }, {});

  const filteredEntries = filter === "all"
    ? entries
    : entries.filter((e) => e.consent_type === filter);

  const uniqueTypes = [...new Set(entries.map((e) => e.consent_type).filter(Boolean))];

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-6 h-6 border-3 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Chain Integrity Banner */}
      <MobileCard
        variant="elevated"
        className={`space-y-3 border-l-4 ${
          chainStatus?.chain_intact
            ? "border-l-emerald-500"
            : chainStatus
            ? "border-l-destructive"
            : "border-l-muted-foreground"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {chainStatus?.chain_intact ? (
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
              </div>
            ) : chainStatus ? (
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-destructive" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-muted-foreground" />
              </div>
            )}
            <div>
              <h3 className="font-semibold text-sm">
                {chainStatus?.chain_intact
                  ? "Chain Integrity Verified"
                  : chainStatus
                  ? "Integrity Compromised"
                  : "Not Yet Verified"}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {chainStatus
                  ? `${chainStatus.valid_entries} / ${chainStatus.total_entries} entries valid`
                  : "Run verification to check"}
              </p>
            </div>
          </div>
          <MobileButton
            variant="outline"
            size="sm"
            onClick={handleVerify}
            disabled={verifying}
            className="shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${verifying ? "animate-spin" : ""}`} />
            {verifying ? "Verifying" : "Verify"}
          </MobileButton>
        </div>

        {chainStatus && (
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/50">
            <div className="text-center">
              <p className="text-lg font-bold tabular-nums">{chainStatus.total_entries}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold tabular-nums text-emerald-600">{chainStatus.valid_entries}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Valid</p>
            </div>
            <div className="text-center">
              <p className={`text-lg font-bold tabular-nums ${
                chainStatus.total_entries - chainStatus.valid_entries > 0 ? "text-destructive" : "text-muted-foreground"
              }`}>
                {chainStatus.total_entries - chainStatus.valid_entries}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Invalid</p>
            </div>
          </div>
        )}
      </MobileCard>

      {/* Filter Chips */}
      {uniqueTypes.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setFilter("all")}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === "all"
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            All ({entries.length})
          </button>
          {uniqueTypes.map((type) => {
            const config = consentTypeConfig[type!] || { label: type, color: "text-muted-foreground" };
            const count = entries.filter((e) => e.consent_type === type).length;
            return (
              <button
                key={type}
                onClick={() => setFilter(type!)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  filter === type
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {config.label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* User-grouped view */}
      {entries.length === 0 ? (
        <MobileCard variant="glass" className="text-center py-10">
          <Lock className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No consent entries recorded yet</p>
          <p className="text-xs text-muted-foreground mt-1">Entries appear when guests check in</p>
        </MobileCard>
      ) : (
        <div className="space-y-2">
          {Object.entries(userGroups).map(([userId, group]) => {
            const isExpanded = expandedUser === userId;
            const userEntries = filter === "all"
              ? group.entries
              : group.entries.filter((e) => e.consent_type === filter);

            if (userEntries.length === 0) return null;

            const latestStatus = group.entries[0]?.status;
            const initials = group.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <MobileCard key={userId} variant="elevated" className="overflow-hidden">
                <button
                  onClick={() => setExpandedUser(isExpanded ? null : userId)}
                  className="w-full flex items-center justify-between gap-3 p-0 text-left"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-xs font-semibold text-primary">{initials}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{group.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {userEntries.length} consent {userEntries.length === 1 ? "entry" : "entries"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Chip
                      variant={latestStatus === "GRANTED" ? "success" : "default"}
                      size="sm"
                    >
                      {latestStatus === "GRANTED" ? (
                        <Lock className="w-3 h-3 mr-0.5" />
                      ) : (
                        <Unlock className="w-3 h-3 mr-0.5" />
                      )}
                      {latestStatus}
                    </Chip>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 pt-3 border-t border-border/50 space-y-2">
                        {userEntries.map((entry, idx) => {
                          const typeConfig = consentTypeConfig[entry.consent_type || ""] || {
                            icon: FileText,
                            label: entry.consent_type || "Unknown",
                            color: "text-muted-foreground",
                          };
                          const Icon = typeConfig.icon;

                          return (
                            <div
                              key={entry.id}
                              className="flex items-start gap-3 pl-1 relative"
                            >
                              {/* Timeline connector */}
                              {idx < userEntries.length - 1 && (
                                <div className="absolute left-[11px] top-6 bottom-0 w-px bg-border" />
                              )}
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                entry.status === "GRANTED" ? "bg-emerald-500/10" : "bg-destructive/10"
                              }`}>
                                <Icon className={`w-3 h-3 ${typeConfig.color}`} />
                              </div>
                              <div className="flex-1 min-w-0 pb-2">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="text-xs font-medium">{typeConfig.label}</p>
                                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                                    entry.status === "GRANTED"
                                      ? "bg-emerald-500/10 text-emerald-700"
                                      : "bg-destructive/10 text-destructive"
                                  }`}>
                                    {entry.status}
                                  </span>
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-0.5">
                                  {format(new Date(entry.created_at), "MMM d, yyyy · h:mm:ss a")}
                                </p>
                                {entry.scopes && entry.scopes.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {entry.scopes.map((scope) => (
                                      <span
                                        key={scope}
                                        className="text-[9px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono"
                                      >
                                        {scope}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {entry.entry_hash && (
                                  <p className="text-[9px] text-muted-foreground/60 font-mono mt-1 truncate" title={entry.entry_hash}>
                                    🔗 {entry.entry_hash.slice(0, 16)}…
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </MobileCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
