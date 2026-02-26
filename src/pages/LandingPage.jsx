import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import Lenis from 'lenis'

import PageLoader from '../components/PageLoader.jsx'
import CustomCursor from '../components/CustomCursor.jsx'
import Navbar from '../components/Navbar.jsx'
import MobileMenu from '../components/MobileMenu.jsx'
import Hero from '../components/Hero.jsx'
import LibrarySection from '../components/LibrarySection.jsx'
import { useFiles } from '../utils/FileContext.jsx'
import FeaturesSection from '../components/FeaturesSection.jsx'
import LessonsSection from '../components/LessonsSection.jsx'
import HumansSection from '../components/HumansSection.jsx'
import TopicsSection from '../components/TopicsSection.jsx'
import DownloadSection from '../components/DownloadSection.jsx'
import MisinfoSection from '../components/MisinfoSection.jsx'
import TestimonialsSection from '../components/TestimonialsSection.jsx'
import FAQSection from '../components/FAQSection.jsx'
import Footer from '../components/Footer.jsx'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

export default function LandingPage() {
    const lenisRef = useRef(null)
    const mobileMenuOpenRef = useRef(false)
    const { uploadedFiles, setUploadedFiles } = useFiles()

    useEffect(() => {
        // Initialize Lenis smooth scrolling
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: 'vertical',
            gestureDirection: 'vertical',
            smooth: true,
            smoothTouch: false,
            touchMultiplier: 2,
        })
        lenisRef.current = lenis

        function raf(time) {
            lenis.raf(time)
            requestAnimationFrame(raf)
        }
        requestAnimationFrame(raf)

        lenis.on('scroll', ScrollTrigger.update)
        gsap.ticker.add((time) => {
            lenis.raf(time * 1000)
        })
        gsap.ticker.lagSmoothing(0)

        return () => {
            lenis.destroy()
            ScrollTrigger.getAll().forEach(st => st.kill())
        }
    }, [])

    const handleMobileMenuToggle = (isOpen) => {
        mobileMenuOpenRef.current = isOpen
        if (isOpen) {
            document.body.style.overflow = 'hidden'
            lenisRef.current?.stop()
        } else {
            document.body.style.overflow = ''
            lenisRef.current?.start()
        }
    }

    const handleNavClick = (href) => {
        const target = document.querySelector(href)
        if (target && lenisRef.current) {
            lenisRef.current.scrollTo(target, {
                offset: -80,
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
            })
        }
    }

    return (
        <>
            <PageLoader />
            <CustomCursor />
            <a href="#main-content" className="skip-link">Skip to main content</a>
            <Navbar onNavClick={handleNavClick} onMenuToggle={handleMobileMenuToggle} />
            <MobileMenu onNavClick={handleNavClick} onMenuToggle={handleMobileMenuToggle} />
            <main id="main-content">
                <Hero />
                <LibrarySection uploadedFiles={uploadedFiles} setUploadedFiles={setUploadedFiles} />
                <FeaturesSection />
                <LessonsSection />
                <HumansSection />
                <TopicsSection />
                <DownloadSection />
                <MisinfoSection />
                <TestimonialsSection />
                <FAQSection />
            </main>
            <Footer onNavClick={handleNavClick} />
        </>
    )
}
