import React, { useEffect, useState } from 'react';
import {
  X,
  RefreshCw,
  Inbox,
  UserCheck,
  AlertOctagon,
  Clock,
  CheckCircle2,
  ShoppingBag,
  Check,
  Users,
  FileText,
  Laptop,
  Boxes,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useWorkspaceStore } from '../../stores/workspace.store';
import { useAuthStore } from '../../stores/auth.store';
import { api } from '../../lib/api';

interface OverviewCount {
  myAssigned: number;
  unassigned: number;
  allOpen: number;
  pending: number;
  critical: number;
  resolved: number;
}

export function ZammadSecondaryPanel() {
  const { sidebarPanel, setSidebarPanel, openTab } = useWorkspaceStore();
  const { user } = useAuthStore();
  const isEmployee = user?.role === 'EMPLOYEE';
  const isHod = user?.role === 'HOD';
  const isEndUser = isEmployee || isHod;
  const isSysAdmin = user?.role === 'SYSTEM_ADMIN';
  const [counts, setCounts] = useState<OverviewCount>({
    myAssigned: 0,
    unassigned: 0,
    allOpen: 0,
    pending: 0,
    critical: 0,
    resolved: 0,
  });
  const [loading, setLoading] = useState(false);

  const fetchCounts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/tickets/stats');
      if (res.data) {
        setCounts({
          myAssigned: res.data.myAssigned ?? 0,
          unassigned: res.data.unassigned ?? res.data.NEW ?? 0,
          allOpen: res.data.allOpen ?? ((res.data.NEW || 0) + (res.data.ASSIGNED || 0) + (res.data.IN_PROGRESS || 0)),
          pending: res.data.PENDING ?? 0,
          critical: (res.data.overdue || 0) + (res.data.ESCALATED || 0),
          resolved: (res.data.RESOLVED || 0) + (res.data.CLOSED || 0),
        });
      }
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sidebarPanel === 'overviews') {
      fetchCounts();
      const interval = setInterval(fetchCounts, 15000);
      return () => clearInterval(interval);
    }
  }, [sidebarPanel]);

  if (!sidebarPanel) return null;

  const handleSelectOverview = (filterKey: string, label: string) => {
    openTab({
      id: `overview-${filterKey}`,
      type: 'overview',
      label: label,
      entityId: filterKey,
    });
  };

  const handleOpenModule = (moduleId: string, label: string, type: any) => {
    openTab({
      id: moduleId,
      type: type,
      label: label,
    });
  };

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0 select-none z-30 transition-all duration-200">
      {/* Panel Header */}
      <div className="h-12 px-4 border-b border-slate-800 flex items-center justify-between text-slate-200">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {sidebarPanel === 'overviews' && (isEndUser ? 'My Helpdesk' : isSysAdmin ? 'SysAdmin Console' : 'Ticket Queues')}
          {sidebarPanel === 'notifications' && 'Notifications'}
          {sidebarPanel === 'recent' && 'Recent Work'}
        </span>
        <div className="flex items-center gap-1">
          {sidebarPanel === 'overviews' && (
            <button
              onClick={fetchCounts}
              title="Refresh counts"
              className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            >
              <RefreshCw className={cn('w-3.5 h-3.5', loading && 'animate-spin')} />
            </button>
          )}
          <button
            onClick={() => setSidebarPanel(null)}
            title="Close panel"
            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto py-2 text-xs">
        {sidebarPanel === 'overviews' && (
          <div className="space-y-4 px-2">
            {isEndUser ? (
              <>
                <div>
                  <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {isHod ? 'My Executive Helpdesk' : 'My Helpdesk'}
                  </p>
                  <div className="space-y-0.5">
                    <button
                      onClick={() => handleSelectOverview('all_open', 'Open Tickets')}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#F26522]" />
                        <span>Open Tickets</span>
                      </div>
                      <span className="bg-orange-950 text-orange-300 border border-orange-800/80 px-1.5 py-0.2 rounded-full text-[10px] font-semibold">
                        {counts.allOpen}
                      </span>
                    </button>

                    <button
                      onClick={() => handleSelectOverview('pending', 'Waiting on IT / Pending')}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-yellow-400" />
                        <span>Waiting / Pending</span>
                      </div>
                      <span className="bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded-full text-[10px]">
                        {counts.pending}
                      </span>
                    </button>

                    <button
                      onClick={() => handleSelectOverview('resolved', 'Closed / Resolved')}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Closed / Resolved</span>
                      </div>
                      <span className="bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded-full text-[10px]">
                        {counts.resolved}
                      </span>
                    </button>
                  </div>
                </div>

                <div>
                  <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {isHod ? 'Department & Self Service' : 'Self Service'}
                  </p>
                  <div className="space-y-0.5">
                    {isHod ? (
                      <>
                        <button
                          onClick={() => handleOpenModule('hod-asset-requests', 'Dept Asset Requests', 'hod-asset-requests')}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5 text-amber-400" />
                          <span>Dept Asset Requests</span>
                        </button>
                        <button
                          onClick={() => handleOpenModule('hod-assets', 'Dept IT Assets', 'hod-assets')}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                        >
                          <Boxes className="w-3.5 h-3.5 text-purple-400" />
                          <span>Department IT Assets</span>
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleOpenModule('my-assets', 'My IT Assets', 'my-assets')}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                      >
                        <Laptop className="w-3.5 h-3.5 text-indigo-400" />
                        <span>My Assigned IT Assets</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleOpenModule('knowledge-base', 'Knowledge Base', 'knowledge-base')}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-400" />
                      <span>Self-Help Guides &amp; FAQs</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Core Queues
                  </p>
                  <div className="space-y-0.5">
                    <button
                      onClick={() => handleSelectOverview('my_assigned', 'My Assigned')}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-3.5 h-3.5 text-blue-400" />
                        <span>My Assigned</span>
                      </div>
                      <span className="bg-blue-950 text-blue-300 border border-blue-800/80 px-1.5 py-0.2 rounded-full text-[10px] font-semibold">
                        {counts.myAssigned}
                      </span>
                    </button>

                    <button
                      onClick={() => handleSelectOverview('unassigned', 'Unassigned & Open')}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Inbox className="w-3.5 h-3.5 text-amber-400" />
                        <span>Unassigned</span>
                      </div>
                      <span className="bg-amber-950 text-amber-300 border border-amber-800/80 px-1.5 py-0.2 rounded-full text-[10px] font-semibold">
                        {counts.unassigned}
                      </span>
                    </button>

                    <button
                      onClick={() => handleSelectOverview('all_open', 'All Open Tickets')}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        <span>All Open</span>
                      </div>
                      <span className="bg-emerald-950 text-emerald-300 border border-emerald-800/80 px-1.5 py-0.2 rounded-full text-[10px] font-semibold">
                        {counts.allOpen}
                      </span>
                    </button>

                    <button
                      onClick={() => handleSelectOverview('pending', 'Pending Tickets')}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-yellow-400" />
                        <span>Pending (Paused)</span>
                      </div>
                      <span className="bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded-full text-[10px]">
                        {counts.pending}
                      </span>
                    </button>

                    <button
                      onClick={() => handleSelectOverview('critical', 'Critical & Escalated')}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
                        <span>Escalated P1</span>
                      </div>
                      <span className="bg-rose-950 text-rose-300 border border-rose-800/80 px-1.5 py-0.2 rounded-full text-[10px] font-bold">
                        {counts.critical}
                      </span>
                    </button>

                    <button
                      onClick={() => handleSelectOverview('resolved', 'Resolved / Closed')}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>Closed Archive</span>
                      </div>
                      <span className="bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded-full text-[10px]">
                        {counts.resolved}
                      </span>
                    </button>

                    <button
                      onClick={() => handleSelectOverview('by_department', 'Department Tickets')}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-orange-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Boxes className="w-3.5 h-3.5 text-[#F26522]" />
                        <span>Department-Wise Tickets</span>
                      </div>
                    </button>
                  </div>
                </div>

                {isSysAdmin && (
                  <div>
                    <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-purple-400">
                      SysAdmin Management
                    </p>
                    <div className="space-y-0.5">
                      <button
                        onClick={() => handleOpenModule('it-assets', 'IT Assets Inventory', 'it-assets')}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-purple-200 hover:bg-purple-950/50 hover:text-white transition-colors"
                      >
                        <Boxes className="w-3.5 h-3.5 text-blue-400" />
                        <span>IT Hardware & Assets Inventory</span>
                      </button>
                      <button
                        onClick={() =>
                          openTab({
                            id: 'admin',
                            type: 'admin',
                            label: 'Staff & Role Access',
                            entityId: 'users',
                          })
                        }
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-purple-200 hover:bg-purple-950/50 hover:text-white transition-colors"
                      >
                        <Users className="w-3.5 h-3.5 text-purple-400" />
                        <span>Staff & Role Access</span>
                      </button>
                      <button
                        onClick={() =>
                          openTab({
                            id: 'settings',
                            type: 'settings',
                            label: 'Security & Audit Logs',
                            entityId: 'security',
                          })
                        }
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-purple-200 hover:bg-purple-950/50 hover:text-white transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-purple-400" />
                        <span>System Audit Logs</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {sidebarPanel === 'notifications' && (
          <div className="p-3 space-y-3">
            <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800">
              <span className="text-[11px]">3 Unread</span>
              <button className="text-[11px] text-blue-400 hover:underline flex items-center gap-1">
                <Check className="w-3 h-3" /> Mark all read
              </button>
            </div>

            <div className="space-y-2">
              <div
                onClick={() =>
                  openTab({
                    id: 'ticket-INC-1002',
                    type: 'ticket-detail',
                    label: '#INC-1002',
                    entityId: 'INC-1002',
                    status: 'IN_PROGRESS',
                    priority: 'P1',
                  })
                }
                className="p-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-rose-400 text-[11px]">P1 Escalation</span>
                  <span className="text-[10px] text-slate-400">2m ago</span>
                </div>
                <p className="text-slate-200 text-xs font-medium line-clamp-1">
                  Primary Payment Gateway 502 Bad Gateway
                </p>
                <p className="text-slate-400 text-[11px]">Sarah assigned ticket to you.</p>
              </div>

              <div
                onClick={() =>
                  openTab({
                    id: 'ticket-INC-1004',
                    type: 'ticket-detail',
                    label: '#INC-1004',
                    entityId: 'INC-1004',
                    status: 'PENDING',
                    priority: 'P2',
                  })
                }
                className="p-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-amber-400 text-[11px]">SLA Warning</span>
                  <span className="text-[10px] text-slate-400">14m ago</span>
                </div>
                <p className="text-slate-200 text-xs font-medium line-clamp-1">
                  Customer replied with diagnostic logs
                </p>
                <p className="text-slate-400 text-[11px]">Ticket #INC-1004 SLA timer resumed.</p>
              </div>

              <div
                onClick={() =>
                  openTab({
                    id: 'ticket-INC-1007',
                    type: 'ticket-detail',
                    label: '#INC-1007',
                    entityId: 'INC-1007',
                    status: 'RESOLVED',
                    priority: 'P3',
                  })
                }
                className="p-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-400 text-[11px]">Resolved</span>
                  <span className="text-[10px] text-slate-400">1h ago</span>
                </div>
                <p className="text-slate-200 text-xs font-medium line-clamp-1">
                  VPN Certificate Revocation & Re-issue
                </p>
                <p className="text-slate-400 text-[11px]">Marked as resolved by David Tech.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

