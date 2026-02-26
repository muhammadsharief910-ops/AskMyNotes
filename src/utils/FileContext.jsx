import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext.jsx'
import { useNotebooks } from './NotebookContext.jsx'
import { supabase } from '../config/supabase.js'

const FileContext = createContext()

export function FileProvider({ children }) {
    const [uploadedFiles, setUploadedFiles] = useState([])
    const [loadingFiles, setLoadingFiles] = useState(false)
    const { user } = useAuth()
    const { activeNotebook } = useNotebooks()

    // Load files from Supabase when user or active notebook changes
    useEffect(() => {
        if (!user) {
            setUploadedFiles([])
            return
        }
        loadFiles()
    }, [user, activeNotebook])

    const loadFiles = useCallback(async () => {
        if (!user) return
        setLoadingFiles(true)
        try {
            let query = supabase
                .from('files')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })

            // If a notebook is selected, filter by it
            if (activeNotebook) {
                query = query.eq('notebook_id', activeNotebook.id)
            }

            const { data, error } = await query
            if (error) { console.error('Load files error:', error); return }
            console.log('[LOAD FILES] Rows from DB:', (data || []).map(r => ({ id: r.id, name: r.name, textLen: r.extracted_text?.length || 0 })))

            // Generate signed URLs for each file
            const entries = await Promise.all((data || []).map(async (row) => {
                let objectUrl = ''
                try {
                    const { data: urlData } = await supabase.storage
                        .from('user-files')
                        .createSignedUrl(row.storage_path, 3600) // 1hr expiry
                    objectUrl = urlData?.signedUrl || ''
                } catch (e) {
                    console.error('Signed URL error:', e)
                }

                return {
                    id: row.id,
                    name: row.name,
                    size: row.size,
                    fileType: row.file_type,
                    storagePath: row.storage_path,
                    text: row.extracted_text || '',
                    thumbnail: null, // thumbnails are generated client-side
                    objectUrl,
                    notebookId: row.notebook_id,
                    createdAt: row.created_at,
                }
            }))

            setUploadedFiles(entries)
        } finally {
            setLoadingFiles(false)
        }
    }, [user, activeNotebook])

    // Upload a file to Supabase Storage + save metadata
    const uploadFile = useCallback(async (file, fileType, extractedText, notebookId) => {
        if (!user || !notebookId) return null

        const filePath = `${user.id}/${notebookId}/${Date.now()}_${file.name}`

        // Upload to Storage
        const { error: uploadErr } = await supabase.storage
            .from('user-files')
            .upload(filePath, file)

        if (uploadErr) {
            console.error('Upload error:', uploadErr)
            throw uploadErr
        }

        // Get signed URL
        const { data: urlData } = await supabase.storage
            .from('user-files')
            .createSignedUrl(filePath, 3600)

        const sizeStr = file.size < 1024 * 1024
            ? (file.size / 1024).toFixed(1) + ' KB'
            : (file.size / (1024 * 1024)).toFixed(1) + ' MB'

        // Save metadata to files table
        const { data: inserted, error: insertErr } = await supabase
            .from('files')
            .insert({
                user_id: user.id,
                notebook_id: notebookId,
                name: file.name,
                size: sizeStr,
                file_type: fileType,
                storage_path: filePath,
                extracted_text: extractedText || '',
            })
            .select()
            .single()

        console.log('[UPLOAD FILE] Insert result:', { id: inserted?.id, name: inserted?.name, textLen: inserted?.extracted_text?.length || 0, insertErr })

        if (insertErr) {
            console.error('Insert metadata error:', insertErr)
            throw insertErr
        }

        const entry = {
            id: inserted.id,
            name: inserted.name,
            size: inserted.size,
            fileType: inserted.file_type,
            storagePath: inserted.storage_path,
            text: inserted.extracted_text || '',
            thumbnail: null,
            objectUrl: urlData?.signedUrl || '',
            notebookId: inserted.notebook_id,
            createdAt: inserted.created_at,
        }

        setUploadedFiles(prev => [entry, ...prev])
        return entry
    }, [user])

    // Delete a file from Storage + metadata
    const deleteFile = useCallback(async (fileId, storagePath) => {
        if (!user) return
        await supabase.storage.from('user-files').remove([storagePath])
        await supabase.from('files').delete().eq('id', fileId)
        setUploadedFiles(prev => prev.filter(f => f.id !== fileId))
    }, [user])

    return (
        <FileContext.Provider value={{
            uploadedFiles,
            setUploadedFiles,
            uploadFile,
            deleteFile,
            loadingFiles,
            loadFiles
        }}>
            {children}
        </FileContext.Provider>
    )
}

export function useFiles() {
    return useContext(FileContext)
}
