import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function CustomCursor() {
    const dotRef = useRef(null)
    const ringRef = useRef(null)

    useEffect(() => {
        // Only run cursor on non-touch devices
        if (!window.matchMedia('(hover: hover)').matches) return

        const dot = dotRef.current
        const ring = ringRef.current
        let mouseX = 0, mouseY = 0
        let ringX = 0, ringY = 0

        const handleMouseMove = (e) => {
            mouseX = e.clientX
            mouseY = e.clientY
            gsap.set(dot, { x: mouseX, y: mouseY })
        }

        document.addEventListener('mousemove', handleMouseMove)

        const tickerCb = () => {
            ringX += (mouseX - ringX) * 0.15
            ringY += (mouseY - ringY) * 0.15
            gsap.set(ring, { x: ringX, y: ringY })
        }
        gsap.ticker.add(tickerCb)

        // Hover effect on interactive elements
        const addHover = () => {
            const hoverTargets = document.querySelectorAll('a, button, .nav-cta, .feature-card, .lesson-card, .topic-card, .testimonial-card, .skill-tag, .branch-option, .social-icon')
            const enter = () => { dot.classList.add('hover'); ring.classList.add('hover') }
            const leave = () => { dot.classList.remove('hover'); ring.classList.remove('hover') }
            hoverTargets.forEach(el => {
                el.addEventListener('mouseenter', enter)
                el.addEventListener('mouseleave', leave)
            })
        }
        // Delay to ensure DOM is ready
        setTimeout(addHover, 2000)

        return () => {
            document.removeEventListener('mousemove', handleMouseMove)
            gsap.ticker.remove(tickerCb)
        }
    }, [])

    return (
        <>
            <div className="cursor-dot" ref={dotRef}></div>
            <div className="cursor-ring" ref={ringRef}></div>
        </>
    )
}
