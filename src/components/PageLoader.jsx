import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function PageLoader() {
    const loaderRef = useRef(null)

    useEffect(() => {
        const loader = loaderRef.current
        gsap.to(loader, {
            opacity: 0,
            duration: 0.6,
            delay: 1.4,
            ease: 'power2.inOut',
            onComplete: () => {
                loader.classList.add('hidden')
                document.body.classList.add('gsap-ready')
                // Dispatch a custom event so other components know animations can start
                window.dispatchEvent(new Event('loaderDone'))
            }
        })
    }, [])

    return (
        <div className="page-loader" ref={loaderRef}>
            <div className="loader-content">
                <img className="loader-logo" src="/logo.png" alt="AskMyNotes" style={{ width: 60, height: 60, borderRadius: 12 }} />
                <div className="loader-bar"><div className="loader-progress"></div></div>
            </div>
        </div>
    )
}
