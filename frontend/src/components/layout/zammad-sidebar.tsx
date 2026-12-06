import React, { useEffect, useState } from 'react';
import {
  LayoutGrid,
  Layers,
  PlusCircle,
  BookOpen,
  Search,
  Bell,
  Settings,
  LogOut,
  Hexagon,
  CheckSquare,
  FileSpreadsheet,
  ClipboardList,
  Boxes,
  FileText,
  Award,
  Users,
  Laptop,
  UserPlus,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useWorkspaceStore } from '../../stores/workspace.store';
import { useAuthStore } from '../../stores/auth.store';
import { useNotificationsStore } from '../../stores/notifications.store';
import { isHrOnboardingAuthorized } from '../../data/hr-onboarding-config';

interface SidebarItem {
  id: string;
  icon: React.ElementType;
  label: string;
  action: () => void;
  isActive?: boolean;
}

function SidebarTooltip({ label, visible }: { label: string; visible: boolean }) {
  if (!visible) return null;
  return (
    <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 z-[100] pointer-events-none">
      <div className="bg-gray-900 text-white text-xs font-medium px-2.5 py-1.5 rounded-md shadow-lg whitespace-nowrap">
        {label}
        <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900" />
      </div>
    </div>
  );
}

function SidebarIconButton({
  icon: Icon,
  label,
  isActive,
  onClick,
  badge,
  className,
}: {
  icon: React.ElementType;
  label: string;
  isActive?: boolean;
  onClick: () => void;
  badge?: number;
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          'relative w-full flex items-center justify-center h-11 transition-colors duration-150',
          isActive
            ? 'text-white bg-white/10'
            : 'text-gray-400 hover:text-white hover:bg-white/5',
          className,
        )}
      >
        {/* Active indicator bar */}
        {isActive && (
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-blue-400 rounded-r-full" />
        )}
        <Icon className="w-5 h-5" strokeWidth={1.8} />
        {badge !== undefined && badge > 0 && (
          <span className="absolute top-1.5 right-2.5 min-w-[16px] h-4 flex items-center justify-center bg-red-500 text-[10px] text-white font-bold rounded-full px-1">
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </button>
      <SidebarTooltip label={label} visible={hovered} />
    </div>
  );
}

export function ZammadSidebar() {
  const { sidebarPanel, toggleSidebarPanel, openTab, activeTabId, tabs } = useWorkspaceStore();
  const { user } = useAuthStore();
  const [avatarHovered, setAvatarHovered] = useState(false);

  const isEmployee = user?.role === 'EMPLOYEE';
  const isHod = user?.role === 'HOD';
  const isItManager = user?.role === 'IT_MANAGER';
  const isItAssistant = user?.role === 'IT_ASSISTANT';
  const isSysAdmin = user?.role === 'SYSTEM_ADMIN';
  const isItStaff = isItManager || isItAssistant || isSysAdmin;
  const canAccessHrOnboarding = isHrOnboardingAuthorized(user);
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const fetchNotifications = useNotificationsStore((s) => s.fetchNotifications);

  useEffect(() => {
    if (user?.id) {
      fetchNotifications();
    }
  }, [user?.id, fetchNotifications]);

  const handleDashboard = () => {
    openTab({
      id: 'dashboard',
      type: 'dashboard',
      label: isEmployee ? 'Self-Service Desk' : isHod ? 'Department Command' : 'Dashboard',
    });
  };

  const handleOverviews = () => {
    toggleSidebarPanel('overviews');
  };

  const handleNewTicket = () => {
    openTab({
      id: 'ticket-create',
      type: 'ticket-create',
      label: isEmployee || isHod ? 'Submit Request' : 'New Ticket',
    });
  };

  const handleKnowledgeBase = () => {
    openTab({ id: 'knowledge-base', type: 'knowledge-base', label: 'Knowledge Base' });
  };

  const handleHodAssetRequests = () => {
    openTab({
      id: 'hod-asset-requests',
      type: 'hod-asset-requests',
      label: 'Dept Asset Requests',
    });
  };

  const handleHodAssets = () => {
    openTab({
      id: 'hod-assets',
      type: 'hod-assets',
      label: 'Dept IT Assets',
    });
  };

  const handleSearch = () => {
    // Focus the search input in tab bar - dispatch custom event
    window.dispatchEvent(new CustomEvent('sci:focus-search'));
  };

  const handleNotifications = () => {
    toggleSidebarPanel('notifications');
  };

  const handleSettings = () => {
    openTab({ id: 'settings', type: 'settings', label: 'System Settings' });
  };

  const handlePurchaseRecords = () => {
    openTab({
      id: 'asset-purchase-records',
      type: 'asset-purchase-records',
      label: 'Asset Purchase Record',
    });
  };

  const handleAssetRequest = () => {
    openTab({
      id: 'asset-request',
      type: 'asset-request',
      label: 'Request IT Asset',
    });
  };

  const handleTasks = () => {
    openTab({ id: 'daily-tasks', type: 'tasks', label: 'Daily Tasks' });
  };

  const handleStaffDirectory = () => {
    openTab({
      id: 'staff-directory',
      type: 'staff-directory',
      label: 'Staff & Asset Directory',
    });
  };

  const isDashboardActive = activeTabId === 'dashboard';
  const isOverviewsActive = sidebarPanel === 'overviews';
  const isNewTicketActive = activeTabId === 'ticket-create';
  const isKbActive = activeTabId === 'knowledge-base';
  const isPurchaseRecordsActive = activeTabId === 'asset-purchase-records';
  const isStaffDirectoryActive = activeTabId === 'staff-directory';
  const isHrOnboardingActive = activeTabId === 'hr-onboarding';
  const isAssetRequestActive = activeTabId === 'asset-request';
  const isHodAssetRequestsActive = activeTabId === 'hod-asset-requests';
  const isHodAssetsActive = activeTabId === 'hod-assets';
  const isTasksActive = activeTabId === 'daily-tasks';
  const isNotificationsActive = sidebarPanel === 'notifications';
  const isDepartmentHeadsActive = activeTabId === 'admin';
  const isSettingsActive = activeTabId === 'settings';
  const isProfileActive = activeTabId === 'profile';

  const userInitials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
    : 'U';

  return (
    <div className="flex flex-col w-14 h-full bg-[#1b1e28] flex-shrink-0 select-none">
      {/* Logo */}
      <div className="flex items-center justify-center h-14 border-b border-white/10">
        <button
          onClick={handleDashboard}
          title={isEmployee ? 'Self-Service Dashboard' : isHod ? 'Department Command' : 'Dashboard'}
          className={`w-8 h-8 rounded-lg flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer ${
            isHod
              ? 'bg-gradient-to-br from-amber-500 to-yellow-600'
              : 'bg-gradient-to-br from-blue-500 to-indigo-600'
          }`}
        >
          {isHod ? (
            <Award className="w-4.5 h-4.5 text-white" strokeWidth={2.2} />
          ) : (
            <Hexagon className="w-4.5 h-4.5 text-white" strokeWidth={2.2} />
          )}
        </button>
      </div>

      {/* Main nav */}
      <nav className="flex-1 flex flex-col pt-2 gap-0.5">
        <SidebarIconButton
          icon={LayoutGrid}
          label={
            isEmployee
              ? 'Self-Service Dashboard'
              : isHod
              ? 'Department Command Center'
              : isSysAdmin
              ? 'Command Center'
              : 'Operations Dashboard'
          }
          isActive={isDashboardActive}
          onClick={handleDashboard}
        />
        <SidebarIconButton
          icon={Layers}
          label={isEmployee || isHod ? 'My Support Tickets' : 'Ticket Queues'}
          isActive={isOverviewsActive}
          onClick={handleOverviews}
        />
        {!isItManager && (
          <SidebarIconButton
            icon={PlusCircle}
            label={isEmployee || isHod ? 'Submit Request' : 'New Ticket'}
            isActive={isNewTicketActive}
            onClick={handleNewTicket}
          />
        )}
        <SidebarIconButton
          icon={BookOpen}
          label="Knowledge Base"
          isActive={isKbActive}
          onClick={handleKnowledgeBase}
        />

        {/* HOD Specific Navigation Links */}
        {isHod && (
          <>
            <SidebarIconButton
              icon={FileText}
              label="Department Asset Requests"
              isActive={isHodAssetRequestsActive}
              onClick={handleHodAssetRequests}
            />
            <SidebarIconButton
              icon={Boxes}
              label="Department IT Assets"
              isActive={isHodAssetsActive}
              onClick={handleHodAssets}
            />
          </>
        )}

        {/* Employee Personal Assigned Assets */}
        {isEmployee && (
          <SidebarIconButton
            icon={Laptop}
            label="My Assigned IT Assets"
            isActive={activeTabId === 'my-assets'}
            onClick={() =>
              openTab({
                id: 'my-assets',
                type: 'my-assets',
                label: 'My IT Assets',
              })
            }
          />
        )}

        {/* IT Asset Request for Employee or HOD */}
        {(isEmployee || isHod) && (
          <SidebarIconButton
            icon={ClipboardList}
            label="Request IT Asset"
            isActive={isAssetRequestActive}
            onClick={handleAssetRequest}
          />
        )}

        {/* HR Onboarding Desk (Anuki, Chenuki, Imalka & Admins) */}
        {canAccessHrOnboarding && (
          <SidebarIconButton
            icon={UserPlus}
            label="HR Onboarding (Admit New Member)"
            isActive={isHrOnboardingActive}
            onClick={() =>
              openTab({
                id: 'hr-onboarding',
                type: 'hr-onboarding',
                label: 'HR Onboarding',
              })
            }
          />
        )}

        {/* IT Assets Inventory for IT Staff & Admins */}
        {isItStaff && (
          <SidebarIconButton
            icon={Boxes}
            label="IT Assets & Hardware Inventory"
            isActive={activeTabId === 'it-assets' || activeTabId === 'assets'}
            onClick={() =>
              openTab({
                id: 'it-assets',
                type: 'it-assets',
                label: 'IT Assets Inventory',
              })
            }
          />
        )}

        {isItStaff && (
          <SidebarIconButton
            icon={FileSpreadsheet}
            label="Asset Purchase Record"
            isActive={isPurchaseRecordsActive}
            onClick={handlePurchaseRecords}
          />
        )}
        {(isItManager || isSysAdmin) && (
          <SidebarIconButton
            icon={Award}
            label="Department Heads (HODs)"
            isActive={isDepartmentHeadsActive}
            onClick={() =>
              openTab({
                id: 'admin',
                type: 'admin',
                label: 'Department Heads (HODs)',
              })
            }
          />
        )}
        {(isItManager || isSysAdmin) && (
          <SidebarIconButton
            icon={Users}
            label="Staff & Asset Directory"
            isActive={isStaffDirectoryActive}
            onClick={handleStaffDirectory}
          />
        )}
        {!isEmployee && !isHod && (
          <SidebarIconButton
            icon={CheckSquare}
            label="Daily Operational Tasks"
            isActive={isTasksActive}
            onClick={handleTasks}
          />
        )}
        <SidebarIconButton
          icon={Search}
          label="Search"
          onClick={handleSearch}
        />
      </nav>

      {/* Divider */}
      <div className="mx-3 border-t border-white/10" />

      {/* Bottom section */}
      <div className="flex flex-col py-2 gap-0.5">
        <SidebarIconButton
          icon={Bell}
          label="Notifications"
          isActive={isNotificationsActive}
          onClick={handleNotifications}
          badge={unreadCount}
        />
        {(isSysAdmin || isItManager) && (
          <SidebarIconButton
            icon={Settings}
            label="System Settings"
            isActive={isSettingsActive}
            onClick={handleSettings}
          />
        )}

        {/* User avatar -> Open Profile */}
        <div className="relative flex items-center justify-center py-2">
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                openTab({
                  id: 'profile',
                  type: 'profile',
                  label: 'My Profile',
                })
              }
              onMouseEnter={() => setAvatarHovered(true)}
              onMouseLeave={() => setAvatarHovered(false)}
              title="My Profile & Account"
              className={cn(
                'w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white text-xs font-semibold hover:ring-2 hover:ring-white/40 transition-all cursor-pointer',
                isProfileActive && 'ring-2 ring-blue-400',
              )}
            >
              {userInitials}
            </button>
            {/* Online status dot */}
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#1b1e28] pointer-events-none" />
          </div>
          <SidebarTooltip label="My Profile & Sign Out" visible={avatarHovered} />
        </div>
      </div>
    </div>
  );
}
