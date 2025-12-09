import { Navigate,Route, Routes } from 'react-router-dom';

import Layout from './components/Layout';
import AuthorsPage from './pages/AuthorsPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import PostDetailPage from './pages/PostDetailPage';
import PostEditorPage from './pages/PostEditorPage';
import PublicFeedPage from './pages/PublicFeedPage';
import RegisterPage from './pages/RegisterPage';

const App = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<PublicFeedPage />} />
      <Route path="/posts/:id" element={<PostDetailPage />} />
      <Route path="/authors" element={<AuthorsPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/editor/:id" element={<PostEditorPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>
);

export default App;
