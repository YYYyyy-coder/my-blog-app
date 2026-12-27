/**
 * 轻量级富文本编辑器
 * ------------------------------------------------------------
 * 基于 contentEditable 实现，支持标题、加粗、斜体、下划线、列表、
 * 引用、链接、图片、撤销/重做与清除格式，并支持实时预览。
 * 组件对外暴露 value / onChange，可直接接入 Ant Design Form。
 */
import { useEffect, useRef, useState } from 'react'
import { Button, Tooltip } from 'antd'
import {
  BoldOutlined,
  ClearOutlined,
  EditOutlined,
  EyeOutlined,
  ItalicOutlined,
  LinkOutlined,
  OrderedListOutlined,
  PictureOutlined,
  RedoOutlined,
  UnderlineOutlined,
  UndoOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons'
import { stripHtml } from '../../utils/helpers'

function ToolButton({ title, onClick, icon, children }) {
  return (
    <Tooltip title={title}>
      <Button
        type="text"
        size="small"
        className="rich-tool-btn"
        icon={icon}
        onMouseDown={(event) => event.preventDefault()}
        onClick={onClick}
        aria-label={title}
      >
        {children}
      </Button>
    </Tooltip>
  )
}

export default function RichTextEditor({
  value = '',
  onChange,
  onBlur,
  id,
  placeholder = '开始写下你的想法… 支持标题、列表、引用、链接与图片',
}) {
  const editorRef = useRef(null)
  const focusedRef = useRef(false)
  const [preview, setPreview] = useState(false)

  // 外部值变化（例如编辑页回填）时同步到编辑器；输入过程中不重置光标
  useEffect(() => {
    if (preview || focusedRef.current) return
    const el = editorRef.current
    if (el && el.innerHTML !== (value || '')) {
      el.innerHTML = value || ''
    }
  }, [value, preview])

  const emitChange = () => {
    if (editorRef.current && onChange) {
      onChange(editorRef.current.innerHTML)
    }
  }

  const exec = (command, argument = null) => {
    const el = editorRef.current
    if (!el) return
    el.focus()
    document.execCommand(command, false, argument)
    emitChange()
  }

  /** 切换块级格式：再次点击相同格式会恢复为普通段落 */
  const toggleBlock = (tag) => {
    const el = editorRef.current
    if (!el) return
    el.focus()
    const anchor = window.getSelection()?.anchorNode
    let current = anchor?.nodeType === 3 ? anchor.parentElement : anchor
    while (current && current !== el && !/^(H2|H3|BLOCKQUOTE|P)$/.test(current.tagName || '')) {
      current = current.parentElement
    }
    const isSame = current && current.tagName === tag
    document.execCommand('formatBlock', false, isSame ? 'P' : tag)
    emitChange()
  }

  const handleLink = () => {
    const url = window.prompt('请输入链接地址：', 'https://')
    if (!url) return
    const el = editorRef.current
    if (!el) return
    el.focus()
    const selection = window.getSelection()
    if (selection && selection.isCollapsed) {
      const safeUrl = url.replace(/"/g, '%22')
      document.execCommand(
        'insertHTML',
        false,
        `<a href="${safeUrl}" target="_blank" rel="noreferrer">${safeUrl}</a>`,
      )
    } else {
      document.execCommand('createLink', false, url)
    }
    emitChange()
  }

  const handleImage = () => {
    const url = window.prompt('请输入图片地址：', 'https://')
    if (!url) return
    exec('insertImage', url)
  }

  const handlePaste = (event) => {
    const text = event.clipboardData?.getData('text/plain')
    if (text) {
      event.preventDefault()
      document.execCommand('insertText', false, text)
    }
  }

  const wordCount = stripHtml(value).length

  return (
    <div className="rich-editor">
      <div className="rich-toolbar">
        <div className="rich-toolbar-group">
          <ToolButton title="二级标题" onClick={() => toggleBlock('H2')}>
            H2
          </ToolButton>
          <ToolButton title="三级标题" onClick={() => toggleBlock('H3')}>
            H3
          </ToolButton>
          <span className="rich-divider" />
          <ToolButton title="加粗" icon={<BoldOutlined />} onClick={() => exec('bold')} />
          <ToolButton title="斜体" icon={<ItalicOutlined />} onClick={() => exec('italic')} />
          <ToolButton
            title="下划线"
            icon={<UnderlineOutlined />}
            onClick={() => exec('underline')}
          />
          <span className="rich-divider" />
          <ToolButton
            title="无序列表"
            icon={<UnorderedListOutlined />}
            onClick={() => exec('insertUnorderedList')}
          />
          <ToolButton
            title="有序列表"
            icon={<OrderedListOutlined />}
            onClick={() => exec('insertOrderedList')}
          />
          <ToolButton title="引用" onClick={() => toggleBlock('BLOCKQUOTE')}>
            ❝
          </ToolButton>
          <span className="rich-divider" />
          <ToolButton title="插入链接" icon={<LinkOutlined />} onClick={handleLink} />
          <ToolButton title="插入图片" icon={<PictureOutlined />} onClick={handleImage} />
          <span className="rich-divider" />
          <ToolButton
            title="清除格式"
            icon={<ClearOutlined />}
            onClick={() => exec('removeFormat')}
          />
          <ToolButton title="撤销" icon={<UndoOutlined />} onClick={() => exec('undo')} />
          <ToolButton title="重做" icon={<RedoOutlined />} onClick={() => exec('redo')} />
        </div>

        <div className="rich-toolbar-group rich-toolbar-right">
          <span className="rich-word-count">{wordCount} 字</span>
          <Button
            type={preview ? 'primary' : 'text'}
            size="small"
            icon={preview ? <EditOutlined /> : <EyeOutlined />}
            onClick={() => setPreview((prev) => !prev)}
          >
            {preview ? '继续编辑' : '预览'}
          </Button>
        </div>
      </div>

      {preview ? (
        <div
          className="post-content rich-preview"
          dangerouslySetInnerHTML={{
            __html: value || '<p class="rich-preview-empty">暂无内容，请先编辑正文。</p>',
          }}
        />
      ) : (
        <div
          id={id}
          ref={editorRef}
          className="post-content rich-editor-area"
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={emitChange}
          onBlur={() => {
            focusedRef.current = false
            emitChange()
            if (onBlur) onBlur()
          }}
          onFocus={() => {
            focusedRef.current = true
          }}
          onPaste={handlePaste}
        />
      )}
    </div>
  )
}
