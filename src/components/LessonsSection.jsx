import { useEffect } from 'react'
import gsap from 'gsap'
import { onLoaderDone } from '../utils/loaderDone.js'

export default function LessonsSection() {
    useEffect(() => {
        const cleanup = onLoaderDone(() => {
            const lessonCards = gsap.utils.toArray('.lesson-card')
            lessonCards.forEach((card, i) => {
                const fromX = i % 2 === 0 ? -60 : 60
                gsap.set(card, { x: fromX })
                gsap.to(card, {
                    scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none none' },
                    opacity: 1, y: 0, x: 0, duration: 0.9, ease: 'power3.out'
                })
            })

            gsap.from('.branch-option', {
                scrollTrigger: { trigger: '.branch-demo', start: 'top 80%', toggleActions: 'play none none none' },
                opacity: 0, x: -30, duration: 0.5, stagger: 0.12, ease: 'power2.out'
            })

            gsap.to('.newspaper', {
                scrollTrigger: { trigger: '.lesson-card-mint', start: 'top bottom', end: 'bottom top', scrub: true },
                rotation: -2, y: -15, ease: 'none'
            })
        })

        return cleanup
    }, [])

    return (
        <section className="lessons-section" id="lessons">
            <div className="lessons-grid">
                <div className="lesson-card lesson-card-blue animate-on-scroll">
                    <div className="lesson-card-content">
                        <h2>Interactive non-linear lessons</h2>
                        <p>Our lessons are built around notable studies or events, and you explore them by following the threads that interest you most.</p>
                    </div>
                    <div className="lesson-visual">
                        <div className="branch-demo">
                            <div className="branch-root">
                                <div className="branch-icon">📺</div>
                                <h4>Milgram Experiment</h4>
                                <p className="branch-text">In the early 1960s, psychologist Stanley Milgram conducted one of the most infamous experiments in the history of psychology.</p>
                            </div>
                            <div className="branch-lines">
                                <div className="branch-option">What made the teachers obey the instructions?</div>
                                <div className="branch-option">What kind of people participated in the experiment?</div>
                                <div className="branch-option">What if someone refused?</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lesson-card lesson-card-mint animate-on-scroll">
                    <div className="lesson-card-content">
                        <h2>Real-life case studies</h2>
                        <p>Practice questions are based on real situations, and every answer option comes with detailed feedback.</p>
                    </div>
                    <div className="lesson-visual">
                        <div className="case-study-demo">
                            <div className="newspaper">
                                <div className="newspaper-header">THE UNENCRYPTED HERALD</div>
                                <p className="newspaper-text">23andMe is a genetic testing company that stores DNA data from millions of customers. In 2023, hackers accessed accounts of approximately 6.9 million 23andMe users by reusing passwords leaked from other websites.</p>
                            </div>
                            <div className="case-question">Who is responsible for this security failure?</div>
                            <div className="case-options">
                                <div className="case-option">This isn't a security failure, since no one hacked 23andMe's systems</div>
                                <div className="case-option">23andMe isn't responsible, because users reused their passwords</div>
                                <div className="case-option">What if someone refused?</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
