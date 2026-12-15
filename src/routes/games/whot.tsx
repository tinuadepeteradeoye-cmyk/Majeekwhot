import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/games/whot')({
  component: WhotPage,
})

function WhotPage() {
  return (
    <section className="content-page">
      <span className="page-kicker">2D card game · phase 3</span>
      <h1>WHOT</h1>
      <p>
        A familiar Nigerian card-game favorite, designed for thoughtful turns,
        lively tables, and fair matches.
      </p>
      <div className="service-panel">
        <span aria-hidden="true" className="service-icon">
          ◈
        </span>
        <div>
          <strong>Local practice is ready</strong>
          This is an unranked, local match. Multiplayer, recorded results, and
          rewards are not available.
        </div>
      </div>
      <p>
        <Link className="button button-primary" to="/play/whot">
          Play WHOT vs AI <span aria-hidden="true">→</span>
        </Link>
      </p>
      <h2>House rules · version 1</h2>
      <ul className="whot-rules-list">
        <li>
          The local deck has five shapes. Each shape has ranks 1–14 except 6 and
          9; five WHOT 20 wild cards bring the total to 65 cards.
        </li>
        <li>
          Each player is dealt six cards. Match the top card by shape or rank.
        </li>
        <li>
          WHOT 20 is wild; the player chooses which shape the next player must
          match.
        </li>
        <li>
          1 and 8 suspend the next player. In this two-player game, the player
          who played them takes another turn.
        </li>
        <li>
          2 makes the next player draw two; 5 makes them draw three. The same
          rank can stack the penalty. Otherwise the player draws the total and
          loses their turn.
        </li>
        <li>
          14 makes the next player draw one and lose their turn. If you cannot
          play, draw one card; play it immediately if legal or pass.
        </li>
        <li>
          First player to empty their hand wins. No points or rewards are
          issued.
        </li>
      </ul>
      <p>
        <Link className="text-link" to="/games">
          ← Explore all games
        </Link>
      </p>
    </section>
  )
}
