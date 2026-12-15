import Dexie from 'dexie'
import { schema } from '../model/project'
import { get, ui, useEditor } from './editor'
const db = new Dexie('camplot-studio-demo')
db.version(1).stores({ drafts: '' })
const drafts = db.table('drafts')

export async function restoreDraft() {
  try {
    const raw = await drafts.get('last')
    if (raw) {
      const project = schema.parse(raw)
      ui({ project, selected: project.cameras.find((c) => c.visible)?.id ?? null, status: '已自动保存' })
    }
  } catch {
    ui({ status: '仅本次会话', notice: '上次草稿无法读取，请使用文件保存本次修改' })
    return
  }
  let writing = false
  async function write() {
    if (writing) return
    writing = true
    let revision: number
    do {
      revision = get().revision
      ui({ status: '保存中' })
      try {
        await drafts.put(get().project, 'last')
        ui({ status: '已自动保存' })
      } catch {
        ui({ status: '保存失败' })
      }
    } while (revision !== get().revision)
    writing = false
  }
  useEditor.subscribe((a, b) => {
    if (a.revision !== b.revision) void write()
  })
  if (get().status === '保存中') void write()
}
