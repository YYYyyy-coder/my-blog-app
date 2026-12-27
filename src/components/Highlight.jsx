/**
 * 关键词高亮组件
 * 把文本中匹配关键词的部分包裹 <mark>，用于搜索结果高亮。
 */
import { Fragment } from 'react'
import { escapeRegExp } from '../utils/helpers'

export default function Highlight({ text = '', keyword = '' }) {
  const kw = String(keyword || '').trim()
  if (!kw || !text) return <>{text}</>

  const regex = new RegExp(`(${escapeRegExp(kw)})`, 'gi')
  const parts = String(text).split(regex)
  const lowerKw = kw.toLowerCase()

  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === lowerKw ? (
          <mark key={`${part}-${index}`} className="search-highlight">
            {part}
          </mark>
        ) : (
          <Fragment key={`${part}-${index}`}>{part}</Fragment>
        ),
      )}
    </>
  )
}
