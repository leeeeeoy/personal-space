import { useRef } from 'react'
import { content, ui, localizedHref } from '../content'
import HomeIndex from './HomeIndex'
import OpticalStage from './optical/OpticalStage'
import './home.css'

export default function HomePage({ theme }: { theme: 'light' | 'dark' }) {
  const story = useRef<HTMLDivElement>(null)
  const [first, ...last] = content.profile.name.split(' ')

  return (
    <div className="home-story" ref={story}>
      <section className="home-track" id="top" aria-labelledby="home-title">
        <div className="home-pin">
          <div className="home-light" aria-hidden="true" />
          <OpticalStage story={story} theme={theme} />
          <div className="home-title">
            <h1 id="home-title" lang="en">
              <span>{first}</span>{' '}
              <span>
                {last.join(' ')}
                <i aria-hidden="true">.</i>
              </span>
            </h1>
            <p className="home-role" lang="en">
              {content.profile.role}
            </p>
          </div>
          <div className="home-intro">
            <p>{ui.homeIntro}</p>
            <a className="home-cta" href={localizedHref('/portfolio/')}>
              {ui.viewPortfolio} <span aria-hidden="true">→</span>
            </a>
          </div>
          <a className="optical-jump" href="#spaces">
            {ui.explore}
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      <HomeIndex />
      <svg className="home-rails" aria-hidden="true" focusable="false">
        {[0, 1, 2, 3, 4, 5].map((line) => (
          <path key={line} />
        ))}
      </svg>
    </div>
  )
}
