import { MobileCard } from "@/components/ui/MobileCard";
import { Chip } from "@/components/ui/Chip";
import { demoEventStats } from "@/data/demoHostInsights";
import {
  Users, Mail, MailOpen, CheckCircle2, XCircle, HelpCircle,
  Clock, TrendingUp, Building2, UserX, BarChart3
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Area, AreaChart,
  Legend
} from "recharts";

const COLORS = [
  "hsl(var(--primary))",
  "hsl(270, 40%, 60%)",
  "hsl(45, 90%, 50%)",
  "hsl(142, 60%, 45%)",
  "hsl(0, 70%, 55%)",
  "hsl(200, 70%, 50%)",
];

function StatCard({ icon, label, value, sub, color }: {
  icon: React.ReactNode; label: string; value: string | number; sub?: string; color?: string;
}) {
  return (
    <MobileCard variant="glass" className="py-3 px-3 text-center space-y-1">
      <div className="flex items-center justify-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-[10px] font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-2xl font-bold" style={{ color: color || "hsl(var(--foreground))" }}>{value}</p>
      {sub && <p className="text-[10px] text-muted-foreground">{sub}</p>}
    </MobileCard>
  );
}

export function EventStatsPanel() {
  const s = demoEventStats;

  const rsvpPieData = [
    { name: "Yes", value: s.rsvpYes },
    { name: "No", value: s.rsvpNo },
    { name: "Maybe", value: s.rsvpMaybe },
    { name: "Pending", value: s.rsvpPending },
  ];
  const rsvpColors = ["hsl(142, 60%, 45%)", "hsl(0, 70%, 55%)", "hsl(45, 90%, 50%)", "hsl(var(--muted-foreground))"];

  return (
    <div className="space-y-5">
      {/* Event header */}
      <div className="text-center space-y-1">
        <h3 className="text-lg font-bold text-foreground">{s.eventName}</h3>
        <p className="text-xs text-muted-foreground">{s.venue} · {new Date(s.eventDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
      </div>

      {/* ─── Registration Overview ─── */}
      <div>
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5" /> Registration
        </h4>
        <div className="grid grid-cols-3 gap-2">
          <StatCard icon={<Mail className="w-3 h-3" />} label="Sent" value={s.invitationsSent} />
          <StatCard icon={<MailOpen className="w-3 h-3" />} label="Opened" value={s.invitationsOpened} sub={`${s.openRate}% open rate`} color="hsl(var(--primary))" />
          <StatCard icon={<CheckCircle2 className="w-3 h-3" />} label="Registered" value={s.totalRegistered} color="hsl(142, 60%, 45%)" />
        </div>
      </div>

      {/* ─── RSVP Breakdown (pie) ─── */}
      <MobileCard variant="elevated" className="space-y-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <BarChart3 className="w-3.5 h-3.5" /> RSVP Breakdown
        </h4>
        <div className="flex items-center gap-4">
          <div className="w-28 h-28 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={rsvpPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={28}
                  outerRadius={48}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {rsvpPieData.map((_, i) => (
                    <Cell key={i} fill={rsvpColors[i]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-1.5">
            {rsvpPieData.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: rsvpColors[i] }} />
                  <span className="text-foreground font-medium">{item.name}</span>
                </div>
                <span className="font-bold text-foreground">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </MobileCard>

      {/* ─── Attendance Stats ─── */}
      <div>
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" /> Attendance
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <StatCard icon={<Users className="w-3 h-3" />} label="Attended" value={s.actualAttendees} color="hsl(var(--primary))" />
          <StatCard icon={<TrendingUp className="w-3 h-3" />} label="Rate" value={`${s.attendanceRate}%`} sub="of registered" color="hsl(142, 60%, 45%)" />
          <StatCard icon={<UserX className="w-3 h-3" />} label="No-Shows" value={s.noShows} color="hsl(0, 70%, 55%)" />
          <StatCard icon={<Building2 className="w-3 h-3" />} label="Capacity" value={`${s.capacityUtilization}%`} sub={`${s.actualAttendees}/${s.venueCapacity}`} color="hsl(45, 90%, 50%)" />
        </div>
      </div>

      {/* ─── Check-In Timeline (area chart) ─── */}
      <MobileCard variant="elevated" className="space-y-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" /> Check-In Timeline
        </h4>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={s.checkInTimeline} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
              <defs>
                <linearGradient id="checkInGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="time" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
              <RechartsTooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 12,
                  fontSize: 11,
                }}
                formatter={(value: number, name: string) => [value, name === "cumulative" ? "Total Arrived" : "New Arrivals"]}
              />
              <Area type="monotone" dataKey="cumulative" stroke="hsl(var(--primary))" fill="url(#checkInGrad)" strokeWidth={2} />
              <Bar dataKey="arrivals" fill="hsl(270, 40%, 60%)" radius={[3, 3, 0, 0]} barSize={14} opacity={0.7} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </MobileCard>

      {/* ─── RSVP Response Timeline (line chart) ─── */}
      <MobileCard variant="elevated" className="space-y-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5" /> RSVP Response Curve
        </h4>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={[...s.rsvpTimeline].reverse()} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="daysOut"
                tick={{ fontSize: 9 }}
                stroke="hsl(var(--muted-foreground))"
                tickFormatter={(v) => v === 0 ? "Day" : `${v}d`}
                reversed
              />
              <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
              <RechartsTooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 12,
                  fontSize: 11,
                }}
                labelFormatter={(v) => v === 0 ? "Event Day" : `${v} days before`}
                formatter={(value: number) => [value, "Responses"]}
              />
              <Line type="monotone" dataKey="responses" stroke="hsl(142, 60%, 45%)" strokeWidth={2} dot={{ r: 3, fill: "hsl(142, 60%, 45%)" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </MobileCard>

      {/* ─── Attendance by Group (bar chart) ─── */}
      <MobileCard variant="elevated" className="space-y-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" /> Attendance by Group
        </h4>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={s.relationBreakdown} layout="vertical" margin={{ top: 5, right: 15, bottom: 5, left: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis dataKey="group" type="category" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" width={80} />
              <RechartsTooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 12,
                  fontSize: 11,
                }}
              />
              <Bar dataKey="invited" fill="hsl(var(--muted-foreground))" opacity={0.3} radius={[0, 3, 3, 0]} barSize={12} name="Invited" />
              <Bar dataKey="attended" fill="hsl(var(--primary))" radius={[0, 3, 3, 0]} barSize={12} name="Attended" />
              <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </MobileCard>

      {/* ─── Invite Channel Performance ─── */}
      <MobileCard variant="elevated" className="space-y-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5" /> Channel Performance
        </h4>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={s.inviteChannels} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="channel" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
              <RechartsTooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 12,
                  fontSize: 11,
                }}
              />
              <Bar dataKey="sent" fill="hsl(var(--muted-foreground))" opacity={0.3} radius={[3, 3, 0, 0]} name="Sent" />
              <Bar dataKey="opened" fill="hsl(270, 40%, 60%)" radius={[3, 3, 0, 0]} name="Opened" />
              <Bar dataKey="rsvpd" fill="hsl(142, 60%, 45%)" radius={[3, 3, 0, 0]} name="RSVP'd" />
              <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </MobileCard>

      {/* ─── Guest Source Breakdown ─── */}
      <MobileCard variant="elevated" className="space-y-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Guest Sources</h4>
        <div className="space-y-2">
          {s.guestSources.map((src, i) => {
            const pct = Math.round((src.count / s.invitationsSent) * 100);
            return (
              <div key={src.source} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{src.source}</span>
                  <span className="text-muted-foreground">{src.count} ({pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-muted/40 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: COLORS[i % COLORS.length],
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </MobileCard>
    </div>
  );
}
