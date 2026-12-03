import { content, localizedHref, ui } from '../content'
import { posts } from '../posts'

const { labels } = content.editorial

const spaces = [
  { name: 'portfolio', title: 'Portfolio', description: ui.portfolioIntro },
  { name: 'lab', title: 'Lab', description: labels.lab },
  { name: 'writing', title: 'Writing', description: labels.writing },
]

export default function HomeIndex() {
  return (
    <section
      className="home-index"
      id="spaces"
      aria-labelledby="spaces-title"
      tabIndex={-1}
    >
      <div className="home-index-layout">
        <div className="home-index-heading">
          <h2 id="spaces-title">{ui.explore}</h2>
          <p>{ui.homeHeading.replace('\n', ' ')}</p>
        </div>
        <ul className="home-space-list">
          {spaces.map((space, index) => (
            <li key={space.name}>
              <a
                className="home-space"
                data-space={index}
                href={localizedHref(`/${space.name}/`)}
              >
                <h3 lang="en">{space.title}</h3>
                <p>
                  {space.description}
                  {space.name !== 'portfolio' &&
                    !posts.some(({ section }) => section === space.name) && (
                      <small className="home-space-status">
                        {labels.empty}
                      </small>
                    )}
                </p>
                <span className="home-space-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="home-index-plate" aria-hidden="true">
          <svg
            className="home-index-still"
            viewBox="0 0 520 360"
            preserveAspectRatio="none"
            focusable="false"
          >
            <path d="M27 229 126 150Q163 118 192 133L318 205Q348 222 380 193L478 119M27 274 126 195Q163 163 192 178L318 250Q348 267 380 238L478 164M27 319 126 240Q163 208 192 223L318 295Q348 312 380 283L478 209" />
          </svg>
        </div>
      </div>
    </section>
  )
}
