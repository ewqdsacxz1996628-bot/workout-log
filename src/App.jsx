import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  Plus,
  Copy,
  Check,
  Share2,
  Eye,
  Edit3,
  Trash2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Calendar,
  X,
  RefreshCw,
  Dumbbell,
  Activity,
  Flame,
  Info,
  HeartPulse,
  MessageSquare,
  Clock,
  GripVertical,
  SlidersHorizontal,
  RotateCcw,
  LogIn,
  LogOut,
  Cloud,
} from 'lucide-react';

// ==========================================
// 0. Firebase 初始化（使用你的專屬設定）
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyAo7vHHHqUaICYkjq8WxqnSLUwqp7fzU5c",
  authDomain: "workout-log-371dc.firebaseapp.com",
  projectId: "workout-log-371dc",
  storageBucket: "workout-log-371dc.firebasestorage.app",
  messagingSenderId: "335347031613",
  appId: "1:335347031613:web:e6329df7a5490a4948d454"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const googleProvider = new GoogleAuthProvider();
const APP_ID = 'workout-log-v1';

// ==========================================
// 1. 靜態設定與動作庫
// ==========================================

const CATEGORY_META = {
  push: {
    id: 'push',
    label: '推日',
    short: '推',
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
    dot: 'bg-orange-500',
    defaultPart: 'chest',
  },
  pull: {
    id: 'pull',
    label: '拉日',
    short: '拉',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
    defaultPart: 'back',
  },
  leg: {
    id: 'leg',
    label: '腿日',
    short: '腿',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
    defaultPart: 'legs',
  },
  cardio: {
    id: 'cardio',
    label: '有氧',
    short: '有',
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
    dot: 'bg-sky-500',
    defaultPart: 'cardio',
  },
  other: {
    id: 'other',
    label: '其他',
    short: '他',
    bg: 'bg-violet-50',
    text: 'text-violet-700',
    border: 'border-violet-200',
    dot: 'bg-violet-500',
    defaultPart: 'core',
  },
};

const getCategoryDisplayLabel = (log) => {
  if (log?.category === 'other' && log?.customCategory?.trim()) {
    return log.customCategory.trim();
  }
  return CATEGORY_META[log?.category]?.label || CATEGORY_META.push.label;
};

const PHASE_META = {
  bulk: {
    id: 'bulk',
    label: '增肌期',
    short: '增',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
  cut: {
    id: 'cut',
    label: '減脂期',
    short: '減',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
  },
  maintain: {
    id: 'maintain',
    label: '維持期',
    short: '維',
    bg: 'bg-cyan-50',
    text: 'text-cyan-700',
    border: 'border-cyan-200',
  },
};

const BODY_PART_LIBRARY = {
  chest: {
    id: 'chest',
    label: '胸',
    exercises: ['分動式上斜臥推', '坐姿分動式臥推', '啞鈴臥推', '機械上斜推舉'],
  },
  back: {
    id: 'back',
    label: '背',
    exercises: [
      '引體向上',
      '輔助引體向上',
      '滑輪下拉',
      'Cable 坐姿划船',
      '機械划船',
      '單側分動式後拉',
      '啞鈴飛鳥（後束）',
      '機械飛鳥（後束）',
    ],
  },
  shoulder: {
    id: 'shoulder',
    label: '肩',
    exercises: ['機械肩推', '維京槓肩推', '機械側平舉'],
  },
  legs: {
    id: 'legs',
    label: '下肢',
    exercises: [
      '反向哈克深蹲',
      '槓鈴硬舉',
      '相撲硬舉',
      'RDL 硬舉',
      '壺鈴保加利亞分腿蹲',
      '機械臀推',
    ],
  },
  core: {
    id: 'core',
    label: '核心',
    exercises: ['分動式側捲腹', '機械仰臥起坐', '羅馬椅側捲腹', '捲腹踢腿'],
  },
  biceps: {
    id: 'biceps',
    label: '二頭',
    exercises: ['分動式二頭彎舉', '啞鈴斜體二頭彎舉', '傳教士啞鈴彎舉'],
  },
  triceps: {
    id: 'triceps',
    label: '三頭',
    exercises: ['分動式三頭下壓', '單側三頭下拉', '機械三頭訓練', '反握滑輪下壓'],
  },
  cardio: {
    id: 'cardio',
    label: '有氧',
    exercises: ['跑步機 / 爬坡', '飛輪', '划船機', '樓梯機'],
  },
};

const SET_TAG_META = {
  warmup: {
    id: 'warmup',
    label: '熱身組',
    short: '熱身',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
  major: {
    id: 'major',
    label: 'Major sets',
    short: 'Major',
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
  },
  backoff: {
    id: 'backoff',
    label: 'Back-off sets',
    short: 'Back-off',
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
  },
  failure: {
    id: 'failure',
    label: '失敗組',
    short: '失敗組',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
  },
};

const CONDITION_META = {
  sleep: {
    id: 'sleep',
    label: '睡眠品質',
    options: ['睡很飽', '普通', '沒睡好'],
  },
  soreness: {
    id: 'soreness',
    label: '肌肉痠痛',
    options: ['無感', '微痠', '很痠'],
  },
  stress: {
    id: 'stress',
    label: '心理壓力',
    options: ['輕鬆', '普通', '偏高'],
  },
  diet: {
    id: 'diet',
    label: '飲食狀況',
    options: ['充足', '普通', '偏少'],
  },
};

const SUPERSET_LETTERS = ['A', 'B', 'C', 'D', 'E'];
const SUPERSET_NUMBERS = ['1', '2', '3', '4', '5'];
const REST_MINS = [0, 1, 2, 3, 4, 5];
const REST_SECS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

const STORAGE_KEY = 'workout_log_app_v3_data';
const SHARE_KEY = 'workout_log_app_v3_share';
const CUSTOM_EX_KEY = 'workout_log_app_v3_custom_ex';
const EXERCISE_LIB_KEY = 'workout_log_app_v3_exercise_lib';
const BODY_METRICS_KEY = 'workout_log_app_v3_body_metrics';

const INITIAL_BODY_METRICS = [
  { id: 'bm-1', date: '2026-10-22', weight: '72.4', bodyFat: '18.5', muscleMass: '33.2', note: '' },
  { id: 'bm-2', date: '2026-11-01', weight: '72.0', bodyFat: '18.1', muscleMass: '33.5', note: '' },
  { id: 'bm-3', date: '2026-11-09', weight: '71.7', bodyFat: '17.8', muscleMass: '33.6', note: '' },
  { id: 'bm-4', date: '2026-11-12', weight: '71.5', bodyFat: '17.6', muscleMass: '33.8', note: '晨起空腹' },
];

// ==========================================
// 2. 工具函式
// ==========================================

const uid = () => Math.random().toString(36).slice(2, 9);

const getTodayStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getTwoWeeksRange = () => {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - 13);
  const fmt = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  return { start: fmt(start), end: fmt(end) };
};

const formatDateShort = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} (${days[d.getDay()]})`;
};

const getGroupKey = (groupStr) => {
  if (!groupStr) return '';
  const match = groupStr.match(/[A-Za-z]/);
  return match ? match[0].toUpperCase() : groupStr.trim();
};

const parseSuperset = (groupStr) => {
  if (!groupStr) return { letter: '', num: '' };
  const match = groupStr.match(/([A-E])([1-5])?/i);
  if (!match) return { letter: '', num: '' };
  return {
    letter: match[1].toUpperCase(),
    num: match[2] || '',
  };
};

const formatRestTime = (seconds) => {
  const sec = parseInt(seconds, 10);
  if (!sec || sec <= 0) return '';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

const groupExercisesForDisplay = (exercises) => {
  const groups = [];
  let i = 0;
  while (i < exercises.length) {
    const ex = exercises[i];
    const gKey = getGroupKey(ex.group);
    if (gKey) {
      const items = [ex];
      let j = i + 1;
      while (j < exercises.length && getGroupKey(exercises[j].group) === gKey) {
        items.push(exercises[j]);
        j++;
      }
      groups.push({
        id: `grp-${gKey}-${ex.id}`,
        groupKey: gKey,
        isSuperset: items.length > 1 || Boolean(ex.group),
        items,
      });
      i = j;
    } else {
      groups.push({
        id: `single-${ex.id}`,
        groupKey: '',
        isSuperset: false,
        items: [ex],
      });
      i++;
    }
  }
  return groups;
};

const reorderGroups = (groups, fromIdx, toIdx, position = 'after') => {
  if (fromIdx === null || toIdx === null || fromIdx === toIdx) return null;
  const nextGroups = [...groups];
  const [moved] = nextGroups.splice(fromIdx, 1);
  let insertIdx = toIdx;
  if (fromIdx < toIdx) insertIdx -= 1;
  if (position === 'after') insertIdx += 1;
  insertIdx = Math.max(0, Math.min(nextGroups.length, insertIdx));
  nextGroups.splice(insertIdx, 0, moved);
  return nextGroups.flatMap((g) => g.items);
};

const convertWeight = (val, fromUnit, toUnit) => {
  const num = parseFloat(val);
  if (isNaN(num)) return 0;
  if (fromUnit === toUnit) return num;
  if (fromUnit === 'lb' && toUnit === 'kg') return num * 0.453592;
  if (fromUnit === 'kg' && toUnit === 'lb') return num / 0.453592;
  return num;
};

const formatAltWeightHint = (val, unit) => {
  const num = parseFloat(val);
  if (!val || isNaN(num) || num <= 0) return '';
  const altUnit = unit === 'lb' ? 'kg' : 'lb';
  const converted = convertWeight(num, unit, altUnit);
  return `≈ ${converted.toFixed(1)} ${altUnit}`;
};

const toggleNoteTagText = (currentNote, label) => {
  const text = (currentNote || '').trim();
  const parts = text
    ? text.split(/\s*[,、，]\s*/).filter(Boolean)
    : [];
  const exists = parts.includes(label);
  const nextParts = exists ? parts.filter((p) => p !== label) : [...parts, label];
  return nextParts.join('、');
};

const findBodyPartForExercise = (name, customExercises = {}) => {
  for (const part of Object.values(BODY_PART_LIBRARY)) {
    if (part.exercises.includes(name)) return part.id;
  }
  for (const [partId, list] of Object.entries(customExercises)) {
    if (Array.isArray(list) && list.includes(name)) return partId;
  }
  return 'other';
};

// ==========================================
// 3. 子元件
// ==========================================

function RestTimePicker({ value, onChange, onClose }) {
  const totalSec = parseInt(value, 10) || 0;
  const curMin = Math.floor(totalSec / 60);
  const curSec = Math.floor((totalSec % 60) / 5) * 5;

  const setTime = (m, s) => {
    onChange(m * 60 + s);
  };

  return (
    <div className="absolute right-0 top-full mt-1.5 z-40 bg-white border border-orange-200 rounded-2xl shadow-xl p-3 w-48 space-y-2">
      <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
        <span>組間休息時間</span>
        <button
          type="button"
          onClick={onClose}
          className="text-orange-500 hover:underline cursor-pointer"
        >
          完成
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <div className="text-[10px] text-center text-slate-400 font-semibold">分鐘</div>
          <div className="h-28 overflow-y-auto snap-y snap-mandatory bg-orange-50/50 rounded-xl border border-orange-100 p-1 space-y-1">
            {REST_MINS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setTime(m, curSec)}
                className={`w-full py-1 rounded-lg text-xs font-bold snap-center transition-colors cursor-pointer ${
                  curMin === m
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-orange-100'
                }`}
              >
                {m} 分
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-[10px] text-center text-slate-400 font-semibold">秒鐘</div>
          <div className="h-28 overflow-y-auto snap-y snap-mandatory bg-orange-50/50 rounded-xl border border-orange-100 p-1 space-y-1">
            {REST_SECS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setTime(curMin, s)}
                className={`w-full py-1 rounded-lg text-xs font-bold snap-center transition-colors cursor-pointer ${
                  curSec === s
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-orange-100'
                }`}
              >
                {String(s).padStart(2, '0')} 秒
              </button>
            ))}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          onChange(0);
          onClose();
        }}
        className="w-full py-1 rounded-lg bg-slate-50 text-[10px] font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-500 cursor-pointer"
      >
        清除休息時間
      </button>
    </div>
  );
}

function AccordionWorkoutCard({
  log,
  isExpanded,
  isCoachView = false,
  onToggle,
  onEdit,
  onRequestDelete,
  onDuplicate,
  onReorderExercises,
  onUpdateLog,
}) {
  const meta = CATEGORY_META[log.category] || CATEGORY_META.push;
  const phaseMeta = log.phase ? PHASE_META[log.phase] : null;
  const totalSets = log.exercises.reduce(
    (sum, ex) =>
      sum +
      (ex.isCardio
        ? 1
        : ex.sets.reduce((s, x) => s + (parseInt(x.count, 10) || 1), 0)),
    0
  );

  const [dragIdx, setDragIdx] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [touchPos, setTouchPos] = useState(null);
  const [editingSetId, setEditingSetId] = useState(null);
  const [originalSetSnapshot, setOriginalSetSnapshot] = useState(null);
  const [openRestId, setOpenRestId] = useState(null);

  useEffect(() => {
    if (!editingSetId) return;
    const handleOutsideClick = (e) => {
      // 手機版（寬度 < 640px 或觸控操作）不支援點擊空白處完成編輯，需點擊打勾按鈕
      if (e.type === 'touchstart' || window.innerWidth < 640) return;
      if (!e.target.closest('[data-inline-editor-box="true"]')) {
        setEditingSetId(null);
        setOriginalSetSnapshot(null);
        setOpenRestId(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [editingSetId]);

  const groups = useMemo(() => groupExercisesForDisplay(log.exercises), [log.exercises]);

  const handleInlineSetUpdate = (exId, setId, field, value) => {
    const nextExercises = log.exercises.map((ex) => {
      if (ex.id !== exId) return ex;
      return {
        ...ex,
        sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)),
      };
    });
    onUpdateLog({ ...log, exercises: nextExercises });
  };

  const handleInlineRevertSet = (exId, setId) => {
    if (!originalSetSnapshot || originalSetSnapshot.id !== setId) return;
    const nextExercises = log.exercises.map((ex) => {
      if (ex.id !== exId) return ex;
      return {
        ...ex,
        sets: ex.sets.map((s) => (s.id === setId ? { ...originalSetSnapshot } : s)),
      };
    });
    onUpdateLog({ ...log, exercises: nextExercises });
  };

  const handleInlineAddSet = (exId) => {
    const nextExercises = log.exercises.map((ex) => {
      if (ex.id !== exId) return ex;
      const last = ex.sets[ex.sets.length - 1] || {
        weight: '',
        reps: '10',
        count: '1',
        rest: 0,
      };
      const newSet = {
        id: uid(),
        weight: last.weight,
        reps: last.reps,
        count: '1',
        rest: last.rest || 0,
        tag: '',
        note: '',
      };
      setOriginalSetSnapshot({ ...newSet });
      setEditingSetId(newSet.id);
      return { ...ex, sets: [...ex.sets, newSet] };
    });
    onUpdateLog({ ...log, exercises: nextExercises });
  };

  const handleInlineRemoveSet = (exId, setId) => {
    const nextExercises = log.exercises.map((ex) => {
      if (ex.id !== exId) return ex;
      return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) };
    });
    onUpdateLog({ ...log, exercises: nextExercises });
    if (editingSetId === setId) setEditingSetId(null);
  };

  const handleDragStart = (e, idx) => {
    setDragIdx(idx);
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', String(idx));
    } catch {}
  };

  const handleDragOver = (e, idx) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    const position = e.clientY < midY ? 'before' : 'after';
    if (dropTarget?.idx !== idx || dropTarget?.position !== position) {
      setDropTarget({ idx, position });
    }
  };

  const handleDrop = (e, idx) => {
    e.preventDefault();
    const pos = dropTarget?.idx === idx ? dropTarget.position : 'after';
    const reordered = reorderGroups(groups, dragIdx, idx, pos);
    if (reordered) {
      onReorderExercises(log.id, reordered);
    }
    setDragIdx(null);
    setDropTarget(null);
  };

  const handleDragEnd = () => {
    setDragIdx(null);
    setDropTarget(null);
  };

  const handleTouchStart = (e, idx) => {
    if (e.cancelable) e.preventDefault();
    const touch = e.touches[0];
    setDragIdx(idx);
    setTouchPos({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchMove = (e) => {
    if (dragIdx === null) return;
    if (e.cancelable) e.preventDefault();
    const touch = e.touches[0];
    setTouchPos({ x: touch.clientX, y: touch.clientY });
    const el = document.elementFromPoint(touch.clientX, touch.clientY);
    const card = el?.closest('[data-drag-card-idx]');
    if (!card) return;
    const idx = Number(card.getAttribute('data-drag-card-idx'));
    if (isNaN(idx) || idx === dragIdx) return;
    const rect = card.getBoundingClientRect();
    const position = touch.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
    if (dropTarget?.idx !== idx || dropTarget?.position !== position) {
      setDropTarget({ idx, position });
    }
  };

  const handleTouchEnd = () => {
    if (dragIdx !== null && dropTarget) {
      const reordered = reorderGroups(groups, dragIdx, dropTarget.idx, dropTarget.position);
      if (reordered) {
        onReorderExercises(log.id, reordered);
      }
    }
    setDragIdx(null);
    setDropTarget(null);
    setTouchPos(null);
  };

  const draggingGroup = dragIdx !== null ? groups[dragIdx] : null;

  return (
    <div className="bg-white rounded-2xl border border-orange-100 shadow-xs overflow-hidden">
      <div
        onClick={onToggle}
        className="px-4 py-3.5 flex items-center justify-between cursor-pointer hover:bg-orange-50/40 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`px-2.5 py-1 rounded-xl text-xs font-bold border shrink-0 ${meta.bg} ${meta.text} ${meta.border}`}
          >
            {getCategoryDisplayLabel(log)}
          </span>
          <div className="min-w-0 space-y-1">
            <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
              <span className="whitespace-nowrap">{formatDateShort(log.date)}</span>
              {log.label && (
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-200 leading-none">
                  {log.label}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {phaseMeta && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border leading-none shrink-0 ${phaseMeta.bg} ${phaseMeta.text} ${phaseMeta.border}`}
                >
                  {phaseMeta.label}
                </span>
              )}
              {log.condition &&
                Object.values(CONDITION_META).some((m) => log.condition[m.id]) && (
                  <HeartPulse className="w-3.5 h-3.5 text-orange-500 shrink-0" title="有記錄身體狀態" />
                )}
              <span className="text-[11px] text-slate-500 truncate">
                {log.exercises.length} 個動作 · 共 {totalSets} 組
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {!isCoachView && (
            <>
              {isExpanded && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(log);
                  }}
                  className="p-2 rounded-xl text-slate-500 hover:text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer"
                  title="編輯課表"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRequestDelete(log);
                }}
                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                title="刪除課表"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate(log);
                }}
                className="p-2 rounded-xl text-slate-500 hover:text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer"
                title="複製整份課表至今天"
              >
                <Copy className="w-4 h-4" />
              </button>
            </>
          )}
          <div className="p-1 text-slate-400">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </div>

      {/* 展開明細 */}
      {isExpanded && (
        <div className="px-4 pb-4 pt-2 border-t border-orange-100/70 space-y-2.5 bg-[#FFFBF5]">
          {groups.map((grp, gIdx) => {
            const isDragging = dragIdx === gIdx;
            const showTopLine = dropTarget?.idx === gIdx && dropTarget.position === 'before';
            const showBottomLine = dropTarget?.idx === gIdx && dropTarget.position === 'after';

            return (
              <div
                key={grp.id}
                data-drag-card-idx={gIdx}
                draggable={!isCoachView}
                onDragStart={(e) => !isCoachView && handleDragStart(e, gIdx)}
                onDragOver={(e) => !isCoachView && handleDragOver(e, gIdx)}
                onDrop={(e) => !isCoachView && handleDrop(e, gIdx)}
                onDragEnd={handleDragEnd}
                className={`relative rounded-xl bg-white transition-all ${
                  grp.isSuperset
                    ? 'border-2 border-orange-300 shadow-xs divide-y divide-orange-100'
                    : 'border border-orange-100'
                } ${isDragging ? 'opacity-40 scale-[0.99]' : ''} ${
                  showTopLine ? 'border-t-4 border-t-orange-500' : ''
                } ${showBottomLine ? 'border-b-4 border-b-orange-500' : ''}`}
              >
                {grp.items.map((ex, i) => (
                  <div key={ex.id} className="px-3.5 py-2.5 flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-800 flex items-center gap-2 mb-1.5 flex-wrap">
                        <span>{ex.name}</span>
                        {ex.group && (
                          <span className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 text-[10px] font-bold">
                            {ex.group}
                          </span>
                        )}
                      </div>

                      {ex.isCardio ? (
                        <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                          {ex.duration && <span>{ex.duration} 分鐘</span>}
                          {ex.speed && <span>速度 {ex.speed} km/hr</span>}
                          {ex.incline && <span>坡度/阻力 {ex.incline}</span>}
                          {ex.detail && <span className="text-slate-500">{ex.detail}</span>}
                          {!ex.duration && !ex.speed && !ex.incline && !ex.detail && (
                            <span>已完成</span>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-col items-start gap-1.5">
                          {ex.sets.map((s, setIdx) => {
                            const tagMeta = s.tag ? SET_TAG_META[s.tag] : null;
                            const restText = formatRestTime(s.rest);
                            const isEditingThis = editingSetId === s.id;
                            const isLastSet = setIdx === ex.sets.length - 1;

                            if (isEditingThis) {
                              return (
                                <div
                                  key={s.id}
                                  data-inline-editor-box="true"
                                  className="w-full p-2.5 rounded-xl bg-orange-50/80 border border-orange-300 space-y-2 relative"
                                >
                                  <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
                                    <div className="grid grid-cols-3 gap-1.5 flex-1 min-w-[160px]">
                                      <div className="relative">
                                        <input
                                          type="text"
                                          placeholder="重量"
                                          value={s.weight}
                                          onChange={(e) =>
                                            handleInlineSetUpdate(
                                              ex.id,
                                              s.id,
                                              'weight',
                                              e.target.value
                                            )
                                          }
                                          className="w-full pl-2 pr-6 py-1 rounded-lg bg-white border border-orange-200 text-xs font-bold text-slate-800 outline-none focus:border-orange-500"
                                        />
                                        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                                          {ex.unit}
                                        </span>
                                        {formatAltWeightHint(s.weight, ex.unit) && (
                                          <div className="text-[9px] text-slate-400 font-medium pl-1 mt-0.5 leading-none tabular-nums">
                                            {formatAltWeightHint(s.weight, ex.unit)}
                                          </div>
                                        )}
                                      </div>
                                      <div className="relative">
                                        <input
                                          type="text"
                                          placeholder="次數"
                                          value={s.reps}
                                          onChange={(e) =>
                                            handleInlineSetUpdate(
                                              ex.id,
                                              s.id,
                                              'reps',
                                              e.target.value
                                            )
                                          }
                                          className="w-full pl-2 pr-5 py-1 rounded-lg bg-white border border-orange-200 text-xs font-bold text-slate-800 outline-none focus:border-orange-500"
                                        />
                                        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                                          下
                                        </span>
                                      </div>
                                      <div className="relative">
                                        <input
                                          type="text"
                                          placeholder="組數"
                                          value={s.count}
                                          onChange={(e) =>
                                            handleInlineSetUpdate(
                                              ex.id,
                                              s.id,
                                              'count',
                                              e.target.value
                                            )
                                          }
                                          className="w-full pl-2 pr-5 py-1 rounded-lg bg-white border border-orange-200 text-xs font-bold text-slate-800 outline-none focus:border-orange-500"
                                        />
                                        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                                          組
                                        </span>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0 relative">
                                      <button
                                        type="button"
                                        onClick={() => handleInlineRevertSet(ex.id, s.id)}
                                        className="p-1 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                                        title="回復成修改前的內容"
                                      >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingSetId(null);
                                          setOriginalSetSnapshot(null);
                                          setOpenRestId(null);
                                        }}
                                        className="p-1 rounded-lg bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
                                        title="完成"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                      </button>

                                      {ex.sets.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() => handleInlineRemoveSet(ex.id, s.id)}
                                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                                          title="刪除此組"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap gap-1">
                                    {Object.values(SET_TAG_META).map((tag) => {
                                      const isActive =
                                        s.tag === tag.id ||
                                        (s.note || '').includes(tag.label);
                                      return (
                                        <button
                                          key={tag.id}
                                          type="button"
                                          onClick={() => {
                                            const nextNote = toggleNoteTagText(
                                              s.note,
                                              tag.label
                                            );
                                            const nextTag = isActive ? '' : tag.id;
                                            handleInlineSetUpdate(
                                              ex.id,
                                              s.id,
                                              'note',
                                              nextNote
                                            );
                                            handleInlineSetUpdate(
                                              ex.id,
                                              s.id,
                                              'tag',
                                              nextTag
                                            );
                                          }}
                                          className={`px-2 py-0.5 rounded text-[10px] font-semibold border cursor-pointer ${
                                            isActive
                                              ? `${tag.bg} ${tag.text} ${tag.border}`
                                              : 'bg-white text-slate-500 border-slate-200'
                                          }`}
                                        >
                                          {tag.label}
                                        </button>
                                      );
                                    })}
                                  </div>

                                  <input
                                    type="text"
                                    placeholder="備註（選填）..."
                                    value={s.note || ''}
                                    onChange={(e) =>
                                      handleInlineSetUpdate(ex.id, s.id, 'note', e.target.value)
                                    }
                                    className="w-full px-1 py-0.5 bg-transparent border-b border-orange-200 text-[11px] text-slate-700 outline-none focus:border-orange-500"
                                  />
                                </div>
                              );
                            }

                            return (
                              <div key={s.id} className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isCoachView) return;
                                      setOriginalSetSnapshot({ ...s });
                                      setEditingSetId(s.id);
                                    }}
                                    title={isCoachView ? undefined : '點擊直接編輯此組'}
                                    className={`px-2.5 py-1 rounded-lg bg-orange-50/60 border border-orange-100 text-xs text-slate-800 font-medium tabular-nums flex items-center gap-1.5 flex-wrap transition-colors text-left ${
                                      isCoachView
                                        ? 'cursor-default'
                                        : 'hover:bg-orange-100/80 hover:border-orange-300 cursor-pointer'
                                    }`}
                                  >
                                    <span>
                                      {s.weight ? (
                                        <>
                                          <strong className="text-orange-600">{s.weight}</strong>{' '}
                                          <span className="text-[10px] text-slate-500">{ex.unit}</span>
                                          <span className="mx-1 text-slate-400">×</span>
                                        </>
                                      ) : null}
                                      {s.reps} × {s.count}
                                    </span>
                                    {restText && (
                                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white border border-orange-200 text-[10px] font-semibold text-orange-600 leading-none">
                                        <Clock className="w-2.5 h-2.5" />
                                        {restText}
                                      </span>
                                    )}
                                    {tagMeta && (
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold border leading-none ${tagMeta.bg} ${tagMeta.text} ${tagMeta.border}`}
                                      >
                                        {tagMeta.short}
                                      </span>
                                    )}
                                  </button>

                                  {!isCoachView && isLastSet && (
                                    <button
                                      type="button"
                                      onClick={() => handleInlineAddSet(ex.id)}
                                      className="px-2 py-1 rounded-lg border border-dashed border-orange-200 text-[10px] font-bold text-orange-500 hover:bg-orange-50 inline-flex items-center gap-0.5 cursor-pointer shrink-0"
                                      title="新增一組"
                                    >
                                      <Plus className="w-3 h-3" />
                                      組
                                    </button>
                                  )}
                                </div>
                                {s.note && (
                                  <span className="text-[10px] text-slate-500 pl-1">
                                    ↳ {s.note}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {i === 0 && !isCoachView && (
                      <div
                        onTouchStart={(e) => handleTouchStart(e, gIdx)}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                        className="text-slate-300 hover:text-orange-500 cursor-grab active:cursor-grabbing p-2.5 -mr-2 -mt-1 shrink-0 transition-colors touch-none select-none"
                        title={grp.isSuperset ? '拖曳整組超級組' : '拖曳調整順序'}
                      >
                        <GripVertical className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            );
          })}

          {log.condition &&
            Object.values(CONDITION_META).some((m) => log.condition[m.id]) && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.values(CONDITION_META).map((m) =>
                  log.condition[m.id] ? (
                    <span
                      key={m.id}
                      className="px-2 py-0.5 rounded-lg bg-white border border-orange-100 text-[11px] text-slate-600"
                    >
                      <span className="text-slate-400 mr-1">{m.label}:</span>
                      <span className="font-semibold text-slate-800">{log.condition[m.id]}</span>
                    </span>
                  ) : null
                )}
              </div>
            )}

          {log.note && (
            <div className="flex items-start gap-2 text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-orange-100">
              <MessageSquare className="w-3.5 h-3.5 text-orange-400 mt-0.5 shrink-0" />
              <span>{log.note}</span>
            </div>
          )}
        </div>
      )}

      {/* 手機觸控拖曳時的即時跟隨浮動卡片 */}
      {draggingGroup && touchPos && (
        <div
          style={{
            position: 'fixed',
            left: Math.max(12, Math.min(window.innerWidth - 260, touchPos.x - 130)),
            top: touchPos.y - 28,
            width: 248,
            zIndex: 9999,
            pointerEvents: 'none',
          }}
          className="rounded-xl bg-white/95 border-2 border-orange-400 shadow-2xl px-3.5 py-2.5 scale-105 opacity-95"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              {draggingGroup.items.map((ex) => (
                <div key={ex.id} className="text-xs font-bold text-slate-800 truncate flex items-center gap-1.5">
                  <span>{ex.name}</span>
                  {ex.group && (
                    <span className="px-1 py-0.5 rounded bg-orange-100 text-orange-700 text-[9px] font-bold">
                      {ex.group}
                    </span>
                  )}
                </div>
              ))}
            </div>
            <GripVertical className="w-4 h-4 text-orange-500 shrink-0" />
          </div>
        </div>
      )}
    </div>
  );
}

function WorkoutEditorModal({
  initialLog,
  exerciseLibrary = BODY_PART_LIBRARY,
  onAddCustomToLibrary,
  onRenameCustomInLibrary,
  onDeleteCustomFromLibrary,
  onClose,
  onAutoSave,
}) {
  const [logId] = useState(() => initialLog?.id || `log-${uid()}`);
  const [date, setDate] = useState(initialLog?.date || getTodayStr());
  const [category, setCategory] = useState(initialLog?.category || 'push');
  const [customCategory, setCustomCategory] = useState(initialLog?.customCategory || '');
  const [phase, setPhase] = useState(initialLog?.phase || 'cut');
  const [condition, setCondition] = useState(initialLog?.condition || {});
  const [note, setNote] = useState(initialLog?.note || '');
  const [exercises, setExercises] = useState(() =>
    initialLog?.exercises
      ? JSON.parse(JSON.stringify(initialLog.exercises))
      : []
  );

  const [selectedPart, setSelectedPart] = useState(
    CATEGORY_META[initialLog?.category || 'push']?.defaultPart || 'chest'
  );
  const [newExName, setNewExName] = useState('');
  const [newCustomLibExName, setNewCustomLibExName] = useState('');
  const [showAddCustomEx, setShowAddCustomEx] = useState(false);
  const [managingCustomEx, setManagingCustomEx] = useState(null); // { partId, name }
  const [renameExValue, setRenameExValue] = useState('');
  const longPressTimerRef = React.useRef(null);
  const longPressTriggeredRef = React.useRef(false);
  const [openRestSetId, setOpenRestSetId] = useState(null);
  const [openNoteSetIds, setOpenNoteSetIds] = useState({});
  const [openSupersetExId, setOpenSupersetExId] = useState(null);

  const [dragIdx, setDragIdx] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [touchPos, setTouchPos] = useState(null);

  const groups = useMemo(() => groupExercisesForDisplay(exercises), [exercises]);

  useEffect(() => {
    const payload = {
      id: logId,
      date,
      category,
      customCategory: category === 'other' ? customCategory : '',
      phase,
      condition,
      note,
      exercises,
      label: initialLog?.label || '',
    };
    onAutoSave(payload);
  }, [date, category, customCategory, phase, condition, note, exercises]);

  const handleAddExercise = (name, partId = selectedPart) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const isCardio = partId === 'cardio';
    const newEx = {
      id: uid(),
      name: trimmed,
      unit: 'lb',
      group: '',
      isCardio,
      duration: isCardio ? '30' : '',
      speed: '',
      incline: '',
      detail: '',
      sets: isCardio
        ? []
        : [{ id: uid(), weight: '', reps: '10', count: '3', rest: 0, tag: '', note: '' }],
    };
    setExercises((prev) => [...prev, newEx]);
  };

  const handleUpdateExercise = (exId, patch) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === exId ? { ...ex, ...patch } : ex))
    );
  };

  const handleRemoveExercise = (exId) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== exId));
  };

  const handleUpdateSet = (exId, setId, field, value) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)),
        };
      })
    );
  };

  const handleAddSet = (exId) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        const last = ex.sets[ex.sets.length - 1] || { weight: '', reps: '10', count: '1', rest: 0 };
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: uid(),
              weight: last.weight,
              reps: last.reps,
              count: '1',
              rest: last.rest || 0,
              tag: '',
              note: '',
            },
          ],
        };
      })
    );
  };

  const handleRemoveSet = (exId, setId) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) };
      })
    );
  };

  const handleDragStart = (e, idx) => {
    setDragIdx(idx);
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', String(idx));
    } catch {}
  };

  const handleDragOver = (e, idx) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const position = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
    if (dropTarget?.idx !== idx || dropTarget?.position !== position) {
      setDropTarget({ idx, position });
    }
  };

  const handleDrop = (e, idx) => {
    e.preventDefault();
    const pos = dropTarget?.idx === idx ? dropTarget.position : 'after';
    const reordered = reorderGroups(groups, dragIdx, idx, pos);
    if (reordered) setExercises(reordered);
    setDragIdx(null);
    setDropTarget(null);
  };

  const handleDragEnd = () => {
    setDragIdx(null);
    setDropTarget(null);
  };

  const handleTouchStart = (e, idx) => {
    if (e.cancelable) e.preventDefault();
    const touch = e.touches[0];
    setDragIdx(idx);
    setTouchPos({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchMove = (e) => {
    if (dragIdx === null) return;
    if (e.cancelable) e.preventDefault();
    const touch = e.touches[0];
    setTouchPos({ x: touch.clientX, y: touch.clientY });
    const el = document.elementFromPoint(touch.clientX, touch.clientY);
    const card = el?.closest('[data-editor-drag-idx]');
    if (!card) return;
    const idx = Number(card.getAttribute('data-editor-drag-idx'));
    if (isNaN(idx) || idx === dragIdx) return;
    const rect = card.getBoundingClientRect();
    const position = touch.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
    if (dropTarget?.idx !== idx || dropTarget?.position !== position) {
      setDropTarget({ idx, position });
    }
  };

  const handleTouchEnd = () => {
    if (dragIdx !== null && dropTarget) {
      const reordered = reorderGroups(groups, dragIdx, dropTarget.idx, dropTarget.position);
      if (reordered) setExercises(reordered);
    }
    setDragIdx(null);
    setDropTarget(null);
    setTouchPos(null);
  };

  const draggingGroup = dragIdx !== null ? groups[dragIdx] : null;
  const currentPartExercises = exerciseLibrary[selectedPart]?.exercises || [];

  const startLongPress = (partId, exName) => {
    longPressTriggeredRef.current = false;
    clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      longPressTriggeredRef.current = true;
      setManagingCustomEx({ partId, name: exName });
      setRenameExValue(exName);
    }, 500);
  };

  const cancelLongPress = () => {
    clearTimeout(longPressTimerRef.current);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FFFDF9] w-full max-w-2xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-orange-100 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-white border-b border-orange-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              {initialLog ? '編輯訓練紀錄' : '新增訓練紀錄'}
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 text-[10px] font-bold">
              自動儲存
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* 基本資訊 */}
          <div className="bg-white rounded-2xl border border-orange-100 p-4 space-y-3 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">日期</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-orange-100 text-xs font-bold outline-none focus:border-orange-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">訓練階段</label>
                <div className="flex flex-wrap gap-1.5">
                  {Object.values(PHASE_META).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPhase(p.id)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                        phase === p.id
                          ? `${p.bg} ${p.text} ${p.border}`
                          : 'bg-white text-slate-500 border-slate-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-500">訓練課表</label>
              <div className="flex flex-wrap gap-1.5">
                {Object.values(CATEGORY_META).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCategory(c.id);
                      if (c.defaultPart) setSelectedPart(c.defaultPart);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                      category === c.id
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-white text-slate-600 border-orange-100 hover:bg-orange-50'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              {category === 'other' && (
                <input
                  type="text"
                  placeholder="輸入自訂課表名稱..."
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full mt-1.5 px-3 py-1.5 rounded-xl border border-orange-200 text-xs font-bold outline-none focus:border-orange-500"
                />
              )}
            </div>
          </div>

          {/* 快速加入動作 */}
          <div className="bg-white rounded-2xl border border-orange-100 p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-700">快速加入動作</div>
            </div>

            {/* 部位分類切換列 */}
            <div className="flex flex-wrap gap-1.5">
              {['chest', 'back', 'shoulder', 'legs', 'core', 'biceps', 'triceps', 'cardio']
                .filter((id) => exerciseLibrary[id])
                .map((id) => {
                  const part = exerciseLibrary[id];
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => setSelectedPart(part.id)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                        selectedPart === part.id
                          ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
                          : 'bg-orange-50/40 text-slate-600 border-orange-100 hover:bg-orange-100/70'
                      }`}
                    >
                      {part.label}
                    </button>
                  );
                })}
            </div>

            {/* 常用動作清單（所有常用動作皆支援手機長按 / 電腦右鍵修改或刪除） */}
            <div className="flex flex-wrap items-center gap-1.5">
              {currentPartExercises.map((exName) => (
                <button
                  key={exName}
                  type="button"
                  onClick={() => {
                    if (longPressTriggeredRef.current) {
                      longPressTriggeredRef.current = false;
                      return;
                    }
                    handleAddExercise(exName, selectedPart);
                  }}
                  onTouchStart={() => startLongPress(selectedPart, exName)}
                  onTouchEnd={cancelLongPress}
                  onTouchCancel={cancelLongPress}
                  onTouchMove={cancelLongPress}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setManagingCustomEx({ partId: selectedPart, name: exName });
                    setRenameExValue(exName);
                  }}
                  title="點擊加入；手機長按或電腦右鍵可修改/刪除"
                  className="px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer select-none bg-white text-slate-700 border-orange-100 hover:bg-orange-50 hover:border-orange-300"
                >
                  + {exName}
                </button>
              ))}

              {/* ＋新增常用動作：放在最後面，點擊後只出現一行下底線輸入框 */}
              {!showAddCustomEx ? (
                <button
                  type="button"
                  onClick={() => setShowAddCustomEx(true)}
                  className="px-2.5 py-1 rounded-xl bg-orange-50 hover:bg-orange-100 border border-dashed border-orange-300 text-orange-600 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  新增常用動作
                </button>
              ) : (
                <div className="inline-flex items-center gap-1 border-b-2 border-orange-400 px-1 py-0.5">
                  <input
                    type="text"
                    autoFocus
                    placeholder="輸入動作名稱..."
                    value={newCustomLibExName}
                    onChange={(e) => setNewCustomLibExName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newCustomLibExName.trim()) {
                        e.preventDefault();
                        const trimmed = newCustomLibExName.trim();
                        onAddCustomToLibrary?.(selectedPart, trimmed);
                        setNewCustomLibExName('');
                        setShowAddCustomEx(false);
                      } else if (e.key === 'Escape') {
                        setNewCustomLibExName('');
                        setShowAddCustomEx(false);
                      }
                    }}
                    className="w-28 bg-transparent text-[11px] font-semibold text-slate-800 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newCustomLibExName.trim();
                      if (!trimmed) {
                        setShowAddCustomEx(false);
                        return;
                      }
                      onAddCustomToLibrary?.(selectedPart, trimmed);
                      setNewCustomLibExName('');
                      setShowAddCustomEx(false);
                    }}
                    className="p-0.5 text-orange-600 hover:text-orange-700 cursor-pointer"
                    title="新增"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewCustomLibExName('');
                      setShowAddCustomEx(false);
                    }}
                    className="p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    title="取消"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* 單次加入自訂動作 */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="自訂新動作名稱..."
                value={newExName}
                onChange={(e) => setNewExName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newExName.trim()) {
                    e.preventDefault();
                    handleAddExercise(newExName.trim(), selectedPart);
                    setNewExName('');
                  }
                }}
                className="flex-1 px-3 py-1.5 rounded-xl bg-orange-50/40 border border-orange-100 text-xs outline-none focus:border-orange-400"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newExName.trim()) return;
                  handleAddExercise(newExName.trim(), selectedPart);
                  setNewExName('');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-orange-500 text-white text-xs font-bold hover:bg-orange-600 cursor-pointer shrink-0"
              >
                加入
              </button>
            </div>
          </div>

          {/* 訓練動作列表 */}
          <div className="space-y-3">
            {groups.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-orange-200 p-6 text-center text-xs text-slate-400">
                尚未加入動作，請從上方點選或輸入自訂動作
              </div>
            ) : (
              groups.map((grp, gIdx) => {
                const isDragging = dragIdx === gIdx;
                const showTopLine = dropTarget?.idx === gIdx && dropTarget.position === 'before';
                const showBottomLine = dropTarget?.idx === gIdx && dropTarget.position === 'after';

                return (
                  <div
                    key={grp.id}
                    data-editor-drag-idx={gIdx}
                    draggable
                    onDragStart={(e) => handleDragStart(e, gIdx)}
                    onDragOver={(e) => handleDragOver(e, gIdx)}
                    onDrop={(e) => handleDrop(e, gIdx)}
                    onDragEnd={handleDragEnd}
                    className={`bg-white rounded-2xl p-4 space-y-3 shadow-xs transition-all relative ${
                      grp.isSuperset
                        ? 'border-2 border-orange-300 divide-y divide-orange-100'
                        : 'border border-orange-100'
                    } ${isDragging ? 'opacity-40 scale-[0.99]' : ''} ${
                      showTopLine ? 'border-t-4 border-t-orange-500' : ''
                    } ${showBottomLine ? 'border-b-4 border-b-orange-500' : ''}`}
                  >
                    {grp.items.map((ex, i) => {
                      const exNumber = exercises.findIndex((item) => item.id === ex.id) + 1;
                      const parsedSuperset = parseSuperset(ex.group);

                      return (
                        <div key={ex.id} className={i > 0 ? 'pt-3 space-y-2.5' : 'space-y-2.5'}>
                          {/* 動作標題列 */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 text-xs font-bold flex items-center justify-center shrink-0">
                                {exNumber}
                              </span>
                              <span className="text-sm font-bold text-slate-800 truncate">
                                {ex.name}
                              </span>
                            </div>

                            {i === 0 && (
                              <div
                                onTouchStart={(e) => handleTouchStart(e, gIdx)}
                                onTouchMove={handleTouchMove}
                                onTouchEnd={handleTouchEnd}
                                className="text-slate-300 hover:text-orange-500 cursor-grab active:cursor-grabbing p-1.5 -mr-1.5 shrink-0 touch-none select-none"
                                title="拖曳調整順序"
                              >
                                <GripVertical className="w-4 h-4" />
                              </div>
                            )}
                          </div>

                          {/* 控制列：超級組、單位、刪除 */}
                          <div className="flex items-center gap-2 flex-wrap relative">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenSupersetExId(openSupersetExId === ex.id ? null : ex.id)
                              }
                              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition-colors ${
                                ex.group
                                  ? 'bg-orange-100 text-orange-700 border-orange-300'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-orange-50'
                              }`}
                            >
                              {ex.group || '超級組'}
                            </button>

                            {openSupersetExId === ex.id && (
                              <div className="absolute left-0 top-full mt-1.5 z-40 bg-white border border-orange-200 rounded-2xl shadow-xl p-3 space-y-2 w-56">
                                <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                                  <span>設定超級組編號</span>
                                  <button
                                    type="button"
                                    onClick={() => setOpenSupersetExId(null)}
                                    className="text-orange-500 hover:underline cursor-pointer"
                                  >
                                    完成
                                  </button>
                                </div>
                                <div className="flex gap-1">
                                  {SUPERSET_LETTERS.map((letter) => (
                                    <button
                                      key={letter}
                                      type="button"
                                      onClick={() => {
                                        const num = parsedSuperset.num || '1';
                                        handleUpdateExercise(ex.id, {
                                          group: `超級組 ${letter}${num}`,
                                        });
                                      }}
                                      className={`flex-1 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                                        parsedSuperset.letter === letter
                                          ? 'bg-orange-500 text-white border-orange-500'
                                          : 'bg-orange-50/50 text-slate-600 border-orange-100'
                                      }`}
                                    >
                                      {letter}
                                    </button>
                                  ))}
                                </div>
                                <div className="flex gap-1">
                                  {SUPERSET_NUMBERS.map((num) => (
                                    <button
                                      key={num}
                                      type="button"
                                      onClick={() => {
                                        const letter = parsedSuperset.letter || 'A';
                                        handleUpdateExercise(ex.id, {
                                          group: `超級組 ${letter}${num}`,
                                        });
                                      }}
                                      className={`flex-1 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                                        parsedSuperset.num === num
                                          ? 'bg-orange-500 text-white border-orange-500'
                                          : 'bg-orange-50/50 text-slate-600 border-orange-100'
                                      }`}
                                    >
                                      {num}
                                    </button>
                                  ))}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleUpdateExercise(ex.id, { group: '' });
                                    setOpenSupersetExId(null);
                                  }}
                                  className="w-full py-1 rounded-lg bg-slate-50 text-[10px] font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-500 cursor-pointer"
                                >
                                  清除超級組
                                </button>
                              </div>
                            )}

                            {!ex.isCardio && (
                              <div className="inline-flex rounded-xl border border-orange-200 bg-orange-50/40 p-0.5">
                                {['lb', 'kg'].map((u) => (
                                  <button
                                    key={u}
                                    type="button"
                                    onClick={() => handleUpdateExercise(ex.id, { unit: u })}
                                    className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                                      ex.unit === u
                                        ? 'bg-orange-500 text-white shadow-xs'
                                        : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                  >
                                    {u}
                                  </button>
                                ))}
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRemoveExercise(ex.id)}
                              className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="刪除此動作"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {/* 內容區：有氧 or 重訓組別 */}
                          {ex.isCardio ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div className="relative">
                                <input
                                  type="text"
                                  placeholder="時間"
                                  value={ex.duration || ''}
                                  onChange={(e) =>
                                    handleUpdateExercise(ex.id, { duration: e.target.value })
                                  }
                                  className="w-full pl-3 pr-10 py-1.5 rounded-xl border border-orange-100 text-xs font-bold outline-none focus:border-orange-400"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                                  分鐘
                                </span>
                              </div>
                              <div className="relative">
                                <input
                                  type="text"
                                  placeholder="速度"
                                  value={ex.speed || ''}
                                  onChange={(e) =>
                                    handleUpdateExercise(ex.id, { speed: e.target.value })
                                  }
                                  className="w-full pl-3 pr-12 py-1.5 rounded-xl border border-orange-100 text-xs font-bold outline-none focus:border-orange-400"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                                  km/hr
                                </span>
                              </div>
                              <input
                                type="text"
                                placeholder="坡度、阻力"
                                value={ex.incline || ''}
                                onChange={(e) =>
                                  handleUpdateExercise(ex.id, { incline: e.target.value })
                                }
                                className="w-full px-3 py-1.5 rounded-xl border border-orange-100 text-xs font-bold outline-none focus:border-orange-400"
                              />
                              <input
                                type="text"
                                placeholder="其他，例如：平均心率、卡路里..."
                                value={ex.detail || ''}
                                onChange={(e) =>
                                  handleUpdateExercise(ex.id, { detail: e.target.value })
                                }
                                className="w-full px-3 py-1.5 rounded-xl border border-orange-100 text-xs outline-none focus:border-orange-400"
                              />
                            </div>
                          ) : (
                            <div className="space-y-2.5">
                              {ex.sets.map((s) => {
                                const restText = formatRestTime(s.rest);
                                const isNoteOpen = Boolean(openNoteSetIds[s.id]);
                                const altHint = formatAltWeightHint(s.weight, ex.unit);

                                return (
                                  <div key={s.id} className="space-y-1.5">
                                    <div className="flex items-start gap-1.5 flex-wrap">
                                      {/* 重量 */}
                                      <div className="flex flex-col">
                                        <div className="relative w-20">
                                          <input
                                            type="text"
                                            placeholder="重量"
                                            value={s.weight}
                                            onChange={(e) =>
                                              handleUpdateSet(ex.id, s.id, 'weight', e.target.value)
                                            }
                                            className="w-full pl-2.5 pr-6 py-1.5 rounded-xl border border-orange-100 text-xs font-bold text-slate-800 outline-none focus:border-orange-400"
                                          />
                                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                                            {ex.unit}
                                          </span>
                                        </div>
                                        {altHint && (
                                          <span className="text-[9px] text-slate-400 font-medium pl-1 mt-0.5 tabular-nums">
                                            {altHint}
                                          </span>
                                        )}
                                      </div>

                                      {/* 次數 */}
                                      <div className="relative w-16">
                                        <input
                                          type="text"
                                          placeholder="次數"
                                          value={s.reps}
                                          onChange={(e) =>
                                            handleUpdateSet(ex.id, s.id, 'reps', e.target.value)
                                          }
                                          className="w-full pl-2.5 pr-5 py-1.5 rounded-xl border border-orange-100 text-xs font-bold text-slate-800 outline-none focus:border-orange-400"
                                        />
                                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                                          下
                                        </span>
                                      </div>

                                      {/* 組數 */}
                                      <div className="relative w-16">
                                        <input
                                          type="text"
                                          placeholder="組數"
                                          value={s.count}
                                          onChange={(e) =>
                                            handleUpdateSet(ex.id, s.id, 'count', e.target.value)
                                          }
                                          className="w-full pl-2.5 pr-5 py-1.5 rounded-xl border border-orange-100 text-xs font-bold text-slate-800 outline-none focus:border-orange-400"
                                        />
                                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                                          組
                                        </span>
                                      </div>

                                      {/* 休息時間 */}
                                      <div className="relative shrink-0">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setOpenRestSetId(openRestSetId === s.id ? null : s.id)
                                          }
                                          className="h-[30px] px-2.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-600 text-[11px] font-bold inline-flex items-center gap-1 hover:bg-orange-100 cursor-pointer"
                                        >
                                          <Clock className="w-3 h-3" />
                                          {restText || '休息'}
                                        </button>
                                        {openRestSetId === s.id && (
                                          <RestTimePicker
                                            value={s.rest}
                                            onChange={(sec) =>
                                              handleUpdateSet(ex.id, s.id, 'rest', sec)
                                            }
                                            onClose={() => setOpenRestSetId(null)}
                                          />
                                        )}
                                      </div>

                                      {/* 展開備註／強度標籤 ＋ 按鈕 */}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setOpenNoteSetIds((prev) => ({
                                            ...prev,
                                            [s.id]: !prev[s.id],
                                          }))
                                        }
                                        className={`h-[30px] w-[30px] rounded-xl border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                                          isNoteOpen
                                            ? 'bg-orange-500 text-white border-orange-500'
                                            : 'bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100'
                                        }`}
                                        title="新增備註或強度標籤"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                      </button>

                                      {/* 電腦版：備註輸入框直接放在「＋」旁邊 */}
                                      {isNoteOpen && (
                                        <input
                                          type="text"
                                          placeholder="備註..."
                                          value={s.note || ''}
                                          onChange={(e) =>
                                            handleUpdateSet(ex.id, s.id, 'note', e.target.value)
                                          }
                                          className="hidden sm:block flex-1 min-w-[120px] h-[30px] px-1.5 bg-transparent border-b border-orange-300 text-xs text-slate-700 outline-none focus:border-orange-500"
                                        />
                                      )}

                                      {ex.sets.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveSet(ex.id, s.id)}
                                          className="h-[30px] p-1 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                                          title="刪除此組"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                    </div>

                                    {isNoteOpen && (
                                      <div className="space-y-1.5 pl-0.5">
                                        {/* 手機版：備註輸入框在下方展開 */}
                                        <input
                                          type="text"
                                          placeholder="備註..."
                                          value={s.note || ''}
                                          onChange={(e) =>
                                            handleUpdateSet(ex.id, s.id, 'note', e.target.value)
                                          }
                                          className="sm:hidden w-full px-1 py-1 bg-transparent border-b border-orange-300 text-xs text-slate-700 outline-none focus:border-orange-500"
                                        />
                                        <div className="flex flex-wrap gap-1.5">
                                          {Object.values(SET_TAG_META).map((tag) => {
                                            const active =
                                              s.tag === tag.id ||
                                              (s.note || '').includes(tag.label);
                                            return (
                                              <button
                                                key={tag.id}
                                                type="button"
                                                onClick={() => {
                                                  const nextNote = toggleNoteTagText(
                                                    s.note,
                                                    tag.label
                                                  );
                                                  const nextTag = active ? '' : tag.id;
                                                  handleUpdateSet(
                                                    ex.id,
                                                    s.id,
                                                    'note',
                                                    nextNote
                                                  );
                                                  handleUpdateSet(
                                                    ex.id,
                                                    s.id,
                                                    'tag',
                                                    nextTag
                                                  );
                                                }}
                                                className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                                                  active
                                                    ? `${tag.bg} ${tag.text} ${tag.border}`
                                                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                                                }`}
                                              >
                                                {tag.label}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}

                              <button
                                type="button"
                                onClick={() => handleAddSet(ex.id)}
                                className="text-xs font-bold text-orange-500 hover:text-orange-600 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                新增組別
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>

          {/* 身體狀況紀錄 */}
          <div className="bg-white rounded-2xl border border-orange-100 p-4 space-y-3 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <HeartPulse className="w-4 h-4 text-orange-500" />
              今日身體狀況（選填）
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.values(CONDITION_META).map((m) => (
                <div key={m.id} className="space-y-1">
                  <div className="text-[11px] font-semibold text-slate-500">{m.label}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {m.options.map((opt) => {
                      const active = condition[m.id] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setCondition((prev) => ({
                              ...prev,
                              [m.id]: active ? '' : opt,
                            }))
                          }
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold border cursor-pointer transition-colors ${
                            active
                              ? 'bg-orange-500 text-white border-orange-500'
                              : 'bg-white text-slate-600 border-orange-100 hover:bg-orange-50'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 整體心得備註 */}
          <div className="bg-white rounded-2xl border border-orange-100 p-4 space-y-2 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <MessageSquare className="w-4 h-4 text-orange-400" />
              訓練筆記（選填）
            </div>
            <textarea
              rows={2}
              placeholder="記錄今天的感受度、調整方向或給自己的備註..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-orange-100 text-xs text-slate-700 outline-none focus:border-orange-400 resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-white border-t border-orange-100 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 text-white text-xs font-bold shadow-xs hover:opacity-95 cursor-pointer"
          >
            完成
          </button>
        </div>

        {/* 長按 / 右鍵管理常用動作彈窗 */}
        {managingCustomEx && (
          <div
            onClick={() => setManagingCustomEx(null)}
            className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-xs rounded-3xl shadow-2xl border border-orange-100 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">管理常用動作</h3>
                <button
                  type="button"
                  onClick={() => setManagingCustomEx(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={renameExValue}
                onChange={(e) => setRenameExValue(e.target.value)}
                placeholder="輸入新的動作名稱..."
                className="w-full px-3 py-2 rounded-xl border border-orange-200 text-xs font-bold outline-none focus:border-orange-500"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteCustomFromLibrary?.(managingCustomEx.partId, managingCustomEx.name);
                    setManagingCustomEx(null);
                  }}
                  className="flex-1 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100 cursor-pointer"
                >
                  刪除
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = renameExValue.trim();
                    if (trimmed && trimmed !== managingCustomEx.name) {
                      onRenameCustomInLibrary?.(
                        managingCustomEx.partId,
                        managingCustomEx.name,
                        trimmed
                      );
                    }
                    setManagingCustomEx(null);
                  }}
                  className="flex-1 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold hover:bg-orange-600 cursor-pointer"
                >
                  儲存修改
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 手機觸控拖曳時的即時跟隨浮動卡片 */}
        {draggingGroup && touchPos && (
          <div
            style={{
              position: 'fixed',
              left: Math.max(12, Math.min(window.innerWidth - 260, touchPos.x - 130)),
              top: touchPos.y - 28,
              width: 248,
              zIndex: 9999,
              pointerEvents: 'none',
            }}
            className="rounded-xl bg-white/95 border-2 border-orange-400 shadow-2xl px-3.5 py-2.5 scale-105 opacity-95"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                {draggingGroup.items.map((ex) => (
                  <div
                    key={ex.id}
                    className="text-xs font-bold text-slate-800 truncate flex items-center gap-1.5"
                  >
                    <span>{ex.name}</span>
                    {ex.group && (
                      <span className="px-1 py-0.5 rounded bg-orange-100 text-orange-700 text-[9px] font-bold">
                        {ex.group}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <GripVertical className="w-4 h-4 text-orange-500 shrink-0" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BodyMetricModal({ initialMetric, onSave, onClose }) {
  const [date, setDate] = useState(initialMetric?.date || getTodayStr());
  const [weight, setWeight] = useState(initialMetric?.weight || '');
  const [bodyFat, setBodyFat] = useState(initialMetric?.bodyFat || '');
  const [muscleMass, setMuscleMass] = useState(initialMetric?.muscleMass || '');
  const [note, setNote] = useState(initialMetric?.note || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!weight && !bodyFat && !muscleMass) return;
    onSave({
      id: initialMetric?.id || `bm-${uid()}`,
      date,
      weight,
      bodyFat,
      muscleMass,
      note,
    });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-orange-100 p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-orange-500" />
            <h3 className="text-sm font-bold text-slate-800">
              {initialMetric ? '編輯身體量測紀錄' : '新增身體量測紀錄'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">日期</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl border border-orange-100 text-xs font-bold outline-none focus:border-orange-400"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">體重 (kg)</label>
            <input
              type="text"
              placeholder="如 71.5"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl border border-orange-100 text-xs font-bold outline-none focus:border-orange-400"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">體脂率 (%)</label>
            <input
              type="text"
              placeholder="如 17.6"
              value={bodyFat}
              onChange={(e) => setBodyFat(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl border border-orange-100 text-xs font-bold outline-none focus:border-orange-400"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">骨骼肌 (kg)</label>
            <input
              type="text"
              placeholder="如 33.8"
              value={muscleMass}
              onChange={(e) => setMuscleMass(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl border border-orange-100 text-xs font-bold outline-none focus:border-orange-400"
            />
          </div>
        </div>

        <input
          type="text"
          placeholder="備註（選填，例如：晨起空腹）"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-orange-100 text-xs outline-none focus:border-orange-400"
        />

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer"
          >
            取消
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 text-white text-xs font-bold cursor-pointer"
          >
            {initialMetric ? '儲存' : '記錄'}
          </button>
        </div>
      </form>
    </div>
  );
}

function SimpleLineChart({ data, color = '#f97316', unitSuffix = '' }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-32 flex items-center justify-center text-xs text-slate-400">
        尚無足夠數據
      </div>
    );
  }

  const width = 420;
  const height = 140;
  const padX = 32;
  const padY = 24;
  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y =
      padY + (1 - (d.value - minVal) / range) * (height - padY * 2);
    return { ...d, x, y };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="w-full h-32 sm:h-36">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
        {points.map((p, idx) => (
          <g key={idx}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#fff" stroke={color} strokeWidth="2.5" />
            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              className="text-[11px] font-bold fill-slate-700"
            >
              {Number.isInteger(p.value) ? p.value : p.value.toFixed(1)}
              {unitSuffix}
            </text>
            <text
              x={p.x}
              y={height - 2}
              textAnchor="middle"
              className="text-[10px] fill-slate-400"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function TrendsView({
  logs,
  bodyMetrics,
  customExercises = {},
  onEditMetric,
  onDeleteMetric,
}) {
  const [trendTab, setTrendTab] = useState('volume');
  const [volumeUnit, setVolumeUnit] = useState('kg');
  const [bodyChartMode, setBodyChartMode] = useState('all');

  const exerciseGroups = useMemo(() => {
    const map = new Map();
    logs.forEach((l) => {
      l.exercises.forEach((ex) => {
        if (ex.isCardio) return;
        const partId = findBodyPartForExercise(ex.name, customExercises);
        if (!map.has(partId)) map.set(partId, new Set());
        map.get(partId).add(ex.name);
      });
    });
    const order = [...Object.keys(BODY_PART_LIBRARY), 'other'];
    return order
      .filter((id) => map.has(id) && map.get(id).size > 0)
      .map((id) => ({
        partId: id,
        label: BODY_PART_LIBRARY[id]?.label || '其他',
        names: Array.from(map.get(id)),
      }));
  }, [logs, customExercises]);

  const allExerciseNames = useMemo(
    () => exerciseGroups.flatMap((g) => g.names),
    [exerciseGroups]
  );

  const [selectedEx, setSelectedEx] = useState('');
  const activeEx =
    selectedEx && allExerciseNames.includes(selectedEx)
      ? selectedEx
      : allExerciseNames[0] || '';

  const volumeData = useMemo(() => {
    if (!activeEx) return [];
    const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date));
    const points = [];
    sorted.forEach((l) => {
      let total = 0;
      let found = false;
      l.exercises.forEach((ex) => {
        if (ex.name !== activeEx || ex.isCardio) return;
        found = true;
        ex.sets.forEach((s) => {
          const w = convertWeight(s.weight, ex.unit, volumeUnit);
          const r = parseFloat(s.reps) || 0;
          const c = parseFloat(s.count) || 1;
          total += w * r * c;
        });
      });
      if (found && total > 0) {
        points.push({
          label: l.date.slice(5),
          value: Math.round(total),
        });
      }
    });
    return points;
  }, [logs, activeEx, volumeUnit]);

  const sortedMetrics = useMemo(
    () => [...bodyMetrics].sort((a, b) => a.date.localeCompare(b.date)),
    [bodyMetrics]
  );

  const weightData = sortedMetrics
    .filter((m) => m.weight)
    .map((m) => ({ label: m.date.slice(5), value: parseFloat(m.weight) }));

  const bodyFatData = sortedMetrics
    .filter((m) => m.bodyFat)
    .map((m) => ({ label: m.date.slice(5), value: parseFloat(m.bodyFat) }));

  const muscleData = sortedMetrics
    .filter((m) => m.muscleMass)
    .map((m) => ({ label: m.date.slice(5), value: parseFloat(m.muscleMass) }));

  return (
    <div className="space-y-4">
      <div className="bg-orange-50/70 p-1 rounded-2xl border border-orange-100 flex gap-1">
        <button
          type="button"
          onClick={() => setTrendTab('volume')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            trendTab === 'volume'
              ? 'bg-white text-orange-600 shadow-xs'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          動作總重量
        </button>
        <button
          type="button"
          onClick={() => setTrendTab('body')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            trendTab === 'body'
              ? 'bg-white text-emerald-600 shadow-xs'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          體重與骨骼肌
        </button>
      </div>

      {trendTab === 'volume' ? (
        <div className="bg-white rounded-2xl border border-orange-100 p-4 space-y-4 shadow-xs">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <TrendingUp className="w-4 h-4 text-orange-500" />
              動作總重量趨勢
            </div>
            <div className="flex items-center gap-2">
              <select
                value={activeEx}
                onChange={(e) => setSelectedEx(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-orange-50/50 border border-orange-200 text-xs font-bold text-slate-700 outline-none focus:border-orange-400"
              >
                {exerciseGroups.map((g) => (
                  <optgroup key={g.partId} label={g.label}>
                    {g.names.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <div className="inline-flex rounded-xl border border-orange-200 bg-orange-50/40 p-0.5">
                {['lb', 'kg'].map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setVolumeUnit(u)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      volumeUnit === u
                        ? 'bg-orange-500 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <SimpleLineChart data={volumeData} color="#f97316" unitSuffix={` ${volumeUnit}`} />
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-orange-100 p-4 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <Activity className="w-4 h-4 text-emerald-500" />
                體重、體脂率與骨骼肌趨勢
              </div>
              <div className="inline-flex rounded-xl border border-orange-100 bg-orange-50/50 p-0.5 gap-0.5">
                {[
                  { id: 'all', label: '三者比較' },
                  { id: 'weight', label: '體重' },
                  { id: 'bodyFat', label: '體脂率' },
                  { id: 'muscle', label: '骨骼肌' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBodyChartMode(opt.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      bodyChartMode === opt.id
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {bodyChartMode === 'all' && (
              <div className="grid grid-cols-1 gap-5">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-sky-700">體重 (kg)</div>
                  <SimpleLineChart data={weightData} color="#0284c7" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-rose-600">體脂率 (%)</div>
                  <SimpleLineChart data={bodyFatData} color="#e11d48" unitSuffix="%" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-emerald-700">骨骼肌 (kg)</div>
                  <SimpleLineChart data={muscleData} color="#059669" />
                </div>
              </div>
            )}

            {bodyChartMode === 'weight' && (
              <div className="space-y-1">
                <div className="text-xs font-bold text-sky-700">體重 (kg)</div>
                <SimpleLineChart data={weightData} color="#0284c7" />
              </div>
            )}

            {bodyChartMode === 'bodyFat' && (
              <div className="space-y-1">
                <div className="text-xs font-bold text-rose-600">體脂率 (%)</div>
                <SimpleLineChart data={bodyFatData} color="#e11d48" unitSuffix="%" />
              </div>
            )}

            {bodyChartMode === 'muscle' && (
              <div className="space-y-1">
                <div className="text-xs font-bold text-emerald-700">骨骼肌 (kg)</div>
                <SimpleLineChart data={muscleData} color="#059669" />
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-orange-100 p-4 space-y-2 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800">歷史量測紀錄</h3>
            <div className="divide-y divide-orange-50">
              {[...sortedMetrics].reverse().map((m) => (
                <div key={m.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="text-xs space-y-0.5">
                    <div className="font-bold text-slate-800">{formatDateShort(m.date)}</div>
                    <div className="text-slate-600 flex flex-wrap gap-x-2">
                      {m.weight && <span>體重 {m.weight} kg</span>}
                      {m.bodyFat && <span>體脂 {m.bodyFat} %</span>}
                      {m.muscleMass && <span>骨骼肌 {m.muscleMass} kg</span>}
                      {m.note && <span className="text-slate-400">({m.note})</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditMetric(m)}
                      className="p-1.5 text-slate-400 hover:text-orange-600 cursor-pointer"
                      title="編輯量測紀錄"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMetric(m.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="刪除量測紀錄"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function App() {
  // 偵測網址是否有 ?share=uid（教練唯讀分享模式）
  const sharedUid = useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('share') || null;
    } catch {
      return null;
    }
  }, []);

  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState('local'); // 'local' | 'syncing' | 'synced' | 'error'
  const cloudLoadedRef = React.useRef(false);
  const isApplyingRemoteRef = React.useRef(false);

  const [logs, setLogs] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'sample-1',
        date: '2026-11-12',
        category: 'pull',
        phase: 'cut',
        condition: { sleep: '睡很飽', soreness: '微痠' },
        note: '背闊肌感受度不錯',
        exercises: [
          {
            id: 'e1',
            name: '輔助引體向上',
            unit: 'lb',
            group: '',
            isCardio: false,
            sets: [{ id: 's1', weight: '40', reps: '10', count: '4', rest: 90, tag: '', note: '' }],
          },
          {
            id: 'e2',
            name: '單側分動式後拉',
            unit: 'lb',
            group: '超級組 A1',
            isCardio: false,
            sets: [{ id: 's2', weight: '45', reps: '10', count: '3', rest: 60, tag: '', note: '' }],
          },
          {
            id: 'e3',
            name: 'Cable 坐姿划船',
            unit: 'lb',
            group: '超級組 A2',
            isCardio: false,
            sets: [{ id: 's3', weight: '35', reps: '15', count: '3', rest: 120, tag: '', note: '' }],
          },
        ],
      },
      {
        id: 'sample-2',
        date: '2026-11-09',
        category: 'leg',
        phase: 'cut',
        condition: { sleep: '普通' },
        note: '',
        exercises: [
          {
            id: 'e4',
            name: '相撲硬舉',
            unit: 'kg',
            group: '',
            isCardio: false,
            sets: [
              { id: 's4', weight: '50', reps: '8', count: '1', rest: 60, tag: 'warmup', note: '' },
              { id: 's5', weight: '110', reps: '6', count: '3', rest: 180, tag: 'major', note: '' },
            ],
          },
        ],
      },
      {
        id: 'sample-3',
        date: '2026-11-06',
        category: 'push',
        phase: 'bulk',
        condition: { diet: '充足' },
        note: '',
        exercises: [
          {
            id: 'e5',
            name: '機械上斜推舉',
            unit: 'lb',
            group: '',
            isCardio: false,
            sets: [{ id: 's6', weight: '90', reps: '10', count: '4', rest: 90, tag: '', note: '' }],
          },
        ],
      },
    ];
  });

  const [exerciseLibrary, setExerciseLibrary] = useState(() => {
    try {
      const saved = localStorage.getItem(EXERCISE_LIB_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return BODY_PART_LIBRARY;
  });

  const [bodyMetrics, setBodyMetrics] = useState(() => {
    try {
      const saved = localStorage.getItem(BODY_METRICS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_BODY_METRICS;
  });

  const [activeTab, setActiveTab] = useState('logs');
  const [isCoachView, setIsCoachView] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [phaseFilter, setPhaseFilter] = useState('all');
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [calCatFilter, setCalCatFilter] = useState('all');
  const [calPhaseFilter, setCalPhaseFilter] = useState('all');
  const [coachDateRange, setCoachDateRange] = useState(() => getTwoWeeksRange());

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [plusMenuOpen, setPlusMenuOpen] = useState(false);
  const [bodyMetricModalOpen, setBodyMetricModalOpen] = useState(false);
  const [editingMetric, setEditingMetric] = useState(null);
  const [toast, setToast] = useState('');

  // 若透過 ?share=uid 打開，強制鎖定為教練視角
  useEffect(() => {
    if (sharedUid) {
      setIsCoachView(true);
    }
  }, [sharedUid]);

  // 監聽 Google 登入狀態
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // 雲端即時監聽（自己的資料 或 教練透過分享連結讀取）
  const targetUid = sharedUid || user?.uid || null;

  useEffect(() => {
    if (!targetUid) {
      cloudLoadedRef.current = false;
      setSyncStatus('local');
      return;
    }
    const ref = doc(db, 'artifacts', APP_ID, 'public', 'data', 'users_backup', targetUid);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          isApplyingRemoteRef.current = true;
          if (Array.isArray(data.logs)) setLogs(data.logs);
          if (data.exerciseLibrary) setExerciseLibrary(data.exerciseLibrary);
          if (Array.isArray(data.bodyMetrics)) setBodyMetrics(data.bodyMetrics);
          setTimeout(() => {
            isApplyingRemoteRef.current = false;
          }, 0);
        }
        cloudLoadedRef.current = true;
        setSyncStatus('synced');
      },
      (err) => {
        console.warn('Firestore read error:', err);
        setSyncStatus('error');
        showToast('讀取雲端資料失敗，請檢查 Firestore 規則');
      }
    );
    return () => unsub();
  }, [targetUid]);

  // 當本人有登入且「已讀取完雲端資料」時，自動寫入變動的欄位
  const saveToCloud = async (patch) => {
    if (!user || sharedUid || !cloudLoadedRef.current || isApplyingRemoteRef.current) return;
    try {
      setSyncStatus('syncing');
      const ref = doc(db, 'artifacts', APP_ID, 'public', 'data', 'users_backup', user.uid);
      await setDoc(
        ref,
        {
          ...patch,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setSyncStatus('synced');
    } catch (err) {
      console.warn('Firestore write error:', err);
      setSyncStatus('error');
      showToast('雲端儲存失敗！請檢查 Firestore 安全性規則');
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    } catch {}
    if (user && !sharedUid) saveToCloud({ logs });
  }, [logs]);

  useEffect(() => {
    try {
      localStorage.setItem(EXERCISE_LIB_KEY, JSON.stringify(exerciseLibrary));
    } catch {}
    if (user && !sharedUid) saveToCloud({ exerciseLibrary });
  }, [exerciseLibrary]);

  useEffect(() => {
    try {
      localStorage.setItem(BODY_METRICS_KEY, JSON.stringify(bodyMetrics));
    } catch {}
    if (user && !sharedUid) saveToCloud({ bodyMetrics });
  }, [bodyMetrics]);

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('已登入 Google，開始雲端同步！');
    } catch (err) {
      console.warn('Login error:', err);
      showToast('登入取消或失敗，請確認網域已加入授權');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    showToast('已登出');
  };

  const handleCopyShareLink = async () => {
    if (!user) {
      showToast('請先登入 Google 帳號以產生專屬分享連結');
      return;
    }
    const url = `${window.location.origin}${window.location.pathname}?share=${user.uid}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('已複製教練專屬唯讀連結！');
    } catch {
      showToast('複製失敗，請手動複製網址');
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const sortedLogs = useMemo(
    () => [...logs].sort((a, b) => b.date.localeCompare(a.date)),
    [logs]
  );

  const filteredLogs = useMemo(() => {
    return sortedLogs.filter((l) => {
      if (isCoachView) {
        if (coachDateRange.start && l.date < coachDateRange.start) return false;
        if (coachDateRange.end && l.date > coachDateRange.end) return false;
        return true;
      }
      if (selectedDate && l.date !== selectedDate) return false;
      if (categoryFilter !== 'all' && l.category !== categoryFilter) return false;
      if (phaseFilter !== 'all' && l.phase !== phaseFilter) return false;
      return true;
    });
  }, [sortedLogs, isCoachView, coachDateRange, selectedDate, categoryFilter, phaseFilter]);

  const handleToggleCoachView = () => {
    setIsCoachView((prev) => {
      const next = !prev;
      if (next && !coachDateRange.start && !coachDateRange.end) {
        setCoachDateRange(getTwoWeeksRange());
      }
      return next;
    });
  };

  const handleAutoSaveLog = (updated) => {
    setLogs((prev) => {
      const exists = prev.some((l) => l.id === updated.id);
      if (exists) {
        return prev.map((l) => (l.id === updated.id ? { ...l, ...updated } : l));
      }
      return [updated, ...prev];
    });
  };

  const handleDuplicateLog = (log) => {
    const today = getTodayStr();
    const sameDayCount = logs.filter((l) => l.date === today).length;
    const label =
      sameDayCount === 0 ? '' : sameDayCount === 1 ? '副本' : `副本 ${sameDayCount}`;
    const copy = {
      ...JSON.parse(JSON.stringify(log)),
      id: `log-${uid()}`,
      date: today,
      label,
      exercises: log.exercises.map((ex) => ({
        ...ex,
        id: uid(),
        sets: ex.sets.map((s) => ({ ...s, id: uid() })),
      })),
    };
    setLogs((prev) => [copy, ...prev]);
    setSelectedDate(null);
    setExpandedId(copy.id);
    showToast(label ? `已複製課表至今天（${label}）` : '已複製課表至今天');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setLogs((prev) => prev.filter((l) => l.id !== deleteTarget.id));
    if (expandedId === deleteTarget.id) setExpandedId(null);
    setDeleteTarget(null);
    showToast('已刪除紀錄');
  };

  const handleReorderExercises = (logId, reordered) => {
    setLogs((prev) =>
      prev.map((l) => (l.id === logId ? { ...l, exercises: reordered } : l))
    );
  };

  const handleAddCustomToLibrary = (partId, name) => {
    setExerciseLibrary((prev) => {
      const part = prev[partId];
      if (!part || part.exercises.includes(name)) return prev;
      return {
        ...prev,
        [partId]: { ...part, exercises: [...part.exercises, name] },
      };
    });
  };

  const handleRenameCustomInLibrary = (partId, oldName, newName) => {
    setExerciseLibrary((prev) => {
      const part = prev[partId];
      if (!part) return prev;
      return {
        ...prev,
        [partId]: {
          ...part,
          exercises: part.exercises.map((n) => (n === oldName ? newName : n)),
        },
      };
    });
    showToast(`已修改為「${newName}」`);
  };

  const handleDeleteCustomFromLibrary = (partId, name) => {
    setExerciseLibrary((prev) => {
      const part = prev[partId];
      if (!part) return prev;
      return {
        ...prev,
        [partId]: {
          ...part,
          exercises: part.exercises.filter((n) => n !== name),
        },
      };
    });
    showToast(`已刪除常用動作「${name}」`);
  };

  const handleSaveBodyMetric = (metric) => {
    setBodyMetrics((prev) => {
      const exists = prev.some((m) => m.id === metric.id);
      if (exists) return prev.map((m) => (m.id === metric.id ? metric : m));
      return [metric, ...prev];
    });
    showToast('已儲存身體量測紀錄');
  };

  const handleDeleteBodyMetric = (id) => {
    setBodyMetrics((prev) => prev.filter((m) => m.id !== id));
    showToast('已刪除量測紀錄');
  };

  const calendarDays = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayLogs = logs.filter((l) => {
        const logDate = String(l?.date || '').trim().slice(0, 10);
        if (logDate !== dateStr) return false;
        if (calCatFilter !== 'all' && l.category !== calCatFilter) return false;
        if (calPhaseFilter !== 'all' && l.phase !== calPhaseFilter) return false;
        return true;
      });
      cells.push({ day: d, dateStr, dayLogs });
    }
    return cells;
  }, [calendarMonth, logs, calCatFilter, calPhaseFilter]);

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-slate-800 pb-28">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#FFFDF9]/90 backdrop-blur-md border-b border-orange-100">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-sm shrink-0">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-slate-900 leading-tight truncate">
                My Workout Log
              </h1>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                {sharedUid ? (
                  '教練唯讀檢視模式'
                ) : user ? (
                  <>
                    <Cloud
                      className={`w-3 h-3 ${
                        syncStatus === 'error'
                          ? 'text-rose-500'
                          : syncStatus === 'syncing'
                          ? 'text-amber-500'
                          : 'text-emerald-500'
                      }`}
                    />
                    <span className={syncStatus === 'error' ? 'text-rose-600 font-bold' : ''}>
                      {syncStatus === 'error'
                        ? '同步失敗'
                        : syncStatus === 'syncing'
                        ? '同步中...'
                        : '已雲端同步'}
                    </span>
                  </>
                ) : (
                  '個人課表與身體紀錄'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!sharedUid && (
              <>
                {user ? (
                  <>
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 inline-flex items-center gap-1 cursor-pointer"
                      title="複製教練專屬唯讀連結"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">分享教練</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 cursor-pointer"
                      title={`登出 (${user.email})`}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-orange-500 text-white hover:bg-orange-600 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">登入同步</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleToggleCoachView}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    isCoachView
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-white text-slate-700 border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {isCoachView ? '退出教練視角' : '教練視角'}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {activeTab === 'logs' ? (
          <>
            {/* 個人模式：橫向日期條 + 整合篩選按鈕 */}
            {!isCoachView && (
              <>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setCalendarOpen(true)}
                    className="shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white flex flex-col items-center justify-center gap-1 shadow-sm cursor-pointer"
                  >
                    <Calendar className="w-5 h-5" />
                    <span className="text-[10px] font-bold">全部</span>
                  </button>
                  {sortedLogs.slice(0, 12).map((l) => {
                    const m = CATEGORY_META[l.category] || CATEGORY_META.push;
                    const active = selectedDate === l.date;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() =>
                          setSelectedDate(active ? null : l.date)
                        }
                        className={`shrink-0 px-3 h-16 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                          active
                            ? 'bg-orange-50 border-orange-400 shadow-xs'
                            : 'bg-white border-orange-100 hover:border-orange-200'
                        }`}
                      >
                        <span className="text-[11px] font-bold text-slate-700 whitespace-nowrap">
                          {formatDateShort(l.date)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border leading-none ${m.bg} ${m.text} ${m.border}`}
                        >
                          {getCategoryDisplayLabel(l)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setFilterModalOpen(true)}
                    className="px-3 py-1.5 rounded-xl bg-white border border-orange-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 hover:bg-orange-50 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-orange-500" />
                    篩選
                  </button>
                  {selectedDate && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate(null)}
                      className="px-2.5 py-1 rounded-xl bg-orange-100 text-orange-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {formatDateShort(selectedDate)}
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {categoryFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setCategoryFilter('all')}
                      className="px-2.5 py-1 rounded-xl bg-orange-100 text-orange-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {CATEGORY_META[categoryFilter]?.label}
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {phaseFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setPhaseFilter('all')}
                      className="px-2.5 py-1 rounded-xl bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {PHASE_META[phaseFilter]?.label}
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </>
            )}

            {/* 教練視角：日期區間篩選器 */}
            {isCoachView && (
              <div className="bg-white rounded-2xl border border-orange-100 p-4 space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-orange-500" />
                    篩選日期區間
                  </span>
                  <button
                    type="button"
                    onClick={() => setCoachDateRange({ start: '', end: '' })}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                      coachDateRange.start || coachDateRange.end
                        ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                        : 'bg-slate-50 text-slate-300'
                    }`}
                  >
                    清除日期區間
                  </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  <div className="flex items-center gap-1.5 flex-1 min-w-[140px]">
                    <span className="text-[11px] font-semibold text-slate-500 shrink-0">從</span>
                    <input
                      type="date"
                      value={coachDateRange.start}
                      onChange={(e) =>
                        setCoachDateRange((prev) => ({ ...prev, start: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-xl bg-orange-50/40 border border-orange-100 text-xs font-semibold outline-none focus:border-orange-400"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 flex-1 min-w-[140px]">
                    <span className="text-[11px] font-semibold text-slate-500 shrink-0">到</span>
                    <input
                      type="date"
                      value={coachDateRange.end}
                      onChange={(e) =>
                        setCoachDateRange((prev) => ({ ...prev, end: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-xl bg-orange-50/40 border border-orange-100 text-xs font-semibold outline-none focus:border-orange-400"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 課表卡片列表 */}
            <div className="space-y-3">
              {filteredLogs.length === 0 ? (
                <div className="bg-white rounded-2xl border border-orange-100 p-8 text-center text-xs text-slate-400">
                  沒有符合條件的訓練紀錄
                </div>
              ) : (
                filteredLogs.map((log) => (
                  <AccordionWorkoutCard
                    key={log.id}
                    log={log}
                    isExpanded={expandedId === log.id}
                    isCoachView={isCoachView}
                    onToggle={() => setExpandedId(expandedId === log.id ? null : log.id)}
                    onEdit={(target) => {
                      setEditingLog(target);
                      setEditorOpen(true);
                    }}
                    onRequestDelete={(target) => setDeleteTarget(target)}
                    onDuplicate={handleDuplicateLog}
                    onReorderExercises={handleReorderExercises}
                    onUpdateLog={handleAutoSaveLog}
                  />
                ))
              )}
            </div>
          </>
        ) : (
          <TrendsView
            logs={logs}
            bodyMetrics={bodyMetrics}
            customExercises={{}}
            onEditMetric={(m) => {
              setEditingMetric(m);
              setBodyMetricModalOpen(true);
            }}
            onDeleteMetric={handleDeleteBodyMetric}
          />
        )}
      </main>

      {/* 底部導覽列 */}
      {!sharedUid && (
        <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
          <div className="flex items-center gap-2 bg-white/95 backdrop-blur-md border border-orange-100 rounded-full p-1.5 shadow-xl">
            <button
              type="button"
              onClick={() => setActiveTab('logs')}
              className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'logs'
                  ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-orange-50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              紀錄
            </button>

            <button
              type="button"
              onClick={() => setPlusMenuOpen((v) => !v)}
              className="w-11 h-11 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-md hover:scale-105 transition-transform cursor-pointer"
              title="新增紀錄"
            >
              <Plus className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('trends')}
              className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'trends'
                  ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-orange-50'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              趨勢
            </button>

            {plusMenuOpen && (
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 bg-white border border-orange-100 rounded-2xl shadow-2xl p-1.5 w-44 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setPlusMenuOpen(false);
                    setEditingLog(null);
                    setEditorOpen(true);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-orange-50 flex items-center gap-2 cursor-pointer"
                >
                  <Dumbbell className="w-4 h-4 text-orange-500" />
                  新增訓練紀錄
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlusMenuOpen(false);
                    setEditingMetric(null);
                    setBodyMetricModalOpen(true);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-orange-50 flex items-center gap-2 cursor-pointer"
                >
                  <Activity className="w-4 h-4 text-emerald-500" />
                  新增身體量測
                </button>
              </div>
            )}
          </div>
        </nav>
      )}

      {/* 篩選彈窗 */}
      {filterModalOpen && (
        <div
          onClick={() => setFilterModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-orange-100 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">篩選訓練紀錄</h3>
              <button
                type="button"
                onClick={() => setFilterModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-500">訓練課表</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                    categoryFilter === 'all'
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-white text-slate-600 border-orange-100'
                  }`}
                >
                  全部
                </button>
                {Object.values(CATEGORY_META).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategoryFilter(c.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                      categoryFilter === c.id
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-white text-slate-600 border-orange-100'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-500">訓練階段</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setPhaseFilter('all')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                    phaseFilter === 'all'
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  全部
                </button>
                {Object.values(PHASE_META).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPhaseFilter(p.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                      phaseFilter === p.id
                        ? 'bg-slate-800 text-white border-slate-800'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-orange-100">
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setPhaseFilter('all');
                }}
                className="text-xs font-bold text-orange-600 hover:underline cursor-pointer"
              >
                清除全部
              </button>
              <button
                type="button"
                onClick={() => setFilterModalOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                套用
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 行事曆彈窗 */}
      {calendarOpen && (
        <div
          onClick={() => setCalendarOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-orange-100 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth((prev) =>
                    prev.month === 0
                      ? { year: prev.year - 1, month: 11 }
                      : { year: prev.year, month: prev.month - 1 }
                  )
                }
                className="p-1.5 rounded-xl hover:bg-orange-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold text-slate-800">
                {calendarMonth.year} 年 {calendarMonth.month + 1} 月
              </span>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth((prev) =>
                    prev.month === 11
                      ? { year: prev.year + 1, month: 0 }
                      : { year: prev.year, month: prev.month + 1 }
                  )
                }
                className="p-1.5 rounded-xl hover:bg-orange-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400">
              {['日', '一', '二', '三', '四', '五', '六'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell, idx) =>
                !cell ? (
                  <div key={idx} className="h-14" />
                ) : (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => {
                      setSelectedDate(cell.dateStr);
                      setCalendarOpen(false);
                    }}
                    className={`min-h-[56px] p-1 rounded-xl flex flex-col items-center justify-start gap-0.5 border transition-colors cursor-pointer ${
                      cell.dayLogs.length > 0
                        ? 'bg-orange-50/60 border-orange-200 hover:bg-orange-100'
                        : 'border-transparent hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-[11px] font-bold text-slate-700">{cell.day}</span>
                    {cell.dayLogs.length > 0 && (
                      <div className="flex flex-col items-center gap-0.5">
                        {cell.dayLogs.slice(0, 1).map((l) => {
                          const cMeta = CATEGORY_META[l.category] || CATEGORY_META.push;
                          const pMeta = l.phase ? PHASE_META[l.phase] : null;
                          return (
                            <React.Fragment key={l.id}>
                              <span
                                className={`px-1 rounded text-[9px] font-bold border leading-tight ${cMeta.bg} ${cMeta.text} ${cMeta.border}`}
                              >
                                {cMeta.short}
                              </span>
                              {pMeta && (
                                <span
                                  className={`px-1 rounded text-[9px] font-bold border leading-tight ${pMeta.bg} ${pMeta.text} ${pMeta.border}`}
                                >
                                  {pMeta.short}
                                </span>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    )}
                  </button>
                )
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-orange-100">
              <div className="text-[11px] font-semibold text-slate-500">篩選訓練課表</div>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setCalCatFilter('all')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                    calCatFilter === 'all'
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-white text-slate-600 border-orange-100'
                  }`}
                >
                  全部
                </button>
                {Object.values(CATEGORY_META).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCalCatFilter(c.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      calCatFilter === c.id
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-white text-slate-600 border-orange-100'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <div className="text-[11px] font-semibold text-slate-500">篩選訓練階段</div>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setCalPhaseFilter('all')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                    calPhaseFilter === 'all'
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  全部
                </button>
                {Object.values(PHASE_META).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setCalPhaseFilter(p.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      calPhaseFilter === p.id
                        ? 'bg-slate-800 text-white border-slate-800'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  setCalCatFilter('all');
                  setCalPhaseFilter('all');
                  setSelectedDate(null);
                }}
                className="text-xs font-bold text-orange-600 hover:underline cursor-pointer"
              >
                清除篩選 / 查看全部
              </button>
              <button
                type="button"
                onClick={() => setCalendarOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
              >
                關閉
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 刪除防呆確認彈窗 */}
      {deleteTarget && (
        <div
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-xs rounded-3xl shadow-2xl border border-orange-100 p-5 space-y-4 text-center"
          >
            <div className="w-11 h-11 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-800">確定要刪除此課表？</h3>
              <p className="text-xs text-slate-500">
                {formatDateShort(deleteTarget.date)} · {getCategoryDisplayLabel(deleteTarget)}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-600 cursor-pointer"
              >
                確定刪除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 編輯課表視窗 */}
      {editorOpen && (
        <WorkoutEditorModal
          initialLog={editingLog}
          exerciseLibrary={exerciseLibrary}
          onAddCustomToLibrary={handleAddCustomToLibrary}
          onRenameCustomInLibrary={handleRenameCustomInLibrary}
          onDeleteCustomFromLibrary={handleDeleteCustomFromLibrary}
          onAutoSave={handleAutoSaveLog}
          onClose={() => {
            setEditorOpen(false);
            setEditingLog(null);
          }}
        />
      )}

      {/* 身體量測視窗 */}
      {bodyMetricModalOpen && (
        <BodyMetricModal
          initialMetric={editingMetric}
          onSave={handleSaveBodyMetric}
          onClose={() => {
            setBodyMetricModalOpen(false);
            setEditingMetric(null);
          }}
        />
      )}

      {/* 中央 Toast 提醒 */}
      {toast && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] px-5 py-3 rounded-2xl bg-slate-900/90 text-white text-xs font-bold shadow-2xl pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}
