import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext.jsx'
import { supabase } from '../config/supabase.js'

const NotebookContext = createContext()

export function NotebookProvider({ children }) {
    const [notebooks, setNotebooks] = useState([])
    const [activeNotebook, setActiveNotebook] = useState(null)
    const { user } = useAuth()

    // Load notebooks from Supabase when user changes
    useEffect(() => {
        if (!user) {
            setNotebooks([])
            setActiveNotebook(null)
            return
        }
        const loadNotebooks = async () => {
            const { data, error } = await supabase
                .from('notebooks')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: true })
            if (!error && data) {
                setNotebooks(data.map(row => ({
                    id: row.id,
                    name: row.name,
                    icon: row.icon,
                })))
            }
        }
        loadNotebooks()
    }, [user])

    const addNotebook = async (name) => {
        const icons = ['📁', '📂', '📒', '📓', '📔', '📕', '📗', '📘', '📙', '🗂️']
        const icon = icons[Math.floor(Math.random() * icons.length)]

        if (!user) return null

        const { data, error } = await supabase
            .from('notebooks')
            .insert({ user_id: user.id, name, icon })
            .select()
            .single()

        if (!error && data) {
            const newNb = { id: data.id, name: data.name, icon: data.icon }
            setNotebooks(prev => [...prev, newNb])
            return newNb
        }
        return null
    }

    const removeNotebook = async (id) => {
        await supabase.from('notebooks').delete().eq('id', id)
        setNotebooks(prev => prev.filter(nb => nb.id !== id))
        if (activeNotebook?.id === id) setActiveNotebook(null)
    }

    return (
        <NotebookContext.Provider value={{
            notebooks,
            activeNotebook,
            setActiveNotebook,
            addNotebook,
            removeNotebook,
        }}>
            {children}
        </NotebookContext.Provider>
    )
}

export function useNotebooks() {
    return useContext(NotebookContext)
}
