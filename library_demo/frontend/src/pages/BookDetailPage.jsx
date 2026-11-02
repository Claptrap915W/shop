/*
練習：對應 shop 的 ProductDetailPage.jsx。

契約：
- 用 useParams() 拿 slug，呼叫 getBook(slug)
- 從 book.copies 裡列出每個副本；is_available 為 false 的要 disabled，
  不能直接濾掉（回頭看 catalog/serializers.py::BookDetailSerializer 的提示）
- 選到一個可借副本後，呼叫 addToShelf(copyId)；409 時要顯示「已被借出」
  而不是把整個畫面當成程式錯誤

提示：AbortController 的用法跟 shop ProductDetailPage.jsx 一樣，直接拄那個
結構，只是欄位名換成 book／copies。
*/

import { useParams } from 'react-router-dom'

export default function BookDetailPage() {
  const { slug } = useParams()
  // TODO(P2／P4 對應)：完成 book 載入、copy 選擇、加入書架
  return (
    <main>
      <p>TODO：完成這個元件（slug={slug}，見檔案開頭的契約與提示）</p>
    </main>
  )
}
