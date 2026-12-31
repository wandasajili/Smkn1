import { useState, useMemo, useEffect, useRef, FormEvent } from 'react';
import { Send, Plus, Check, CheckCheck, MessageSquare } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { formatDateTimeID, formatRelativeTime } from '../utils/helpers';
import {
  Avatar,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';

export default function PesanWaliKelas() {
  const {
    currentUser,
    chatThreads,
    chatMessages,
    students,
    teachers,
    createChatThread,
    sendChatMessage,
    markThreadRead,
  } = useApp();
  const { showToast } = useToast();

  const visibleThreads = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'ortu' && currentUser.linkedStudentId) {
      return chatThreads.filter(t => t.studentId === currentUser.linkedStudentId || t.parentUserId === currentUser.id);
    }
    if (currentUser.role === 'guru' && currentUser.linkedTeacherId) {
      return chatThreads.filter(t => t.teacherId === currentUser.linkedTeacherId);
    }
    return chatThreads;
  }, [chatThreads, currentUser]);

  const [activeThreadId, setActiveThreadId] = useState<string>(visibleThreads[0]?.id || '');
  const [replyText, setReplyText] = useState('');
  const [newModalOpen, setNewModalOpen] = useState(false);

  const [newStudentId, setNewStudentId] = useState(
    currentUser?.role === 'ortu' && currentUser.linkedStudentId
      ? currentUser.linkedStudentId
      : students[0]?.id || ''
  );
  const [newTeacherId, setNewTeacherId] = useState(teachers[0]?.id || '');
  const [newSubject, setNewSubject] = useState('');
  const [newFirstMsg, setNewFirstMsg] = useState('');

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeThreadId && visibleThreads.length > 0) {
      setActiveThreadId(visibleThreads[0].id);
    }
  }, [visibleThreads, activeThreadId]);

  useEffect(() => {
    if (activeThreadId) {
      markThreadRead(activeThreadId);
    }
  }, [activeThreadId, markThreadRead, chatMessages.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThreadId, chatMessages.length]);

  const activeThread = visibleThreads.find(t => t.id === activeThreadId);
  const activeMessages = chatMessages.filter(m => m.threadId === activeThreadId);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!activeThreadId || !replyText.trim()) return;
    sendChatMessage(activeThreadId, replyText);
    setReplyText('');
  };

  const handleCreateThread = (e: FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newFirstMsg.trim()) {
      showToast('Subjek dan pesan awal wajib diisi.', 'error');
      return;
    }
    const id = createChatThread(newStudentId, newTeacherId, newSubject.trim(), newFirstMsg.trim());
    setActiveThreadId(id);
    setNewModalOpen(false);
    setNewSubject('');
    setNewFirstMsg('');
    showToast('Percakapan baru berhasil dikirim.');
  };

  return (
    <ModuleWrapper
      title="Pesan Wali Kelas"
      subtitle="Komunikasi dua arah antara Orang Tua dan Wali Kelas tersimpan otomatis di browser"
      action={
        <button type="button" onClick={() => setNewModalOpen(true)} className={btnPrimaryClass}>
          <Plus size={16} /> Pesan Baru
        </button>
      }
    >
      <div className={`${cardClass} overflow-hidden grid lg:grid-cols-12 min-h-[540px]`}>
        {/* Thread List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col">
          <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200">
            Daftar Percakapan ({visibleThreads.length})
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto max-h-[300px] lg:max-h-[490px]">
            {visibleThreads.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Belum ada percakapan. Klik &ldquo;Pesan Baru&rdquo; untuk memulai.
              </div>
            ) : (
              visibleThreads.map(th => {
                const student = students.find(s => s.id === th.studentId);
                const msgs = chatMessages.filter(m => m.threadId === th.id);
                const lastMsg = msgs[msgs.length - 1];
                const unread = msgs.filter(m => m.senderId !== currentUser?.id && !m.read).length;
                const isSelected = th.id === activeThreadId;
                const displayName =
                  currentUser?.role === 'ortu' ? th.teacherName : th.parentName;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setActiveThreadId(th.id)}
                    className={`w-full p-4 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-primary-50/70 dark:bg-primary-500/15'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <Avatar name={displayName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {displayName}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {formatRelativeTime(th.updatedAt)}
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-primary-600 dark:text-primary-400 truncate mt-0.5">
                        {th.subject} {student ? `· ${student.name}` : ''}
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {lastMsg?.text || ''}
                        </p>
                        {unread > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-primary-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                            {unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Conversation Panel */}
        <div className="lg:col-span-8 flex flex-col">
          {!activeThread ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <MessageSquare size={32} className="mb-2 opacity-40" />
              <p className="text-sm font-medium">Pilih percakapan atau buat pesan baru.</p>
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {activeThread.subject}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {activeThread.parentName} ↔ {activeThread.teacherName}
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/60 dark:bg-slate-950/40 max-h-[400px]">
                {activeMessages.map(m => {
                  const isMine = m.senderId === currentUser?.id;
                  return (
                    <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
                          isMine
                            ? 'bg-primary-500 text-white rounded-br-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                        }`}
                      >
                        {!isMine && (
                          <div className="text-[11px] font-bold text-primary-600 dark:text-primary-400 mb-0.5">
                            {m.senderName}
                          </div>
                        )}
                        <p>{m.text}</p>
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400 px-1 tabular-nums">
                        <span>{formatDateTimeID(m.timestamp)}</span>
                        {isMine && (
                          <>
                            <span aria-hidden="true">·</span>
                            {m.read ? (
                              <span className="inline-flex items-center gap-0.5 text-primary-500 font-medium">
                                <CheckCheck size={12} /> Dibaca
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5">
                                <Check size={12} /> Terkirim
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2 bg-white dark:bg-slate-900">
                <input
                  type="text"
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  placeholder="Tulis balasan pesan..."
                  className={inputClass}
                />
                <button type="submit" disabled={!replyText.trim()} className={btnPrimaryClass}>
                  <Send size={15} /> Kirim
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* New Thread Modal */}
      <Modal open={newModalOpen} onClose={() => setNewModalOpen(false)} title="Mulai Percakapan Baru">
        <form onSubmit={handleCreateThread} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Siswa Terkait</label>
              <select
                value={newStudentId}
                disabled={currentUser?.role === 'ortu'}
                onChange={e => setNewStudentId(e.target.value)}
                className={inputClass}
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.class})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Guru / Wali Kelas</label>
              <select
                value={newTeacherId}
                onChange={e => setNewTeacherId(e.target.value)}
                className={inputClass}
              >
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} {t.homeroomClass ? `(Wali ${t.homeroomClass})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Topik / Subjek *</label>
            <input
              type="text"
              required
              value={newSubject}
              onChange={e => setNewSubject(e.target.value)}
              className={inputClass}
              placeholder="Contoh: Konsultasi tugas semester"
            />
          </div>
          <div>
            <label className={labelClass}>Pesan *</label>
            <textarea
              rows={4}
              required
              value={newFirstMsg}
              onChange={e => setNewFirstMsg(e.target.value)}
              className={`${inputClass} resize-none`}
              placeholder="Tulis pesan Anda kepada wali kelas / orang tua..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setNewModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Kirim Pesan
            </button>
          </div>
        </form>
      </Modal>
    </ModuleWrapper>
  );
}
