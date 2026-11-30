import { useCallback, useEffect, useState } from 'react';
import { ChildQuestionScreen } from './screens/ChildQuestionScreen';
import { SetupScreen } from './screens/SetupScreen';
import { TeacherClassMapScreen } from './screens/TeacherClassMapScreen';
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
 * PIN verification, Teacher Class Misconception Map, and IndexedDB demo sync.
 */
export function App() {
  const [screen, setScreen] = useState<AppScreen>('setup');
  const [language, setLanguage] = useState<Language>('mr');
  const [rollNumber, setRollNumber] = useState('');
  const [records, setRecords] = useState<ChildQuestionRecord[]>([]);
  const [demoEnabled, setDemoEnabled] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);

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

  const handlePinSuccess = useCallback(() => {
    setIsPinModalOpen(false);
    void refreshRecords();
    setScreen('teacher');
  }, [refreshRecords]);

  const handleBackToSetup = useCallback(() => {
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
          onOpenTeacherMap={() => setIsPinModalOpen(true)}
          onDeleteAll={handleDeleteAll}
          recordCount={records.length}
        />
      )}

      {screen === 'child' && (
        <ChildQuestionScreen
          rollNumber={rollNumber.trim()}
          language={language}
          onUnlockTeacher={() => setIsPinModalOpen(true)}
          onRecordSaved={() => {
            void refreshRecords();
          }}
        />
      )}

      {screen === 'teacher' && (
        <TeacherClassMapScreen
          records={records}
          onBackToSetup={handleBackToSetup}
          onDeleteAll={handleDeleteAll}
        />
      )}

      {isPinModalOpen && (
        <TeacherPinModal
          onSuccess={handlePinSuccess}
          onCancel={() => setIsPinModalOpen(false)}
        />
      )}
    </>
  );
}

export default App;
