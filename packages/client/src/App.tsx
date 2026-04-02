import { Routes, Route } from 'react-router-dom';
import { useTaleEditor, TaleEditorContext } from './hooks/useTaleEditor';
import { EditorPage } from './pages/EditorPage';
import { SubmittedPage } from './pages/SubmittedPage';

export default function App() {
  const editor = useTaleEditor();

  return (
    <TaleEditorContext.Provider value={editor}>
      <Routes>
        <Route path="/" element={<EditorPage />} />
        <Route path="/submitted" element={<SubmittedPage />} />
      </Routes>
    </TaleEditorContext.Provider>
  );
}
