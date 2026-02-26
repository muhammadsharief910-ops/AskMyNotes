import { useEffect } from 'react'
import gsap from 'gsap'
import { onLoaderDone } from '../utils/loaderDone.js'

const testimonials = [
    { quote: '"I never write reviews but I absolutely love this, 3 lessons in and I\'m very impressed."', author: 'ANDREA' },
    { quote: '"Really thoughtful and well presented content. Easy to learn important concepts on the go when you have a few minutes of down time."', author: 'PETER' },
    { quote: '"Essential app for thinking logically and critically."', author: 'LUKE' },
    { quote: '"This is weirdly satisfying. It makes me feel like I\'m finally not wasting my time and doing something useful."', author: 'EVAN' },
]

export default function TestimonialsSection() {
    useEffect(() => {
        const cleanup = onLoaderDone(() => {
            gsap.to('.testimonials-section', {
                scrollTrigger: { trigger: '.testimonials-section', start: 'top 85%', toggleActions: 'play none none none' },
                opacity: 1, y: 0, duration: 0.8, ease: 'power3.out'
            })
            const testimonialCards = gsap.utils.toArray('.testimonial-card')
            gsap.from(testimonialCards, {
                scrollTrigger: { trigger: '.testimonials-grid', start: 'top 85%', toggleActions: 'play none none none' },
                opacity: 0, y: 50, scale: 0.95, duration: 0.6, stagger: 0.1, ease: 'power3.out'
            })
        })

        return cleanup
    }, [])

    return (
        <section className="testimonials-section animate-on-scroll">
            <div className="testimonials-content">
                <span className="section-label">LOVE FROM THE COMMUNITY</span>
                <h2 className="testimonials-title">What learners are saying</h2>
                <div className="testimonials-grid">
                    {testimonials.map((t, i) => (
                        <div className="testimonial-card" key={i}>
                            <p className="testimonial-quote">{t.quote}</p>
                            <span className="testimonial-author">{t.author}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
