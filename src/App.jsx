import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  Heart,
  MapPin,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PHOTOS, WEDDING } from './wedding'
import './App.css'

gsap.registerPlugin(ScrollTrigger)

const PalaceScene = lazy(() => import('./PalaceScene.jsx'))

function Loader({ progress }) {
  return (
    <div className="loader" aria-live="polite">
      <div className="loader-orbit">
        <span className="loader-mandala">✳</span>
        <span className="loader-monogram">A <i>&amp;</i> P</span>
      </div>
        <p className="eyebrow">A royal invitation</p>
        <h1>Preparing your <span>invitation</span></h1>
      <div className="loader-track"><span style={{ width: `${progress}%` }} /></div>
      <p className="loader-percent">{progress}% <span>preparing your invitation</span></p>
    </div>
  )
}

function SectionTitle({ eyebrow, children, light = false }) {
  return (
    <div className={`section-title reveal${light ? ' is-light' : ''}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{children}</h2>
      <span className="title-ornament" aria-hidden="true"><i />✳<i /></span>
    </div>
  )
}

function GaneshMark() {
  return (
    <svg viewBox="0 0 148 148" role="img" aria-label="Auspicious golden Ganesh blessing">
      <circle cx="74" cy="74" r="66" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="74" cy="74" r="59" fill="none" stroke="currentColor" strokeWidth=".7" strokeDasharray="1 4" />
      <path d="M74 14 82 46 111 24 101 55 133 54 109 75 133 94 100 94 111 125 81 106 74 135 66 105 37 125 46 94 15 94 39 75 15 55 47 55 37 24 67 45Z" fill="none" stroke="currentColor" strokeWidth="1" opacity=".7" />
      <path d="M52 60c2-15 12-24 22-24s20 9 22 24c11-2 17 6 14 14-2 5-8 8-16 7 1 14-7 26-20 29-14-3-22-15-20-29-8 1-14-2-16-7-3-8 3-16 14-14Z" fill="currentColor" opacity=".14" stroke="currentColor" strokeWidth="2" />
      <path d="M56 55c4-8 11-12 18-12s14 4 18 12M74 48v9m-18 7c-2 15 3 21 12 22 8 1 12 8 8 14m-23-26c-7 2-10 0-12-4m44 4c7 2 10 0 12-4m-24 8c-8 0-12-6-9-12 3-5 12-5 15 0 4 7-2 12-9 12m0 0c-2 9-5 15-14 20" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="67" cy="62" r="1.7" fill="currentColor" />
      <circle cx="81" cy="62" r="1.7" fill="currentColor" />
    </svg>
  )
}

function Countdown({ onCalendar }) {
  const target = useMemo(() => new Date(WEDDING.timestamp).getTime(), [])
  const [remaining, setRemaining] = useState(() => Math.max(0, target - Date.now()))
  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(Math.max(0, target - Date.now())), 1000)
    return () => window.clearInterval(timer)
  }, [target])

  if (remaining === 0) {
    return (
      <div className="celebration-note">
        <Heart size={22} strokeWidth={1.35} />
        <p>The day has arrived. We can&apos;t wait to celebrate with you.</p>
      </div>
    )
  }

  const units = [
    ['Days', Math.floor(remaining / 86400000)],
    ['Hours', Math.floor((remaining / 3600000) % 24)],
    ['Minutes', Math.floor((remaining / 60000) % 60)],
    ['Seconds', Math.floor((remaining / 1000) % 60)],
  ]
  return (
    <div className="countdown-wrap">
      <div className="countdown-grid" aria-label="Countdown to the wedding">
        {units.map(([label, value]) => (
          <div className="countdown-unit" key={label}>
            <span className="countdown-value" key={value}>{String(value).padStart(2, '0')}</span>
            <span className="countdown-label">{label}</span>
          </div>
        ))}
      </div>
      <button className="outline-button countdown-calendar" onClick={onCalendar} type="button">
        <CalendarDays size={16} /> Add to calendar
      </button>
    </div>
  )
}

function App() {
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [opened, setOpened] = useState(false)
  const [openingComplete, setOpeningComplete] = useState(false)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [musicStarted, setMusicStarted] = useState(false)
  const [currentPhoto, setCurrentPhoto] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [galleryInView, setGalleryInView] = useState(false)
  const [photoAutoplay, setPhotoAutoplay] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [scrollRevealed, setScrollRevealed] = useState(false)
  const [notice, setNotice] = useState('')
  const [heroActive, setHeroActive] = useState(true)
  const audioRef = useRef(null)
  const heroRef = useRef(null)
  const galleryExperienceRef = useRef(null)
  const touchStartX = useRef(null)
  const noticeTimer = useRef(null)
  const openingTransitionTimer = useRef(null)

  useEffect(() => {
    let cancelled = false
    let ready = 0
    const images = PHOTOS.map(({ src }) => {
      const image = new Image()
      let settled = false
      return new Promise((resolve) => {
        const done = () => {
          if (settled) return
          settled = true
          ready += 1
          if (!cancelled) setProgress(Math.round((ready / PHOTOS.length) * 100))
          resolve()
        }
        image.onload = done
        image.onerror = done
        image.src = src
        if (image.complete) done()
      })
    })
    Promise.all(images).then(() => {
      if (cancelled) return
      const finish = () => {
        if (!cancelled) setLoading(false)
      }
      if (document.fonts?.ready) {
        document.fonts.ready.then(finish)
      } else {
        finish()
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!heroRef.current) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setHeroActive(entry.isIntersecting),
      { threshold: 0.05 },
    )
    observer.observe(heroRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!galleryExperienceRef.current) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setGalleryInView(entry.isIntersecting),
      { threshold: 0.15 },
    )
    observer.observe(galleryExperienceRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!photoAutoplay || !galleryInView || fullscreen) return undefined
    const timer = window.setInterval(() => {
      if (!document.hidden) setCurrentPhoto((index) => (index + 1) % PHOTOS.length)
    }, 2000)
    return () => window.clearInterval(timer)
  }, [currentPhoto, fullscreen, galleryInView, photoAutoplay])

  useEffect(() => {
    if (loading) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set('.chapter .reveal', { autoAlpha: 1, y: 0 })
      return undefined
    }
    const context = gsap.context(() => {
      gsap.utils.toArray('.chapter .reveal').forEach((element) => {
        gsap.fromTo(
          element,
          { autoAlpha: 0, y: 25 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.95,
            ease: 'power2.out',
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          },
        )
      })
      gsap.utils.toArray('.petal-drift').forEach((petal, index) => {
        gsap.to(petal, {
          y: index % 2 ? -42 : 32,
          rotation: index % 2 ? 54 : -48,
          duration: 7 + index,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      })
    })
    return () => context.revert()
  }, [loading])

  useEffect(() => {
    if (!fullscreen) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') setFullscreen(false)
      if (event.key === 'ArrowRight') setCurrentPhoto((index) => (index + 1) % PHOTOS.length)
      if (event.key === 'ArrowLeft') setCurrentPhoto((index) => (index + PHOTOS.length - 1) % PHOTOS.length)
    }
    window.addEventListener('keydown', handleKey)
    document.body.classList.add('modal-open')
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.classList.remove('modal-open')
    }
  }, [fullscreen])

  useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current)
      if (openingTransitionTimer.current) window.clearTimeout(openingTransitionTimer.current)
    },
    [],
  )

  useEffect(() => {
    if (!openingComplete) return undefined
    const context = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set('.hero-reveal, .site-header', { autoAlpha: 1, y: 0 })
        return
      }
      gsap.fromTo(
        '.hero-reveal, .site-header',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.14, ease: 'power3.out' },
      )
    }, heroRef)
    return () => context.revert()
  }, [openingComplete])

  const showNotice = useCallback((message) => {
    setNotice(message)
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setNotice(''), 2600)
  }, [])

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      audio.volume = musicStarted ? 0.64 : 0.12
      const playback = audio.play()
      setMusicStarted(true)
      if (playback) {
        playback.then(() => {
          const startedAt = performance.now()
          const fade = () => {
            if (!audio.paused) {
              audio.volume = Math.min(0.64, 0.12 + ((performance.now() - startedAt) / 1400) * 0.52)
              if (audio.volume < 0.64) window.requestAnimationFrame(fade)
            }
          }
          window.requestAnimationFrame(fade)
        }).catch(() => showNotice('Tap play again to start the music.'))
      }
    } else {
      audio.pause()
    }
  }, [musicStarted, showNotice])

  const openInvitation = useCallback(() => {
    if (opened) return
    setOpened(true)
    const audio = audioRef.current
    if (audio) {
      audio.volume = 0
      const playback = audio.play()
      setMusicStarted(true)
      if (playback) {
        playback.then(() => {
          const startedAt = performance.now()
          const fade = () => {
            if (!audio.paused) {
              audio.volume = Math.min(0.64, ((performance.now() - startedAt) / 2200) * 0.64)
              if (audio.volume < 0.64) window.requestAnimationFrame(fade)
            }
          }
          window.requestAnimationFrame(fade)
        }).catch(() => showNotice('Your invitation is open. Tap the music control to listen.'))
      }
    }
  }, [opened, showNotice])

  const finishOpening = useCallback(() => {
    setOpeningComplete(true)
    openingTransitionTimer.current = window.setTimeout(() => {
      document.getElementById('ganesha')?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      })
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 1500)
  }, [])

  const resetInvitation = useCallback(() => {
    if (openingTransitionTimer.current) window.clearTimeout(openingTransitionTimer.current)
    openingTransitionTimer.current = null
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.currentTime = 0
    }
    setMusicStarted(false)
    setMusicPlaying(false)
    setOpened(false)
    setOpeningComplete(false)
    setScrollRevealed(false)
    setCurrentPhoto(0)
    setFullscreen(false)
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }, [])

  const addCalendarEvent = useCallback(() => {
    const start = new Date(WEDDING.timestamp).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
    const end = new Date(new Date(WEDDING.timestamp).getTime() + 3 * 60 * 60 * 1000)
      .toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
    const escapeCalendarText = (text) => text.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;')
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Ankit and Pratiksha//Royal Wedding//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:ankit-pratiksha-wedding-20270129@invitation`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${escapeCalendarText('The Wedding of Ankit & Pratiksha')}`,
      `LOCATION:${escapeCalendarText(`${WEDDING.venue}, ${WEDDING.address}`)}`,
      `DESCRIPTION:${escapeCalendarText(WEDDING.invitation)}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ]
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const download = document.createElement('a')
    download.href = url
    download.download = 'ankit-and-pratiksha-wedding.ics'
    download.click()
    URL.revokeObjectURL(url)
    showNotice('Your calendar invitation is ready.')
  }, [showNotice])

  const nextPhoto = useCallback((direction) => {
    setCurrentPhoto((index) => (index + direction + PHOTOS.length) % PHOTOS.length)
  }, [])

  const handleGalleryTouchEnd = useCallback((event) => {
    if (touchStartX.current === null) return
    const change = touchStartX.current - event.changedTouches[0].clientX
    if (Math.abs(change) > 36) nextPhoto(change > 0 ? 1 : -1)
    touchStartX.current = null
  }, [nextPhoto])

  const shareInvitation = useCallback(async () => {
    const details = {
      title: 'The Wedding of Ankit & Pratiksha',
      text: 'With love, we invite you to celebrate the wedding of Ankit & Pratiksha on 29 January 2027.',
      url: window.location.href,
    }
    try {
      if (navigator.share) {
        await navigator.share(details)
        return
      }
      await navigator.clipboard.writeText(details.url)
      showNotice('Invitation link copied to clipboard.')
    } catch (error) {
      if (error.name === 'AbortError') return
      showNotice('Please copy the invitation link from your browser to share.')
    }
  }, [showNotice])

  const copyAddress = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(`${WEDDING.venue}, ${WEDDING.address}`)
      showNotice('Wedding address copied to clipboard.')
    } catch {
      showNotice('Select and copy: ' + WEDDING.venue + ', ' + WEDDING.address)
    }
  }, [showNotice])

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/wedding-invitation.mp3"
        loop
        preload="auto"
        onPlay={() => setMusicPlaying(true)}
        onPause={() => setMusicPlaying(false)}
      />
      {openingComplete && (
        <header className="site-header hero-reveal">
          <a className="brand-mark" href="#home" aria-label="Ankit and Pratiksha, back to beginning">
            <span>A</span><i>&amp;</i><span>P</span>
          </a>
          <nav className="header-links" aria-label="Wedding invitation">
            <a href="#couple">The couple</a>
            <a href="#celebration">The celebration</a>
            <a href="#location">The venue</a>
          </nav>
          <button
            type="button"
            className={`music-button${musicPlaying ? ' is-playing' : ''}`}
            onClick={toggleMusic}
            aria-label={musicPlaying ? 'Pause wedding music' : 'Play wedding music'}
            title={musicPlaying ? 'Pause music' : 'Play music'}
          >
            {musicPlaying ? <Pause size={15} fill="currentColor" /> : musicStarted ? <Play size={15} fill="currentColor" /> : <Music2 size={16} />}
            <span className="music-button-label">Music</span>
            <span className="music-bars" aria-hidden="true"><i /><i /><i /></span>
          </button>
        </header>
      )}

      <main className={openingComplete ? '' : 'opening-only'}>
        <section className={`hero${opened ? ' has-opened' : ''}`} id="home" ref={heroRef}>
          <div className="hero-canopy" aria-hidden="true">
            <span /><span /><span />
          </div>
          {!opened && (
            <div className="hero-prelude">
              <span className="eyebrow">A moment, kept for you</span>
              <span className="prelude-ornament" aria-hidden="true">✳</span>
            </div>
          )}
          {openingComplete && (
            <div className="hero-copy hero-reveal">
              <span className="eyebrow hero-eyebrow">An invitation woven with love</span>
              <h1>Ankit <span>&amp;</span><br className="mobile-break" /> Pratiksha</h1>
              <div className="hero-date"><i /> 29 · 01 · 2027 <i /></div>
            </div>
          )}
          <div className="invitation-stage">
            <div className="canvas-halo" aria-hidden="true" />
            <Suspense fallback={<div className="scene-loading" aria-hidden="true"><span>A &amp; P</span></div>}>
              <PalaceScene
                opened={opened}
                active={heroActive}
                onOpeningComplete={finishOpening}
                onOpen={() => { if (!opened) openInvitation() }}
              />
            </Suspense>
            {!openingComplete && (
              <button
                className="hero-instruction"
                type="button"
                disabled={opened}
                onClick={openInvitation}
              >
                <span className="ripple-ring"><Heart size={14} /></span>
                {opened ? 'Your invitation is opening' : 'Unseal our invitation'}
              </button>
            )}
            {openingComplete && <p className="hero-open-note hero-reveal" aria-live="polite">The beginning of our forever</p>}
            {openingComplete && <a className="hero-continue hero-reveal" href="#ganesha">
              <span>Enter the palace</span><ArrowDown size={15} />
            </a>}
          </div>
          {openingComplete && <div className="hero-bottom-note hero-reveal" aria-hidden="true">
            <span>Parbhani, Maharashtra</span><span>With the blessings of our families</span>
          </div>}
          <span className="petal-drift hero-petal petal-one" aria-hidden="true">✿</span>
          <span className="petal-drift hero-petal petal-two" aria-hidden="true">✽</span>
          <span className="petal-drift hero-petal petal-three" aria-hidden="true">✿</span>
        </section>

        <div className="palace-transition" aria-hidden="true">
          <div className="transition-arch"><i /><i /><i /></div>
          <span className="transition-label">A promise, a blessing, a beginning</span>
        </div>

        <section className="chapter blessing-chapter" id="ganesha">
          <div className="mandala-backdrop" aria-hidden="true" />
          <span className="petal-drift chapter-petal chapter-petal-a" aria-hidden="true">✿</span>
          <span className="petal-drift chapter-petal chapter-petal-b" aria-hidden="true">✽</span>
          <div className="blessing-content reveal">
            <div className="ganesh-medallion">
              <GaneshMark />
            </div>
            <span className="eyebrow">An auspicious beginning</span>
            <h2>Shree Ganeshaya Namah</h2>
            <p>With the blessings of Lord Ganesha and our beloved families</p>
            <div className="blessing-lamps" aria-hidden="true">
              <span><i /></span><span><i /></span><span><i /></span>
            </div>
          </div>
        </section>

        <section className="chapter couple-chapter" id="couple">
          <SectionTitle eyebrow="Together with their families">Two hearts, one forever</SectionTitle>
          <div className="couple-layout">
            <div className="couple-photo-frame reveal">
              <div className="photo-corner corner-tl" /><div className="photo-corner corner-tr" />
              <img src={PHOTOS[6].src} alt="Ankit and Pratiksha together in their wedding attire" />
              <div className="photo-caption"><span>A promise of always</span><i>29 · 01 · 2027</i></div>
            </div>
            <div className="couple-details reveal">
              <p className="invitation-verse">{WEDDING.invitation}</p>
              <div className="name-story">
                <span className="story-label">The groom</span>
                <h3>Ankit</h3>
                <p>Son of {WEDDING.parents.groom}</p>
              </div>
              <div className="story-flourish" aria-hidden="true"><i />&amp;<i /></div>
              <div className="name-story">
                <span className="story-label">The bride</span>
                <h3>Pratiksha</h3>
                <p>Daughter of {WEDDING.parents.bride}</p>
              </div>
            </div>
          </div>
          <a className="scroll-cue" href="#save-the-date"><span>Our story unfolds</span><ChevronDown size={15} /></a>
        </section>

        <section className="chapter date-chapter" id="save-the-date">
          <div className="date-architecture" aria-hidden="true">
            <div className="date-arch date-arch-outer" />
            <div className="date-arch date-arch-inner" />
            <span className="date-sunburst" />
          </div>
          <SectionTitle eyebrow="An afternoon to remember">The date is set</SectionTitle>
          <div className={`royal-scroll reveal${scrollRevealed ? ' is-unrolled' : ''}`}>
            <button
              className="scroll-rod scroll-rod-top"
              type="button"
              onClick={() => setScrollRevealed((value) => !value)}
              aria-label={scrollRevealed ? 'Roll up the wedding date scroll' : 'Unroll the wedding date scroll'}
            >
              <span className="rod-finial finial-left" /><span className="rod-core" />
              <span className="rod-finial finial-right" />
              <span className="scroll-tassel" aria-hidden="true" />
            </button>
            <div className="scroll-parchment">
              <div className="scroll-content">
                <span className="scroll-inscription">✳</span>
                <span className="eyebrow">An invitation from our hearts</span>
                <p className="scroll-save">Save the date</p>
                <p className="scroll-weekday">Friday</p>
                <h3>29 <span>January</span></h3>
                <p className="scroll-year">2027</p>
                <span className="scroll-rule" />
                <p className="scroll-ceremony">Wedding ceremony</p>
                <p className="scroll-time">2:02 <span>PM</span> <small>IST</small></p>
              </div>
            </div>
            <button
              className="scroll-rod scroll-rod-bottom"
              type="button"
              onClick={() => setScrollRevealed((value) => !value)}
              aria-label="Toggle the wedding date scroll"
            >
              <span className="rod-finial finial-left" /><span className="rod-core" />
              <span className="rod-finial finial-right" />
            </button>
          </div>
          <button className="scroll-prompt" type="button" onClick={() => setScrollRevealed((value) => !value)}>
            <span className="scroll-prompt-orb">↟</span>
            {scrollRevealed ? 'The date we will always remember' : 'Pull to reveal our wedding date'}
          </button>
          <div className="countdown-panel reveal">
            <span className="eyebrow">Counting down to our forever</span>
            <Countdown onCalendar={addCalendarEvent} />
          </div>
        </section>

        <section className="chapter gallery-chapter" id="memories">
          <div className="gallery-heading">
            <SectionTitle eyebrow="Little moments, a lifetime of love">Our story in photographs</SectionTitle>
            <p className="gallery-intro">Nine frames. Two hearts. One beautiful journey.</p>
          </div>
          <div
            className="gallery-experience reveal"
            ref={galleryExperienceRef}
            onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX }}
            onTouchEnd={handleGalleryTouchEnd}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') nextPhoto(1)
              if (event.key === 'ArrowLeft') nextPhoto(-1)
            }}
            tabIndex={0}
            aria-label="Wedding photograph gallery. Use the left and right arrow keys to browse."
          >
            <div className="gallery-corridor" aria-hidden="true">
              <span className="corridor-pillar corridor-pillar-left" />
              <span className="corridor-pillar corridor-pillar-right" />
              <span className="corridor-lantern lantern-left">✧</span>
              <span className="corridor-lantern lantern-right">✧</span>
            </div>
            <button className="gallery-side side-prev" type="button" onClick={() => nextPhoto(-1)} aria-label="Previous photograph">
              <img src={PHOTOS[(currentPhoto + PHOTOS.length - 1) % PHOTOS.length].src} alt="" />
            </button>
            <button
              className="gallery-feature"
              type="button"
              onClick={() => setFullscreen(true)}
              aria-label={`View photograph ${currentPhoto + 1} of 9 full screen`}
            >
              <span className="gallery-gold-frame">
                <span className="frame-inner-corner frame-corner-tl" />
                <span className="frame-inner-corner frame-corner-tr" />
                <span className="frame-inner-corner frame-corner-bl" />
                <span className="frame-inner-corner frame-corner-br" />
                <img key={currentPhoto} src={PHOTOS[currentPhoto].src} alt={`Ankit and Pratiksha, photograph ${currentPhoto + 1} of 9`} />
                <span className="gallery-frame-number">{String(currentPhoto + 1).padStart(2, '0')} <i>/</i> 09</span>
              </span>
            </button>
            <button className="gallery-side side-next" type="button" onClick={() => nextPhoto(1)} aria-label="Next photograph">
              <img src={PHOTOS[(currentPhoto + 1) % PHOTOS.length].src} alt="" />
            </button>
            <div className="gallery-controls">
              <button className="gallery-arrow" type="button" onClick={() => nextPhoto(-1)} aria-label="Previous photograph"><ArrowLeft size={17} /></button>
              <div className="gallery-dots" aria-label="Choose a photograph">
                {PHOTOS.map((photo, index) => (
                  <button
                    className={index === currentPhoto ? 'is-active' : ''}
                    key={photo.src}
                    type="button"
                    onClick={() => setCurrentPhoto(index)}
                    aria-label={`Show photograph ${index + 1}`}
                    aria-current={index === currentPhoto ? 'true' : undefined}
                  />
                ))}
              </div>
              <button className="gallery-arrow" type="button" onClick={() => nextPhoto(1)} aria-label="Next photograph"><ArrowRight size={17} /></button>
              <button
                className="gallery-autoplay"
                type="button"
                onClick={() => setPhotoAutoplay((playing) => !playing)}
                aria-label={photoAutoplay ? 'Pause automatic photo slideshow' : 'Play automatic photo slideshow'}
                aria-pressed={photoAutoplay}
              >
                {photoAutoplay ? <Pause size={13} /> : <Play size={13} />}
              </button>
            </div>
            <p className="gallery-caption" aria-live={photoAutoplay ? 'off' : 'polite'}><i />{PHOTOS[currentPhoto].caption}<i /></p>
            <button className="gallery-fullscreen-hint" type="button" onClick={() => setFullscreen(true)}>View photograph <span>↗</span></button>
          </div>
          <div className="gallery-mosaic" aria-label="All nine photographs">
            {PHOTOS.filter((_, index) => index !== currentPhoto).map((photo) => {
              const index = PHOTOS.indexOf(photo)
              return (
                <button
                  className="mosaic-photo"
                  key={photo.src}
                  type="button"
                  aria-label={`Show photograph ${index + 1}`}
                  onClick={() => setCurrentPhoto(index)}
                >
                  <img src={photo.src} alt="" loading="lazy" />
                </button>
              )
            })}
          </div>
          <p className="gallery-close-note"><Heart size={12} /> Tap a photograph to bring it closer</p>
        </section>

        <section className="chapter mandap-chapter" id="celebration">
          <div className="mandap-skyline" aria-hidden="true">
            <div className="mandap-sun" />
            <div className="mandap-canopy"><i /><i /><i /><i /><i /></div>
            <div className="mandap-pillars"><i /><i /><i /><i /></div>
            <div className="mandap-altar"><i /></div>
            <div className="mandap-petals"><i /><i /><i /><i /><i /></div>
          </div>
          <div className="mandap-content reveal">
            <span className="eyebrow">With open hearts, we invite you</span>
            <h2>A Day <span>to Remember</span></h2>
            <div className="mandap-monogram">A <i>&amp;</i> P</div>
            <p className="mandap-couple">Ankit <i>&amp;</i> Pratiksha</p>
            <div className="mandap-details">
              <span>{WEDDING.date}</span>
              <i />
              <span>Wedding ceremony at 2:02 PM</span>
              <i />
              <strong>{WEDDING.venue}</strong>
              <span>Jintur Road, Parbhani, Maharashtra</span>
            </div>
            <p className="mandap-words">Together with our families, we invite you to witness the beginning of our forever.</p>
            <p className="mandap-blessing">Your presence and blessings will make our celebration complete.</p>
          </div>
          <span className="mandap-date-inscription">✳ &nbsp; 29 · I · MMXXVII &nbsp; ✳</span>
        </section>

        <section className="chapter location-chapter" id="location">
          <SectionTitle eyebrow="The beginning of a beautiful new chapter">Join us at our wedding</SectionTitle>
          <div className="venue-layout">
            <div className="marble-map reveal" role="img" aria-label="Stylized map of the wedding venue on Jintur Road, Parbhani">
              <svg className="map-art" viewBox="0 0 700 600" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <rect width="700" height="600" fill="#f1eee2" />
                <path className="map-park" d="M0 38C57 52 88 17 147 26c51 8 77 48 63 91-12 38-62 62-113 47C40 149 3 118 0 38Z" />
                <path className="map-park" d="M492 420c42-35 104-30 151 1 34 22 44 68 25 116-38 35-91 37-132 11-47-30-64-81-44-128Z" />
                <path className="map-water" d="M615-20c-36 83-27 144 11 199s36 101 5 154" />
                <g className="map-blocks">
                  <rect x="44" y="210" width="92" height="48" rx="8" />
                  <rect x="151" y="194" width="76" height="52" rx="8" />
                  <rect x="33" y="286" width="73" height="45" rx="8" />
                  <rect x="500" y="78" width="105" height="49" rx="8" />
                  <rect x="526" y="151" width="86" height="43" rx="8" />
                  <rect x="520" y="286" width="104" height="50" rx="8" />
                  <rect x="82" y="411" width="95" height="48" rx="8" />
                  <rect x="190" y="442" width="79" height="44" rx="8" />
                  <rect x="431" y="495" width="77" height="39" rx="8" />
                </g>
                <g className="map-streets">
                  <path className="map-road map-road-main" d="M-28 516C112 494 194 420 300 342s194-136 443-210" />
                  <path className="map-road map-road-secondary" d="M-25 165c138-21 234 3 341 65s204 105 420 104" />
                  <path className="map-road map-road-secondary" d="M-22 356c141-33 225-5 337 48s223 78 415 88" />
                  <path className="map-road map-road-secondary" d="M207-18c7 121 83 187 201 236s176 137 164 402" />
                </g>
                <path className="map-road-center" d="M-28 516C112 494 194 420 300 342s194-136 443-210" />
                <path className="map-route" d="M62 501c94-32 155-90 238-148s83-53 105-80" />
                <text className="map-region" x="38" y="185">PARBHANI</text>
                <text className="map-road-name" x="170" y="420" transform="rotate(-34 170 420)">JINTUR ROAD</text>
                <text className="map-park-name" x="517" y="531">GARDENS</text>
              </svg>
              <a
                className="map-pin"
                href={WEDDING.mapsUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Open our wedding venue in Google Maps"
              >
                <span><MapPin size={18} fill="currentColor" /></span><i />
              </a>
              <span className="map-label">Shri Hari Mangal Karyalaya</span>
              <span className="map-north">N <ArrowDown size={12} /></span>
              <span className="map-scale">✳ &nbsp; PARBHANI &nbsp; ✳</span>
            </div>
            <div className="venue-details reveal">
              <span className="venue-pin-ornament"><MapPin size={20} strokeWidth={1.3} /></span>
              <p className="eyebrow">A place to gather, a day to remember</p>
              <h3>{WEDDING.venue}</h3>
              <p>{WEDDING.address.replace(', India', '')}</p>
              <span className="venue-separator" aria-hidden="true">✳</span>
              <p className="venue-date">Friday, 29 January 2027</p>
              <p className="venue-time">Ceremony begins at 2:02 PM IST</p>
              <a className="gold-button" href={WEDDING.mapsUrl} target="_blank" rel="noreferrer">
                <MapPin size={15} /> Get directions
              </a>
              <button className="outline-button copy-address" type="button" onClick={copyAddress}>
                {notice.includes('copied') ? <Check size={15} /> : <Copy size={14} />}
                {notice.includes('copied') ? 'Address copied' : 'Copy address'}
              </button>
              <p className="venue-note">We look forward to celebrating this special day with you.</p>
            </div>
          </div>
        </section>

        <section className="closing-chapter" id="closing">
          <div className="closing-palace" aria-hidden="true">
            <span className="closing-moon" />
            <div className="closing-silhouette">
              <span /><span /><span /><span /><span />
            </div>
            <span className="closing-ground" />
          </div>
          <div className="closing-petals" aria-hidden="true">
            {['✿', '✽', '✿', '✽', '✿', '✽', '✿', '✽'].map((petal, index) => (
              <span className={`closing-petal closing-petal-${index + 1}`} key={`${petal}-${index}`}>{petal}</span>
            ))}
          </div>
          <div className="closing-content reveal">
            <div className="closing-photo-frame">
              <span className="closing-photo-glow" />
              <img src={PHOTOS[4].src} alt="Ankit and Pratiksha looking forward to their future together" loading="lazy" />
            </div>
            <span className="eyebrow">With all our love</span>
            <h2>Ankit <i>&amp;</i> Pratiksha</h2>
            <p className="closing-headline">We can&apos;t wait to celebrate with you.</p>
            <p className="closing-message">{WEDDING.closing}</p>
            <div className="closing-signature">
              <span>With love,</span>
              <p>The Borul &amp; Thakurathi families</p>
            </div>
            <div className="closing-monogram"><i />A <span>&amp;</span> P<i /></div>
            <div className="closing-actions">
              <button className="gold-button" type="button" onClick={resetInvitation}>
                <RotateCcw size={15} /> Replay invitation
              </button>
              <button className="share-button" type="button" onClick={shareInvitation}>
                <Share2 size={15} /> Share invitation
              </button>
            </div>
          </div>
          <footer className="site-footer">
            <span>Made with love, for love</span><Heart size={11} fill="currentColor" /><span>29 · 01 · 2027</span>
          </footer>
        </section>
      </main>

      {fullscreen && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Full-screen wedding photograph" onClick={() => setFullscreen(false)}>
          <button className="lightbox-close" type="button" aria-label="Close full-screen photograph" onClick={() => setFullscreen(false)}><X size={21} /></button>
          <button className="lightbox-arrow lightbox-prev" type="button" aria-label="Previous photograph" onClick={(event) => { event.stopPropagation(); nextPhoto(-1) }}><ArrowLeft size={20} /></button>
          <img
            src={PHOTOS[currentPhoto].src}
            alt={`Ankit and Pratiksha, photograph ${currentPhoto + 1} of 9`}
            onClick={(event) => event.stopPropagation()}
          />
          <button className="lightbox-arrow lightbox-next" type="button" aria-label="Next photograph" onClick={(event) => { event.stopPropagation(); nextPhoto(1) }}><ArrowRight size={20} /></button>
          <p>{PHOTOS[currentPhoto].caption} <span>{String(currentPhoto + 1).padStart(2, '0')} / 09</span></p>
        </div>
      )}

      {notice && <div className="toast-notice" role="status"><Check size={15} />{notice}</div>}

      {loading && <Loader progress={progress} />}
    </>
  )
}

export default App
