import { useEffect, useState, type ReactNode } from 'react'
import {
  DeskDrawing,
  BuildingLettering,
  CutEdge,
  Scribble,
  ShelfDrawing,
  Signature,
  Strike,
  WobbleFilter,
  WorkbenchDrawing
} from './Drawings'

type BlogPost = {
  id: string
  title: string
  href: string
  image?: string
}

const SUBSTACK_BASE_URL = 'https://dariansdrafts.substack.com'
const SUBSTACK_API_URL = '/api/substack-posts'
const BLOG_CACHE_KEY = 'substack_posts_cache_v4'
const BLOG_FETCH_TIMEOUT_MS = 2500

const socials = [
  { label: 'GitHub', href: 'https://github.com/dariandottsx' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/darianpan/' },
  { label: 'X', href: 'https://x.com/darian_pan' },
  { label: 'Instagram', href: 'https://www.instagram.com/dariandidwhat/' },
  { label: 'Podcast', href: 'https://podcasts.apple.com/us/podcast/truetalks/id1489817610' }
]

const achievements: ReactNode[] = [
  <>Built my <strong>first invention</strong> at 8</>,
  <>Won <strong>3x world martial arts gold</strong> by 16</>,
  <>Scaled a dropshipping store to <strong>five figures</strong> at 14</>,
  <>Built a global nonprofit serving <strong>28 countries</strong> at 15</>,
  <>Published a <strong>book</strong> and a <strong>research paper</strong> at 16</>,
  <>Shipped 8 AI features at a Series A startup, drove <strong>38% retention lift</strong></>,
  <><strong>Tripled activation rate</strong> at an Antler-backed startup</>,
  <>Drove <strong>41% conversion lift</strong> at a VC-backed AI platform</>,
  <>Host weekly founder events, <strong>grew community to 12k+</strong></>,
  <>Co-host of a podcast with <strong>350k listens</strong></>
]

const projects = [
  {
    title: 'CURaise',
    subtitle: 'fundraising for students',
    href: 'https://www.curaise.app/',
    image: '/projects/curaise.jpg'
  },
  {
    title: 'Lunch at Cornell',
    subtitle: 'connecting students for lunch',
    href: 'https://lunchatcornell.com/',
    image: '/projects/lunch.jpg'
  },
  {
    title: 'Magnum',
    subtitle: 'budget intelligence for films',
    href: 'https://meetmagnum.com/',
    image: '/projects/magnum.jpg'
  },
  {
    title: 'Story Line',
    subtitle: 'AI storyboard editor',
    href: 'https://devpost.com/software/storyline-bkux3n',
    image: '/storyline.jpg'
  },
  {
    title: 'Stealth',
    subtitle: 'heatmap for real estate agents',
    href: 'https://cornelldatastrategy.com/projects',
    image: '/stealth.jpg'
  },
  {
    title: 'Academix',
    subtitle: 'nonprofit for education in kenya',
    href: 'https://gbc-education.org/news-events/teen-tutors-donate-to-help-educate-young-people-around-the-world/',
    image: '/academix.jpg'
  }
]

// "draft 25 - some title" -> ["25", "some title"]
const splitDraftTitle = (title: string): [string | null, string] => {
  const match = title.match(/^draft\s+(\d+)\s*[-–—:]\s*(.+)$/i)
  return match ? [match[1], match[2]] : [null, title]
}

const ChapterHeading = ({ number, children }: { number: number; children: ReactNode }) => (
  <header className="chapter-heading">
    <h2>
      <span aria-hidden="true">{number}</span>
      {children}
    </h2>
    <Scribble />
  </header>
)

const Home = () => {
  const [copied, setCopied] = useState(false)
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([])
  const [blogError, setBlogError] = useState<string | null>(null)
  const [isLoadingBlog, setIsLoadingBlog] = useState(true)

  useEffect(() => {
    type CachedBlogPayload = {
      fetchedAt: number
      posts: BlogPost[]
    }

    const fetchWithTimeout = async (url: string, timeoutMs = BLOG_FETCH_TIMEOUT_MS) => {
      const controller = new AbortController()
      const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs)

      try {
        return await fetch(url, { signal: controller.signal })
      } finally {
        window.clearTimeout(timeoutId)
      }
    }

    const readCachedPosts = () => {
      try {
        const rawValue = localStorage.getItem(BLOG_CACHE_KEY)
        if (!rawValue) return null

        const parsed = JSON.parse(rawValue) as CachedBlogPayload
        if (!Array.isArray(parsed.posts) || typeof parsed.fetchedAt !== 'number') return null

        return parsed
      } catch {
        return null
      }
    }

    const writeCachedPosts = (posts: BlogPost[]) => {
      try {
        const payload: CachedBlogPayload = { posts, fetchedAt: Date.now() }
        localStorage.setItem(BLOG_CACHE_KEY, JSON.stringify(payload))
      } catch {
        // Ignore storage write failures.
      }
    }

    const loadFromApi = async () => {
      const response = await fetchWithTimeout(SUBSTACK_API_URL)
      if (!response.ok) throw new Error('Substack API request failed.')

      const payload = (await response.json()) as {
        posts?: BlogPost[]
      }

      if (!payload.posts || !Array.isArray(payload.posts) || payload.posts.length === 0) {
        throw new Error('No posts found from Substack API.')
      }

      return payload.posts.slice(0, 6)
    }

    const loadPosts = async () => {
      const cached = readCachedPosts()
      if (cached?.posts?.length) {
        setBlogPosts(cached.posts)
        setIsLoadingBlog(false)
      } else {
        setIsLoadingBlog(true)
      }

      setBlogError(null)

      // Always revalidate in the background so live updates appear quickly.
      // Cache is still used for instant paint before the network request resolves.

      try {
        const freshPosts = await loadFromApi()
        setBlogPosts(freshPosts)
        writeCachedPosts(freshPosts)
      } catch {
        if (!cached?.posts?.length) {
          setBlogError('Could not load Substack posts right now.')
        }
      } finally {
        setIsLoadingBlog(false)
      }
    }

    loadPosts()
  }, [])

  const copyEmail = async () => {
    await navigator.clipboard.writeText('dp667@cornell.edu')
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  return (
    <main>
      <WobbleFilter />

      <div className="hero">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet="/hero-phone.webp" />
          <img
            className="hero-painting"
            src="/hero.webp"
            alt="A painted mountain lake at night under a big yellow moon"
            fetchPriority="high"
          />
        </picture>
        <nav aria-label="Social links">
          {socials.map((social) => (
            <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer">
              {social.label}
            </a>
          ))}
        </nav>
        <div className="hero-title">
          <h1 aria-label="darian pan is building">
            darian pan is{' '}
            <span className="struck">
              in class
              <Strike />
              <BuildingLettering />
            </span>
          </h1>
          <p>19 y/o developer.</p>
        </div>
      </div>

      <section className="chapter chapter-done">
        <CutEdge />
        <ShelfDrawing />
        <ChapterHeading number={1}>Things I’ve done</ChapterHeading>
        <ol className="notes">
          {achievements.map((achievement, index) => (
            <li key={index}>{achievement}</li>
          ))}
        </ol>
      </section>

      <section className="chapter chapter-built">
        <WorkbenchDrawing />
        <ChapterHeading number={2}>Things I’ve built</ChapterHeading>
        <div className="projects">
          {projects.map((project) => (
            <a key={project.title} href={project.href} target="_blank" rel="noopener noreferrer">
              <img src={project.image} alt="" loading="lazy" />
              <h3>{project.title}</h3>
              <p>{project.subtitle}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="chapter chapter-written">
        <DeskDrawing />
        <ChapterHeading number={3}>Things I’ve written</ChapterHeading>
        {isLoadingBlog && <p>Loading latest posts...</p>}
        {!isLoadingBlog && blogError && <p>{blogError}</p>}
        {!isLoadingBlog && blogPosts.length > 0 && (
          <ul className="posts">
            {blogPosts.map((post) => {
              const [draftNumber, title] = splitDraftTitle(post.title)
              return (
                <li key={post.id}>
                  <a href={post.href} target="_blank" rel="noopener noreferrer">
                    {draftNumber && <span className="draft-number">{draftNumber}.</span>}
                    <span className="post-title">{title}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        )}
        <a className="all-posts" href={SUBSTACK_BASE_URL} target="_blank" rel="noopener noreferrer">
          All drafts on Substack
        </a>
      </section>

      <footer>
        <Signature />
        <button type="button" onClick={copyEmail} aria-live="polite">
          {copied ? 'Copied email' : 'Copy email'}
        </button>
      </footer>
    </main>
  )
}

export default Home
