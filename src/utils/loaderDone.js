// Utility to safely register init callbacks after the loader is done.
// If the loader has already completed, the callback fires immediately.
// Otherwise, it waits for the 'loaderDone' custom event.

let loaderDone = false

// Listen globally once
if (typeof window !== 'undefined') {
    window.addEventListener('loaderDone', () => { loaderDone = true })
}

export function onLoaderDone(callback) {
    if (loaderDone) {
        // Already done — run immediately
        callback()
    } else {
        const handler = () => {
            loaderDone = true
            callback()
        }
        window.addEventListener('loaderDone', handler, { once: true })
        // Return cleanup
        return () => window.removeEventListener('loaderDone', handler)
    }
    return () => { } // no-op cleanup
}
