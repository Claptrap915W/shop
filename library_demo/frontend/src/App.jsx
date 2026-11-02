import { Navigate, Route, Routes } from 'react-router-dom'
import BookDetailPage from './pages/BookDetailPage.jsx'
import BookListPage from './pages/BookListPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/books" replace />} />
      <Route path="/books" element={<BookListPage />} />
      <Route path="/books/:slug" element={<BookDetailPage />} />
      <Route path="*" element={<p>找不到頁面</p>} />
    </Routes>
  )
}
