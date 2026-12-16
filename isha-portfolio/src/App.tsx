
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode, PointerEvent as ReactPointerEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import ThreeScene from './ThreeScene'
import './App.css'

const scenes = ['INTRO', 'ABOUT', 'SKILLS', 'PROJECTS', 'CONTACT']

const transition = {
  duration: 0.85,
  ease: [0.22, 1, 0.36, 1] as const,
}

const sceneVariants = {
  initial: {
    opacity: 0,
    y: 65,
    scale: 0.94,
    filter: 'blur(14px)',
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
  },
  exit: {
    opacity: 0,
    y: -65,
    scale: 1.04,
    filter: 'blur(14px)',
  },
}

function Reveal({
  children,
  delay = 0,
}: {
  children: ReactNode
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{
        duration: 0.8,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  )
}

function ParticleField() {
  return (
    <div className="particle-field" aria-hidden="true">
      {Array.from({ length: 90 }, (_, index) => (
        <span
          key={index}
          className="particle"
          style={{
            left: `${(index * 37 + 11) % 100}%`,
            top: `${(index * 61 + 7) % 100}%`,
            animationDelay: `${(index % 9) * -0.7}s`,
            animationDuration: `${5 + (index % 6)}s`,
          }}
        />
      ))}
    </div>
  )
}

function App() {
  const [activeScene, setActiveScene] = useState(0)
  const locked = useRef(false)
  const unlockTimer = useRef<number | null>(null)

  const goToScene = useCallback(
    (index: number) => {
      if (locked.current || index === activeScene) return

      const next = Math.max(0, Math.min(scenes.length - 1, index))

      locked.current = true
      setActiveScene(next)

      if (unlockTimer.current !== null) {
        window.clearTimeout(unlockTimer.current)
      }

      unlockTimer.current = window.setTimeout(() => {
        locked.current = false
        unlockTimer.current = null
      }, 950)
    },
    [activeScene],
  )

  const navigate = useCallback(
    (direction: number) => {
      goToScene(activeScene + direction)
    },
    [activeScene, goToScene],
  )

  // INTERACTIVE PARTICLE MOVEMENT
  const handleParticleMove = (
    event: ReactPointerEvent<HTMLElement>,
  ) => {
    if (event.pointerType === 'touch') return

    const portfolio = event.currentTarget

    portfolio.style.setProperty(
      '--cursor-glow-x',
      `${event.clientX}px`,
    )

    portfolio.style.setProperty(
      '--cursor-glow-y',
      `${event.clientY}px`,
    )

    const particles =
      portfolio.querySelectorAll<HTMLElement>('.particle')

    const mouseX = event.clientX
    const mouseY = event.clientY
    const radius = 160

    particles.forEach((particle) => {
      const rect = particle.getBoundingClientRect()

      const particleX = rect.left + rect.width / 2
      const particleY = rect.top + rect.height / 2

      const dx = particleX - mouseX
      const dy = particleY - mouseY

      const distance = Math.sqrt(dx * dx + dy * dy)

      if (distance < radius && distance > 0) {
        const force = (1 - distance / radius) * 65

        const moveX = (dx / distance) * force
        const moveY = (dy / distance) * force

        particle.style.translate = `${moveX}px ${moveY}px`
      } else {
        particle.style.translate = '0px 0px'
      }
    })
  }

  const handleParticleLeave = (
    event: ReactPointerEvent<HTMLElement>,
  ) => {
    const portfolio = event.currentTarget

    portfolio.style.setProperty('--cursor-glow-x', '-1000px')
    portfolio.style.setProperty('--cursor-glow-y', '-1000px')

    portfolio
      .querySelectorAll<HTMLElement>('.particle')
      .forEach((particle) => {
        particle.style.translate = '0px 0px'
      })
  }

  // SCENE NAVIGATION
  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()

      if (Math.abs(event.deltaY) < 30) return

      navigate(event.deltaY > 0 ? 1 : -1)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null

      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable
      ) {
        return
      }

      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault()
        navigate(1)
      }

      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault()
        navigate(-1)
      }
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [navigate])

  useEffect(() => {
    return () => {
      if (unlockTimer.current !== null) {
        window.clearTimeout(unlockTimer.current)
      }
    }
  }, [])

  return (
    <main
      className="cinematic-portfolio"
      onPointerMove={handleParticleMove}
      onPointerLeave={handleParticleLeave}
    >
      <ParticleField />

      {/* NAVBAR */}
      <nav className="navbar">
        <button
          className="logo"
          onClick={() => goToScene(0)}
          aria-label="Go to introduction"
        >
          <span className="logo-name">ISHIKA RASTOGI</span>
          <sup>®</sup>
        </button>

        <div className="nav-links">
          {scenes.map((scene, index) => (
            <button
              key={scene}
              className={
                activeScene === index ? 'nav-link active' : 'nav-link'
              }
              onClick={() => goToScene(index)}
            >
              {scene}
            </button>
          ))}
        </div>

        <div className="scene-count">
          {String(activeScene + 1).padStart(2, '0')}
          <span> / 05</span>
        </div>
      </nav>

      {/* SCENE CONTENT */}
      <div className="scene-stage">
        <AnimatePresence mode="wait">
          <motion.section
            key={activeScene}
            className={`scene scene-${activeScene}`}
            variants={sceneVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={transition}
          >
            {/* INTRO */}
            {activeScene === 0 && (
              <>
                <div className="scene-glow" />
                <ThreeScene />

                <div className="scene-content intro-content">
                  <Reveal delay={0.15}>
                    <p className="eyebrow">
                      SOFTWARE ENGINEERING STUDENT
                    </p>
                  </Reveal>

                  <Reveal delay={0.3}>
                    <h1>
                      BUILDING
                      <br />
                      <span>BEYOND</span>
                      <br />
                      THE SCREEN.
                    </h1>
                  </Reveal>

                  <Reveal delay={0.5}>
                    <p className="description">
                      Hello, I'm Ishika Rastogi. I turn ideas into
                      interactive digital experiences through code
                      and creativity.
                    </p>
                  </Reveal>

                  <Reveal delay={0.7}>
                    <button
                      className="action-button"
                      onClick={() => goToScene(3)}
                    >
                      EXPLORE MY WORK ↗
                    </button>
                  </Reveal>
                </div>
              </>
            )}

            {/* ABOUT */}
            {activeScene === 1 && (
              <div className="scene-content">
                <Reveal>
                  <p className="eyebrow">01 / GET TO KNOW ME</p>
                </Reveal>

                <Reveal delay={0.15}>
                  <h2>
                    BEHIND THE
                    <br />
                    <span>CODE.</span>
                  </h2>
                </Reveal>

                <Reveal delay={0.3}>
                  <p className="description">
                    I'm Ishika Rastogi, a Software Product Engineering
                    student interested in technology, design and
                    building solutions to real-world problems.
                  </p>
                </Reveal>

                <Reveal delay={0.5}>
                  <p className="small-note">
                    CURIOUS MIND. CREATIVE THINKING. CONSTANT BUILDING.
                  </p>
                </Reveal>
              </div>
            )}

            {/* SKILLS */}
            {activeScene === 2 && (
              <div className="scene-content">
                <Reveal>
                  <p className="eyebrow">02 / MY TECHNOLOGY UNIVERSE</p>
                </Reveal>

                <Reveal delay={0.15}>
                  <h2>
                    TOOLS OF
                    <br />
                    <span>CREATION.</span>
                  </h2>
                </Reveal>

                <div className="skill-grid">
                  {[
                    'HTML',
                    'CSS',
                    'JAVASCRIPT',
                    'TYPESCRIPT',
                    'REACT',
                    'TAILWIND',
                    'THREE.JS',
                    'PYTHON',
                  ].map((skill, index) => (
                    <motion.div
                      className="skill-card"
                      key={skill}
                      initial={{ opacity: 0, y: 25, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.25 + index * 0.08,
                      }}
                    >
                      {skill}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* PROJECTS */}
            {activeScene === 3 && (
              <div className="scene-content">
                <Reveal>
                  <p className="eyebrow">03 / SELECTED WORK</p>
                </Reveal>

                <Reveal delay={0.15}>
                  <h2>
                    IDEAS INTO
                    <br />
                    <span>REALITY.</span>
                  </h2>
                </Reveal>

                <div className="project-grid">
                  <motion.div
                    className="project-card"
                    initial={{ opacity: 0, y: 35 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.7 }}
                  >
                    <span>01 / IN DEVELOPMENT</span>
                    <h3>HER SAFE</h3>
                    <p>A digital safety-focused project.</p>
                    <span className="project-arrow">↗</span>
                  </motion.div>

                  <motion.div
                    className="project-card"
                    initial={{ opacity: 0, y: 35 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.7 }}
                  >
                    <span>02 / COMING SOON</span>
                    <h3>MORE SOON.</h3>
                    <p>More experiments and projects are on the way.</p>
                    <span className="project-arrow">↗</span>
                  </motion.div>
                </div>
              </div>
            )}

            {/* CONTACT */}
            {activeScene === 4 && (
              <div className="scene-content contact-content">
                <Reveal>
                  <p className="eyebrow">04 / LET'S CONNECT</p>
                </Reveal>

                <Reveal delay={0.15}>
                  <h2>
                    HAVE AN IDEA?
                    <br />
                    <span>LET'S BUILD.</span>
                  </h2>
                </Reveal>

                <Reveal delay={0.3}>
                  <p className="description">
                    Have a project, opportunity or interesting idea?
                    I'd love to hear about it.
                  </p>
                </Reveal>

                <Reveal delay={0.5}>
                  <a className="action-button" href="mailto:">
                    GET IN TOUCH ↗
                  </a>
                </Reveal>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </div>

      {/* SCENE CONTROLS */}
      <div className="scene-controls">
        <button
          onClick={() => navigate(-1)}
          disabled={activeScene === 0}
          aria-label="Previous scene"
        >
          ↑
        </button>

        <div className="scene-indicators">
          {scenes.map((scene, index) => (
            <button
              key={scene}
              className={
                activeScene === index ? 'indicator active' : 'indicator'
              }
              onClick={() => goToScene(index)}
              aria-label={`Go to ${scene}`}
            />
          ))}
        </div>

        <button
          onClick={() => navigate(1)}
          disabled={activeScene === scenes.length - 1}
          aria-label="Next scene"
        >
          ↓
        </button>
      </div>
    </main>
  )
}

export default App
