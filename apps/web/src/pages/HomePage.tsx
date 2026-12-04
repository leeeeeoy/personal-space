import { content, ui, localizedHref } from '../content'
import HomeIndex from './HomeIndex'
import OrganicStage from './organic/OrganicStage'
import './home.css'

export default function HomePage({ theme }: { theme: 'light' | 'dark' }) {
  const [first, ...last] = content.profile.name.split(' ')

  return (
    <div className="home-story">
      <section className="home-track" id="top" aria-labelledby="home-title">
        <div className="home-frame">
          <div className="home-content">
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
            <div className="home-intro">
              <p>{ui.homeIntro}</p>
              <a className="home-cta" href={localizedHref('/portfolio/')}>
                {ui.viewPortfolio} <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
          <OrganicStage theme={theme} />
          <a className="home-jump" href="#spaces">
            {ui.explore}
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      <HomeIndex />
    </div>
  )
}
