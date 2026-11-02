/*
練習：對應 shop 的 ProductListPage.jsx。

契約：
- 載入時呼叫 getBooks()，把 data.results 放進 state
- loading 為 true 時顯示「載入中…」
- 發生錯誤時要讀 error.message 並顯示，不能白畫面
- 每本書用 <Link to={`/books/${book.slug}`}> 連到詳情頁

提示：回頭看 shop ProductListPage.jsx 的 useEffect + loading/error state
寫法，這裡結構完全一樣，只是欄位名不同（book.title 不是 product.name）。
*/

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getBooks } from '../api/client.js'

export default function BookListPage() {
  // TODO(P2 對應)：完成 loading/error/books 三個 state 與 useEffect
  // 提示：
  // const [loading, setLoading] = useState(true)
  // const [error, setError] = useState(null)
  // const [books, setBooks] = useState([])
  // useEffect 裡用 AbortController，訂閱 getBooks()

  return (
    <main>
      <h1>書籍列表</h1>
      <p>TODO：完成這個元件（見檔案開頭的契約與提示）</p>
    </main>
  )
}
