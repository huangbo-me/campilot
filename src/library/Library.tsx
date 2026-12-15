import { useState } from 'react'
import { Search, Plus, LockKeyhole } from 'lucide-react'
import { kinds, type Kind } from '../model/project'
import { defaultLens } from '../model/sample'
import { addCamera } from '../store/editor'

const pro = [
  '轨道',
  '摇臂',
  '斯坦尼康',
  '天眼',
  '飞猫',
  '慢动作',
  '摄像塔',
  '摄像台',
  '照相台',
  '照相机',
  '电影机',
]
export function Library() {
  const [choice, set] = useState<Kind>('长焦')
  const [search, query] = useState('')
  const matches = (kind: string) => kind.toLowerCase().includes(search.trim().toLowerCase())
  return (
    <div className="library">
      <label className="search">
        <Search />
        <input
          type="search"
          placeholder="搜索设备 / 岗位"
          value={search}
          onChange={(e) => query(e.target.value)}
        />
      </label>
      <div className="libraryScroll">
        <h3>
          基础机位 <small>{kinds.length}</small>
        </h3>
        <div className="kindGrid">
          {kinds.map((k, i) => {
            return (
              matches(k) && (
                <button key={k} className={choice === k ? 'active' : ''} onClick={() => set(k)}>
                  <img src={'./catalog/' + i + '.webp'} alt="" />
                  <span>{k}</span>
                </button>
              )
            )
          })}
        </div>
        {pro.some(matches) && (
          <h3>
            专业机位 <small>演示版未开放</small>
          </h3>
        )}
        <div className="kindGrid">
          {pro.filter(matches).map((k) => (
            <button key={k} disabled>
              <LockKeyhole />
              {k}
            </button>
          ))}
        </div>
        {![...kinds, ...pro].some(matches) && <p>没有匹配的设备</p>}
      </div>
      <div className="libraryFoot">
        <span>
          {choice} · {defaultLens[choice]} mm
        </span>
        <button className="gold btn" onClick={() => addCamera(choice)}>
          <Plus />
          添加机位
        </button>
      </div>
    </div>
  )
}
