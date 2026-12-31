import { useState } from 'react';
import {
  ChevronDown,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { useToast } from './ToastProvider';
import { NAV_ITEMS } from '../config/navigation';
import { Avatar } from './UI';
import { ROLE_LABELS } from '../utils/helpers';
import { UI_TEXT, getGroupLabel, getNavLabel } from '../utils/i18n';

export default function Sidebar() {
  const {
    activeModule,
    navigate,
    allowedModules,
    currentUser,
    bookmarks,
    toggleMenuBookmark,
    appearance,
    updateAppearance,
    language,
  } = useApp();
  const { showToast } = useToast();
  const t = UI_TEXT[language];
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [hoveredTooltip, setHoveredTooltip] = useState<{ label: string; top: number; left: number } | null>(null);

  const isCompact = appearance.sidebarCollapsed;
  const visibleItems = NAV_ITEMS.filter(item => allowedModules.includes(item.id));
  const groups = Array.from(new Set(visibleItems.map(i => i.group)));

  // Mobile bottom navigation shows up to 4 main modules + "Menu"
  const primaryMobileItems = visibleItems.slice(0, 4);

  const handleSelect = (id: typeof activeModule) => {
    navigate(id);
    setDrawerOpen(false);
  };

  const toggleGroup = (group: string) => {
    setCollapsedGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar (Feature 53) */}
      <motion.aside
        animate={{ width: isCompact ? 74 : 258 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0 no-print select-none relative"
      >
        {/* Brand Header */}
        <div className={`h-16 border-b border-slate-200 dark:border-slate-800 flex items-center shrink-0 ${isCompact ? 'justify-center px-2' : 'justify-between px-4'}`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary-500 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
              1
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <div className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-tight truncate">
                  SMPN 1
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Sistem Informasi
                </div>
              </div>
            )}
          </div>
          {!isCompact && (
            <button
              type="button"
              onClick={() => updateAppearance({ sidebarCollapsed: true })}
              title="Kecilkan sidebar"
              aria-label="Kecilkan sidebar"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              <PanelLeftClose size={17} />
            </button>
          )}
        </div>

        {/* Expand button when compact */}
        {isCompact && (
          <div className="pt-3 flex justify-center shrink-0">
            <button
              type="button"
              onClick={() => updateAppearance({ sidebarCollapsed: false })}
              title="Perluas sidebar"
              aria-label="Perluas sidebar"
              className="p-2 rounded-lg text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-500/15 transition-colors cursor-pointer"
            >
              <PanelLeftOpen size={17} />
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        <nav className={`flex-1 overflow-y-auto overflow-x-hidden py-4 ${isCompact ? 'px-2 space-y-3' : 'px-3 space-y-4'}`}>
          {groups.map(group => {
            const items = visibleItems.filter(i => i.group === group);
            const isGroupClosed = !isCompact && !!collapsedGroups[group];
            return (
              <div key={group}>
                {!isCompact ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group)}
                    className="w-full px-3 mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
                  >
                    <span>{getGroupLabel(group, language)}</span>
                    <ChevronDown
                      size={13}
                      className={`transition-transform duration-200 ${isGroupClosed ? '-rotate-90' : ''}`}
                    />
                  </button>
                ) : (
                  <div className="mx-2 mb-2 border-t border-slate-100 dark:border-slate-800 first:hidden" />
                )}

                <AnimatePresence initial={false}>
                  {!isGroupClosed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-0.5 overflow-hidden"
                    >
                      {items.map(item => {
                        const Icon = item.icon;
                        const isActive = activeModule === item.id;
                        const isFav = bookmarks.menuIds.includes(item.id);
                        return (
                          <div
                            key={item.id}
                            className={`group relative flex items-center rounded-lg transition-colors ${
                              isActive
                                ? 'bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                            }`}
                          >
                            {/* Active blue left indicator */}
                            {isActive && (
                              <motion.span
                                layoutId="sidebar-active-indicator"
                                className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-primary-500"
                              />
                            )}
                            <button
                              type="button"
                              title={isCompact ? getNavLabel(item.id, item.label, language) : undefined}
                              aria-label={getNavLabel(item.id, item.label, language)}
                              onClick={() => handleSelect(item.id)}
                              onMouseEnter={e => {
                                if (!isCompact) return;
                                const rect = e.currentTarget.getBoundingClientRect();
                                setHoveredTooltip({
                                  label: getNavLabel(item.id, item.label, language),
                                  top: rect.top + rect.height / 2,
                                  left: rect.right + 10,
                                });
                              }}
                              onMouseLeave={() => setHoveredTooltip(null)}
                              className={`flex-1 min-w-0 flex items-center cursor-pointer ${
                                isCompact
                                  ? 'justify-center py-2.5 px-2'
                                  : 'gap-3 pl-3 pr-1 py-2 text-[13px]'
                              } ${isActive ? 'font-semibold' : 'font-medium'}`}
                            >
                              <Icon
                                size={18}
                                className={`shrink-0 ${
                                  isActive
                                    ? 'text-primary-500 dark:text-primary-400'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              />
                              {!isCompact && <span className="truncate">{getNavLabel(item.id, item.label, language)}</span>}
                            </button>

                            {!isCompact && (
                              <button
                                type="button"
                                onClick={() => {
                                  toggleMenuBookmark(item.id);
                                  showToast(
                                    isFav
                                      ? `${item.label} dihapus dari favorit.`
                                      : `${item.label} ditambahkan ke favorit.`,
                                    'info'
                                  );
                                }}
                                title={isFav ? 'Hapus dari favorit' : 'Tandai favorit'}
                                aria-label={isFav ? `Hapus ${item.label} dari favorit` : `Tandai ${item.label} sebagai favorit`}
                                className={`p-1.5 mr-1 rounded-md transition-opacity cursor-pointer shrink-0 ${
                                  isFav
                                    ? 'text-amber-500 opacity-100'
                                    : 'text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 hover:text-amber-500'
                                }`}
                              >
                                <Star size={13} fill={isFav ? 'currentColor' : 'none'} />
                              </button>
                            )}

                          </div>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* User Footer */}
        {currentUser && (
          <div
            className={`p-3 border-t border-slate-200 dark:border-slate-800 flex items-center shrink-0 ${
              isCompact ? 'justify-center' : 'gap-3 px-4'
            }`}
            title={isCompact ? `${currentUser.name} · ${ROLE_LABELS[currentUser.role]}` : undefined}
          >
            <Avatar name={currentUser.name} size="sm" />
            {!isCompact && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {ROLE_LABELS[currentUser.role]} · {currentUser.username}
                </div>
              </div>
            )}
          </div>
        )}
      </motion.aside>

      {/* Unclipped Fixed Tooltip for Compact Sidebar (Feature 53) */}
      {isCompact && hoveredTooltip && (
        <div
          style={{ top: hoveredTooltip.top, left: hoveredTooltip.left }}
          className="hidden lg:block pointer-events-none fixed -translate-y-1/2 z-[80] px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-lg"
        >
          {hoveredTooltip.label}
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-40 flex items-center justify-around px-1 no-print">
        {primaryMobileItems.map(item => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex flex-col items-center justify-center gap-1 min-w-[56px] h-12 rounded-xl transition-colors cursor-pointer ${
                isActive
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon size={19} />
              <span className="text-[10px] font-medium whitespace-nowrap">{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={`flex flex-col items-center justify-center gap-1 min-w-[56px] h-12 rounded-xl transition-colors cursor-pointer ${
            drawerOpen ? 'text-primary-600 dark:text-primary-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <MoreHorizontal size={19} />
          <span className="text-[10px] font-medium whitespace-nowrap">Menu</span>
        </button>
      </nav>

      {/* Mobile "Menu" Bottom Sheet */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/70 flex items-end no-print"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={e => e.stopPropagation()}
              className="w-full max-h-[82vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-t-2xl border-t border-slate-200 dark:border-slate-800 p-5"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{t.allMenus}</h3>
                  {currentUser && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {currentUser.name} · {ROLE_LABELS[currentUser.role]}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Tutup menu"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pb-4">
                {visibleItems.map(item => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-primary-50 dark:bg-primary-500/15 border-primary-200 dark:border-primary-700 text-primary-600 dark:text-primary-400'
                          : 'bg-slate-50/60 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <Icon size={17} className="shrink-0" />
                      <span className="truncate">{getNavLabel(item.id, item.label, language)}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
