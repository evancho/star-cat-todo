import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  applyGain,
  applyLoss,
  buildBackup,
  cycleKeyForTask,
  defaultState,
  expToNext,
  insertTaskBeforeDone,
  isTaskDone,
  isoWeekKey,
  moveTaskBeforeDone,
  moveTaskToEnd,
  newlyEarnedAchievements,
  streakAfterCompletion,
  todayStr,
  validateBackupText,
} from "./logic";
import { loadState, saveState } from "./store";
import { themeById, type CatTheme } from "./themes";
import { DONE_CATEGORY_ID, type AppState, type Category, type Reward, type Task } from "./types";
import AchievementsPage from "./components/AchievementsPage";
import BottomNav, { type Tab } from "./components/BottomNav";
import CategoriesPage from "./components/CategoriesPage";
import CelebrationModal, { type CelebrationData } from "./components/CelebrationModal";
import CategoryFormSheet, { type CategoryFormData } from "./components/CategoryFormSheet";
import ConfirmDialog from "./components/ConfirmDialog";
import RewardFormSheet, { type RewardFormData } from "./components/RewardFormSheet";
import RewardsPage from "./components/RewardsPage";
import TasksPage from "./components/TasksPage";
import TaskFormSheet, { type TaskFormData } from "./components/TaskFormSheet";

interface ConfirmState {
  open: boolean;
  title: string;
  message?: string;
  confirmText?: string;
  danger?: boolean;
  action: (() => void) | null;
}

const CLOSED_CONFIRM: ConfirmState = { open: false, title: "", action: null };

export default function App() {
  const [state, setState] = useState<AppState>(loadState);
  const [tab, setTab] = useState<Tab>("tasks");
  const [filter, setFilter] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<CelebrationData | null>(null);
  const [taskForm, setTaskForm] = useState<{ open: boolean; task: Task | null }>({
    open: false,
    task: null,
  });
  const [newTaskFormSeq, setNewTaskFormSeq] = useState(0);
  const [categoryForm, setCategoryForm] = useState<{ open: boolean; category: Category | null }>({
    open: false,
    category: null,
  });
  const [categoryFormSeq, setCategoryFormSeq] = useState(0);
  const [rewardForm, setRewardForm] = useState<{ open: boolean; reward: Reward | null }>({
    open: false,
    reward: null,
  });
  const [rewardFormSeq, setRewardFormSeq] = useState(0);
  const [confirmState, setConfirmState] = useState<ConfirmState>(CLOSED_CONFIRM);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [tab, filter]);

  const theme = themeById(state.currentCat);
  const today = todayStr();
  const weekKey = isoWeekKey();
  const modalOpen =
    taskForm.open || categoryForm.open || rewardForm.open || confirmState.open || celebration !== null;
  const assignableCategories = state.categories.filter((category) => category.id !== DONE_CATEGORY_ID);
  const newTaskCategoryId =
    filter && filter !== DONE_CATEGORY_ID
      ? filter
      : assignableCategories[0]?.id ?? "other";

  function showToast(msg: string) {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }

  function askConfirm(opts: Omit<ConfirmState, "open">) {
    setConfirmState({ ...opts, open: true });
  }

  function closeConfirm() {
    setConfirmState(CLOSED_CONFIRM);
  }

  /* ---------- 任務 ---------- */

  function handleToggleTask(task: Task) {
    if (isTaskDone(task, today, weekKey)) {
      // 取消完成：扣回該次實際獲得的積分與 EXP
      const loss = applyLoss(state, task.awardedPoints, task.awardedExp);
      const reopened = state.tasks.map((t) =>
        t.id === task.id
          ? { ...t, done: false, cycleKey: null, awardedPoints: 0, awardedExp: 0, completedAt: null }
          : t,
      );
      setState({
        ...state,
        ...loss,
        tasks: moveTaskBeforeDone(reopened, task.id, today, weekKey),
        stats: {
          totalCompleted: Math.max(0, state.stats.totalCompleted - 1),
          totalPointsEarned: Math.max(0, state.stats.totalPointsEarned - task.awardedPoints),
        },
      });
      showToast(`已取消完成「${task.title}」，扣回 ${task.awardedPoints} ★`);
      return;
    }

    const gain = applyGain(state, task.points, task.points);
    const streak = streakAfterCompletion(state, today);
    const next: AppState = {
      ...state,
      ...gain,
      streakCurrent: streak,
      streakBest: Math.max(state.streakBest, streak),
      lastDoneDate: today,
      tasks: moveTaskToEnd(state.tasks, task.id).map((t) =>
        t.id === task.id
          ? {
              ...t,
              done: true,
              cycleKey: cycleKeyForTask(t, today, weekKey),
              awardedPoints: task.points,
              awardedExp: task.points,
              completedAt: new Date().toISOString(),
            }
          : t,
      ),
      stats: {
        totalCompleted: state.stats.totalCompleted + 1,
        totalPointsEarned: state.stats.totalPointsEarned + task.points,
      },
    };
    next.achievements = [...next.achievements, ...newlyEarnedAchievements(next)];
    setState(next);
    setCelebration({
      gained: task.points,
      level: gain.level,
      expLeft: expToNext(gain.levelExp, gain.level),
      leveledUp: gain.leveledUp,
      title: theme.title,
      line: theme.line,
      img: theme.doneImg,
    });
  }

  function handleSaveTask(data: TaskFormData) {
    if (taskForm.task) {
      const id = taskForm.task.id;
      setState({
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === id ? { ...t, ...data, awardedPoints: 0, awardedExp: 0 } : t,
        ),
      });
      showToast("任務已更新");
    } else {
      const task: Task = {
        id: crypto.randomUUID(),
        ...data,
        done: false,
        cycleKey: null,
        awardedPoints: 0,
        awardedExp: 0,
        completedAt: null,
      };
      setState({ ...state, tasks: insertTaskBeforeDone(state.tasks, task, today, weekKey) });
      showToast("已加入任務清單");
    }
    setTaskForm({ open: false, task: null });
  }

  function deleteTasks(ids: string[]) {
    const idSet = new Set(ids);
    setState({ ...state, tasks: state.tasks.filter((t) => !idSet.has(t.id)) });
    setTaskForm({ open: false, task: null });
    showToast(ids.length > 1 ? `已刪除 ${ids.length} 項任務` : "任務已刪除");
  }

  function handleDeleteTask() {
    const task = taskForm.task;
    if (!task) return;
    askConfirm({
      title: `刪除任務「${task.title}」？`,
      message: "刪除後無法復原。",
      confirmText: "刪除",
      danger: true,
      action: () => deleteTasks([task.id]),
    });
  }

  function handleDeleteTasks(ids: string[]) {
    if (ids.length === 0) return;
    askConfirm({
      title: ids.length === 1 ? "刪除這項已完成任務？" : `刪除 ${ids.length} 項已完成任務？`,
      message: "刪除後無法復原。積分不會扣回。",
      confirmText: "刪除",
      danger: true,
      action: () => deleteTasks(ids),
    });
  }

  /* ---------- 分類 ---------- */

  function handleSaveCategory(data: CategoryFormData) {
    if (categoryForm.category) {
      const id = categoryForm.category.id;
      setState({
        ...state,
        categories: state.categories.map((c) => (c.id === id ? { ...c, ...data } : c)),
      });
    } else {
      setState({
        ...state,
        categories: [
          ...state.categories,
          { id: crypto.randomUUID(), ...data, locked: false },
        ],
      });
    }
    setCategoryForm({ open: false, category: null });
    showToast("分類已儲存");
  }

  function handleDeleteCategory(category: Category) {
    askConfirm({
      title: `刪除分類「${category.name}」？`,
      message: "這個分類底下的任務會移到「其他」。",
      confirmText: "刪除",
      danger: true,
      action: () => {
        setState({
          ...state,
          categories: state.categories.filter((c) => c.id !== category.id),
          tasks: state.tasks.map((t) =>
            t.categoryId === category.id ? { ...t, categoryId: "other" } : t,
          ),
        });
        if (filter === category.id) setFilter(null);
        showToast("分類已刪除，任務移到「其他」");
      },
    });
  }

  /* ---------- 貓咪主題 ---------- */

  function handleUnlockOrSwitch(t: CatTheme) {
    if (state.unlockedCats.includes(t.id)) {
      setState({ ...state, currentCat: t.id });
      showToast(`已切換為${t.name}`);
      return;
    }
    if (state.points < t.price) {
      showToast(`積分不足，還差 ${t.price - state.points} ★`);
      return;
    }
    askConfirm({
      title: `解鎖${t.name}？`,
      message: `花費 300 ★，任選解鎖這一隻。解鎖後可免費切換主題。`,
      confirmText: "解鎖",
      action: () => {
        setState((s) => {
          const next: AppState = {
            ...s,
            points: s.points - t.price,
            unlockedCats: [...s.unlockedCats, t.id],
            currentCat: t.id,
          };
          next.achievements = [...next.achievements, ...newlyEarnedAchievements(next)];
          return next;
        });
        showToast(`🎉 解鎖${t.name}！`);
      },
    });
  }

  /* ---------- 獎勵 ---------- */

  function handleRedeem(reward: Reward) {
    if (state.points < reward.points) {
      showToast(`積分不足，還差 ${reward.points - state.points} ★`);
      return;
    }
    setState({
      ...state,
      points: state.points - reward.points,
      redemptions: [
        ...state.redemptions,
        {
          id: crypto.randomUUID(),
          rewardName: reward.name,
          points: reward.points,
          at: new Date().toISOString(),
        },
      ],
    });
    showToast(`已兌換「${reward.name}」，-${reward.points} ★`);
  }

  function handleSaveReward(data: RewardFormData) {
    if (rewardForm.reward) {
      const id = rewardForm.reward.id;
      setState({
        ...state,
        rewards: state.rewards.map((r) => (r.id === id ? { ...r, ...data } : r)),
      });
    } else {
      setState({
        ...state,
        rewards: [...state.rewards, { id: crypto.randomUUID(), ...data }],
      });
    }
    setRewardForm({ open: false, reward: null });
    showToast("獎勵已儲存");
  }

  function handleDeleteReward(reward: Reward) {
    askConfirm({
      title: `刪除獎勵「${reward.name}」？`,
      confirmText: "刪除",
      danger: true,
      action: () => {
        setState({ ...state, rewards: state.rewards.filter((r) => r.id !== reward.id) });
        showToast("獎勵已刪除");
      },
    });
  }

  /* ---------- 資料管理 ---------- */

  function handleExport() {
    const blob = new Blob([buildBackup(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lazy-to-do-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("備份已匯出");
  }

  function handleImportText(text: string) {
    const result = validateBackupText(text);
    if (!result.ok) {
      showToast(`匯入失敗：${result.error}`);
      return;
    }
    const imported = result.state;
    askConfirm({
      title: "匯入備份？",
      message: "匯入會覆蓋目前所有資料，確定要繼續嗎？",
      confirmText: "匯入並覆蓋",
      danger: true,
      action: () => {
        setState(imported);
        setFilter(null);
        showToast("備份已匯入");
      },
    });
  }

  function handleReset() {
    askConfirm({
      title: "重設所有資料？",
      message: "任務、積分、貓咪與紀錄都會回到初始狀態。",
      confirmText: "繼續",
      danger: true,
      action: () => {
        // 第二次確認
        askConfirm({
          title: "確定要重設？",
          message: "此操作無法復原，建議先匯出備份。",
          confirmText: "重設",
          danger: true,
          action: () => {
            setState(defaultState());
            setFilter(null);
            setTab("tasks");
            showToast("資料已重設");
          },
        });
      },
    });
  }

  /* ---------- 渲染 ---------- */

  return (
    <div
      style={{ "--bg": theme.bg, "--primary": theme.primary, "--text": theme.text } as CSSProperties}
      className="min-h-dvh bg-[var(--bg)] text-[var(--text)] transition-colors"
    >
      <div className="app-shell">
        <main
          ref={mainRef}
          className="relative min-h-0 flex-1 overflow-y-auto px-4"
          style={{
            paddingTop: "max(1.25rem, env(safe-area-inset-top))",
            paddingBottom: "calc(10.5rem + env(safe-area-inset-bottom))",
          }}
        >
          <h1 className="sr-only">lazy to do</h1>
          {tab === "tasks" && (
            <TasksPage
              state={state}
              theme={theme}
              today={today}
              weekKey={weekKey}
              filter={filter}
              onFilter={setFilter}
              onAddCategory={() => {
                setCategoryFormSeq((n) => n + 1);
                setCategoryForm({ open: true, category: null });
              }}
              onAddTask={() => {
                setNewTaskFormSeq((n) => n + 1);
                setTaskForm({ open: true, task: null });
              }}
              modalOpen={modalOpen}
              onEditTask={(t) => setTaskForm({ open: true, task: t })}
              onToggleTask={handleToggleTask}
              onDeleteTasks={handleDeleteTasks}
              onReorderTasks={(tasks) => setState({ ...state, tasks })}
            />
          )}
          {tab === "categories" && (
            <CategoriesPage
              state={state}
              today={today}
              weekKey={weekKey}
              onAdd={() => {
                setCategoryFormSeq((n) => n + 1);
                setCategoryForm({ open: true, category: null });
              }}
              onEdit={(c) => setCategoryForm({ open: true, category: c })}
              onDelete={handleDeleteCategory}
              onReorder={(categories) => setState({ ...state, categories })}
            />
          )}
          {tab === "rewards" && (
            <RewardsPage
              state={state}
              theme={theme}
              onUnlockOrSwitch={handleUnlockOrSwitch}
              onRedeem={handleRedeem}
              onAddReward={() => {
                setRewardFormSeq((n) => n + 1);
                setRewardForm({ open: true, reward: null });
              }}
              onEditReward={(r) => setRewardForm({ open: true, reward: r })}
              onDeleteReward={handleDeleteReward}
            />
          )}
          {tab === "me" && (
            <AchievementsPage
              state={state}
              onSwitchCat={(id) => {
                setState({ ...state, currentCat: id });
                showToast(`已切換為${themeById(id).name}`);
              }}
              onExport={handleExport}
              onImportText={handleImportText}
              onReset={handleReset}
            />
          )}
        </main>
        <BottomNav tab={tab} onChange={setTab} />
      </div>

      <CelebrationModal data={celebration} onClose={() => setCelebration(null)} />
      <TaskFormSheet
        open={taskForm.open}
        task={taskForm.task}
        categories={assignableCategories}
        resetKey={taskForm.task?.id ?? `new-${newTaskFormSeq}`}
        defaultCategoryId={newTaskCategoryId}
        onClose={() => setTaskForm({ open: false, task: null })}
        onSave={handleSaveTask}
        onDelete={taskForm.task ? handleDeleteTask : undefined}
      />
      <CategoryFormSheet
        open={categoryForm.open}
        category={categoryForm.category}
        resetKey={categoryForm.category?.id ?? `new-${categoryFormSeq}`}
        onClose={() => setCategoryForm({ open: false, category: null })}
        onSave={handleSaveCategory}
      />
      <RewardFormSheet
        open={rewardForm.open}
        reward={rewardForm.reward}
        resetKey={rewardForm.reward?.id ?? `new-${rewardFormSeq}`}
        onClose={() => setRewardForm({ open: false, reward: null })}
        onSave={handleSaveReward}
      />
      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        danger={confirmState.danger}
        onCancel={closeConfirm}
        onConfirm={() => {
          const action = confirmState.action;
          closeConfirm();
          action?.();
        }}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 rounded-full bg-black/75 px-4 py-2 text-sm text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}