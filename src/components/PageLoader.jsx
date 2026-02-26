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
                <svg className="loader-logo" width="60" height="60" viewBox="0 0 36 36" fill="none">
                    <rect width="36" height="36" rx="8" fill="#C75050" />
                    <rect x="8" y="8" width="8" height="8" rx="2" fill="#fff" />
                    <rect x="20" y="8" width="8" height="8" rx="2" fill="#fff" />
                    <rect x="14" y="14" width="8" height="8" rx="2" fill="#fff" />
                    <rect x="8" y="20" width="8" height="8" rx="2" fill="#fff" />
                    <rect x="20" y="20" width="8" height="8" rx="2" fill="#fff" />
                </svg>
                <div className="loader-bar"><div className="loader-progress"></div></div>
            </div>
        </div>
    )
}
