import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Plus, Trash2 } from 'lucide-react'
import { useAppState } from '../../context/AppStateContext'
import { dayKey } from '../../lib/habits'

export function DailyTodos() {
  const { state, addTodo, toggleTodo, removeTodo } = useAppState()
  const [newTodo, setNewTodo] = useState('')
  
  const key = dayKey(new Date())
  const todayTodos = state.todos[key] || []
  
  const completedCount = todayTodos.filter(t => t.completed).length
  const totalCount = todayTodos.length
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100)

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (newTodo.trim()) {
      addTodo(newTodo.trim())
      setNewTodo('')
    }
  }

  return (
    <div className="glass-panel h-full rounded-2xl border border-white/10 p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-white">Daily Todos</h3>
          <p className="text-sm text-v-muted">Execute your objectives.</p>
        </div>
        <div className="flex flex-col items-end">
          <div className="text-2xl font-bold text-white">{completedCount}/{totalCount}</div>
          <div className="text-xs text-v-cyan font-medium">{progress}% Complete</div>
        </div>
      </div>
      
      <div className="w-full h-1.5 bg-white/5 rounded-full mb-5 overflow-hidden">
        <motion.div 
          className="h-full bg-gradient-to-r from-v-purple to-v-cyan"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <form onSubmit={handleAdd} className="mb-4 relative">
        <input
          type="text"
          value={newTodo}
          onChange={e => setNewTodo(e.target.value)}
          placeholder="Add a new objective..."
          className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white placeholder-white/30 focus:outline-none focus:border-v-cyan transition-colors"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-v-cyan/20 text-v-cyan hover:bg-v-cyan hover:text-white rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </form>

      <div className="flex-1 overflow-y-auto pr-2 space-y-2 max-h-[300px]">
        {todayTodos.length === 0 ? (
          <div className="text-center py-6 text-sm text-white/40">
            No objectives set for today.
          </div>
        ) : (
          <AnimatePresence>
            {todayTodos.map(todo => (
              <motion.div
                key={todo.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleTodo(todo.id)}
                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                      todo.completed 
                        ? 'bg-v-cyan border-v-cyan text-v-bg' 
                        : 'border-white/20 text-transparent hover:border-v-cyan'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <span className={`text-sm transition-all ${todo.completed ? 'text-white/40 line-through' : 'text-white'}`}>
                    {todo.text}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeTodo(todo.id)}
                  className="p-1.5 text-v-red/60 hover:text-v-red hover:bg-v-red/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
