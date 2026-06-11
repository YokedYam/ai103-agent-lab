import { ExternalIcon } from '../icons';

// Live preview of the portfolio site, framed inside the lab. The lab is one
// of the portfolio's projects, so the two link back to each other.
const PORTFOLIO_URL = 'https://www.johnnynguyen.cloud/';

export function Portfolio() {
  return (
    <div className="portfolio">
      <div className="portfolio-bar">
        <div className="portfolio-blurb">
          <strong>johnnynguyen.cloud</strong>
          <span>
            The Azure Portal-themed portfolio this lab belongs to. Live preview below; open it full
            size for the real thing, including the Copilot chatbot and Cloud Shell.
          </span>
        </div>
        <a className="btn primary" href={PORTFOLIO_URL} target="_blank" rel="noreferrer">
          <ExternalIcon size={14} /> Open johnnynguyen.cloud
        </a>
      </div>

      <div className="portfolio-frame">
        <iframe title="johnnynguyen.cloud preview" src={PORTFOLIO_URL} loading="lazy" />
      </div>
    </div>
  );
}
