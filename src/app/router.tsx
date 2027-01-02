import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { EditExercisePage } from '../features/exercises/EditExercisePage'
import { ExerciseDetailPage } from '../features/exercises/ExerciseDetailPage'
import { ExercisePickerPage } from '../features/exercises/ExercisePickerPage'
import { MoveExercisesPage } from '../features/exercises/MoveExercisesPage'
import { ExerciseHistoryPage } from '../features/history/ExerciseHistoryPage'
import { HistoryPage } from '../features/history/HistoryPage'
import { LogSetsPage } from '../features/log/LogSetsPage'
import { RestActivityPage } from '../features/rest/RestActivityPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { TodayPage } from '../features/today/TodayPage'
import { WeightEntryPage } from '../features/weight/WeightEntryPage'
import { WeightGoalPage } from '../features/weight/WeightGoalPage'
import { WeightPage } from '../features/weight/WeightPage'
import { GymProvider } from '../shared/hooks/GymProvider'
import { AppShell } from './layout/AppShell'

export function AppRouter() {
  return (
    <GymProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<TodayPage />} />
            <Route path="/exercises" element={<ExercisePickerPage />} />
            <Route path="/exercises/move" element={<MoveExercisesPage />} />
            <Route path="/exercises/:exerciseId" element={<ExerciseDetailPage />} />
            <Route path="/exercises/:exerciseId/edit" element={<EditExercisePage />} />
            <Route path="/log/:exerciseId" element={<LogSetsPage />} />
            <Route path="/rest/:kind" element={<RestActivityPage />} />
            <Route path="/rest/:kind/:activityId" element={<RestActivityPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/history/:exerciseId" element={<ExerciseHistoryPage />} />
            <Route path="/weight" element={<WeightPage />} />
            <Route path="/weight/goal" element={<WeightGoalPage />} />
            <Route path="/weight/log" element={<WeightEntryPage />} />
            <Route path="/weight/log/:entryId" element={<WeightEntryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </GymProvider>
  )
}
