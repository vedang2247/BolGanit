import { useCallback, useEffect, useState } from 'react';
import { ChildQuestionScreen } from './screens/ChildQuestionScreen';
import { SetupScreen } from './screens/SetupScreen';
import {
  TeacherClassMapScreen,
  type TeacherDashboardTab,
} from './screens/TeacherClassMapScreen';
import { TeacherPinModal } from './screens/TeacherPinModal';
import {
  deleteAllRecords,
  deleteDemoRecords,
  getAllRecords,
} from './storage/db';
import { seedDemoData } from './storage/demoSeed';
import type { ChildQuestionRecord, Language } from './types/models';

type AppScreen = 'setup' | 'child' | 'teacher';

/**
 * Root application component coordinating Setup, Child Interview,
 * PIN verification, Teacher Dashboard, and IndexedDB demo sync.
 */
export function App() {
  const [screen, setScreen] = useState<AppScreen>('setup');
  const [language, setLanguage] = useState<Language>('mr');
  const [rollNumber, setRollNumber] = useState('');
  const [records, setRecords] = useState<ChildQuestionRecord[]>([]);
  const [demoEnabled, setDemoEnabled] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pendingTargetRoll, setPendingTargetRoll] = useState<string | null>(
    null,
  );
  const [dashboardInitialTab, setDashboardInitialTab] =
    useState<TeacherDashboardTab>('overview');
  const [dashboardInitialRoll, setDashboardInitialRoll] = useState<
    string | null
  >(null);

  const refreshRecords = useCallback(async () => {
    const loaded = await getAllRecords();
    setRecords(loaded);
    setDemoEnabled(loaded.some((record) => record.isDemo === true));
  }, []);

  useEffect(() => {
    let cancelled = false;

    void getAllRecords().then((loaded) => {
      if (!cancelled) {
        setRecords(loaded);
        setDemoEnabled(loaded.some((record) => record.isDemo === true));
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleDemo = useCallback(
    async (enable: boolean) => {
      setIsDemoLoading(true);
      try {
        if (enable) {
          await seedDemoData();
        } else {
          await deleteDemoRecords();
        }
        await refreshRecords();
      } finally {
        setIsDemoLoading(false);
      }
    },
    [refreshRecords],
  );

  const handleDeleteAll = useCallback(async () => {
    await deleteAllRecords();
    setRecords([]);
    setDemoEnabled(false);
  }, []);

  const handleStartCheck = useCallback(() => {
    if (!rollNumber.trim()) {
      return;
    }
    setScreen('child');
  }, [rollNumber]);

  const handlePinSuccess = useCallback(async () => {
    await refreshRecords();
    setDashboardInitialTab(pendingTargetRoll ? 'reports' : 'overview');
    setDashboardInitialRoll(pendingTargetRoll);
    setPendingTargetRoll(null);
    setIsPinModalOpen(false);
    setScreen('teacher');
  }, [pendingTargetRoll, refreshRecords]);

  const handleBackToSetup = useCallback(() => {
    setPendingTargetRoll(null);
    setDashboardInitialTab('overview');
    setDashboardInitialRoll(null);
    void refreshRecords();
    setScreen('setup');
  }, [refreshRecords]);

  return (
    <>
      {screen === 'setup' && (
        <SetupScreen
          language={language}
          onLanguageChange={setLanguage}
          rollNumber={rollNumber}
          onRollNumberChange={setRollNumber}
          demoEnabled={demoEnabled}
          isDemoLoading={isDemoLoading}
          onToggleDemo={handleToggleDemo}
          onStartCheck={handleStartCheck}
          onOpenTeacherMap={() => {
            setPendingTargetRoll(null);
            setIsPinModalOpen(true);
          }}
          onDeleteAll={handleDeleteAll}
          recordCount={records.length}
        />
      )}

      {screen === 'child' && (
        <ChildQuestionScreen
          key={`${rollNumber.trim()}-${language}`}
          rollNumber={rollNumber.trim()}
          language={language}
          onUnlockTeacher={(completedRoll) => {
            setPendingTargetRoll(completedRoll ?? null);
            setIsPinModalOpen(true);
          }}
          onRecordSaved={() => {
            void refreshRecords();
          }}
        />
      )}

      {screen === 'teacher' && (
        <TeacherClassMapScreen
          records={records}
          initialTab={dashboardInitialTab}
          initialSelectedRoll={dashboardInitialRoll}
          onBackToSetup={handleBackToSetup}
          onDeleteAll={handleDeleteAll}
        />
      )}

      {isPinModalOpen && (
        <TeacherPinModal
          onSuccess={() => void handlePinSuccess()}
          onCancel={() => {
            setPendingTargetRoll(null);
            setIsPinModalOpen(false);
          }}
        />
      )}
    </>
  );
}

export default App;
