/** 通用工具函数 */

/** 去除 HTML 标签，得到纯文本（用于摘要、字数统计与全文搜索） */
export function stripHtml(html = '') {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 自动生成摘要 */
export function makeSummary(content = '', maxLength = 120) {
  const text = stripHtml(content)
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength)}…`
}

/** 粗略估算阅读时长（按每分钟 400 字） */
export function getReadingMinutes(content = '') {
  const length = stripHtml(content).length
  return Math.max(1, Math.round(length / 400))
}

/** 转义正则表达式特殊字符 */
export function escapeRegExp(text = '') {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 拆分逗号分隔的字符串，用于展示技术栈、兴趣等标签 */
export function splitTags(text = '') {
  return String(text)
    .split(/[,，、;；]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

/** 根据用户名生成稳定的头像兜底色 */
export function stringToColor(text = '') {
  let hash = 0
  for (let i = 0; i < text.length; i += 1) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash)
  }
  const hue = Math.abs(hash) % 360
  return `hsl(${hue}, 62%, 48%)`
}
