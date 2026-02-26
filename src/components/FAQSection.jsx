import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { onLoaderDone } from '../utils/loaderDone.js'

const faqData = [
    { q: 'Who is Reasonal for?', a: "Reasonal is for professionals, students, lifelong learners, and anyone who wants to think more clearly and protect themselves from disinformation and manipulation. If you're tired of clickbait headlines, rage-bait arguments, questionable \"studies\" shared on social media, or conversations you later regretted wasting your time on, this app is for you." },
    { q: 'What can I learn on Reasonal?', a: "Reasonal teaches critical thinking, logical reasoning, data literacy, and media literacy through research-backed, non-linear lessons written by human experts. You'll learn to spot logical fallacies, recognize cognitive biases, interpret statistics and research studies, and identify misinformation and manipulation tactics." },
    { q: 'What are non-linear lessons?', a: "Unlike traditional courses, Reasonal lessons adapt to you. Each lesson is built around real research and real-world examples, not hypothetical textbook scenarios. You choose what to explore, and the content changes based on your choices." },
    { q: 'Is the content AI-generated?', a: 'No. Every lesson is written by human experts using verified sources. No AI generation, no hallucinations, no unverified claims or invented studies.' },
    { q: 'How is Reasonal different from other learning apps?', a: "Exclusive content written by human experts. Research-backed lessons citing actual studies. Adaptive learning paths that change based on your responses. Your path through a lesson won't be identical to someone else's." },
    { q: 'How much does Reasonal cost?', a: "Pricing varies by region. Reasonal offers monthly and annual plans, with the annual plan saving around 50%. If you like Reasonal but can't currently afford a subscription, email us at hello@reasonal.co." },
    { q: 'Do you offer free trials?', a: "Yes. Every new user gets a free trial with full access. No ads, no limits. We'll send a reminder before your trial ends." },
    { q: 'How do I get a refund?', a: 'All Reasonal subscriptions are processed through the Apple App Store. To request a refund, visit Apple\'s Report a Problem page, sign in with your Apple ID, select "Request a refund," and choose your Reasonal subscription.' },
]

export default function FAQSection() {
    const [activeIndex, setActiveIndex] = useState(0)

    useEffect(() => {
        const cleanup = onLoaderDone(() => {
            gsap.from('.faq-content', {
                scrollTrigger: { trigger: '.faq-section', start: 'top 80%', toggleActions: 'play none none none' },
                opacity: 0, y: 50, duration: 0.8, ease: 'power3.out'
            })
            const faqItems = gsap.utils.toArray('.faq-item')
            gsap.from(faqItems, {
                scrollTrigger: { trigger: '.faq-list', start: 'top 85%', toggleActions: 'play none none none' },
                opacity: 0, x: -30, duration: 0.5, stagger: 0.08, ease: 'power2.out'
            })
        })

        return cleanup
    }, [])

    const handleToggle = (i) => {
        setActiveIndex(prev => prev === i ? -1 : i)
    }

    return (
        <section className="faq-section" id="faq">
            <div className="faq-content">
                <span className="section-label">FAQ</span>
                <h2 className="faq-title">Frequently asked questions</h2>
                <div className="faq-list">
                    {faqData.map((item, i) => (
                        <div className={`faq-item ${activeIndex === i ? 'active' : ''}`} key={i}>
                            <button className="faq-question" onClick={() => handleToggle(i)}>
                                <span>{item.q}</span>
                                <span className="faq-toggle">{activeIndex === i ? '−' : '+'}</span>
                            </button>
                            <div className="faq-answer">
                                <p>{item.a}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
