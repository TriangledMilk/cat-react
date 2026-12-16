import CoinCard from './coinCard.jsx'
import './App.css'

function CoinCollection({ coins, isLoading, onEdit, onDelete }) {
    return (
        <section className="collection" aria-labelledby="coins-heading">

          <header className="collection-header">
            <p className="eyebrow">Saved entries</p>
            <h2 id="coins-heading">Your coins</h2>
            <p>All your coins, saved for your convenience.</p>
          </header>

          <div id="coin-status" role="status" aria-live="polite">
            {/* Status message for screen readers */}
            {isLoading
              ? 'Loading coins…'
              : coins.length === 0
              ? 'No coins yet. Add the first one above.'
              : ''}
          </div>{/* end of status div */}

          <div id="coin-items">
            {coins.map((coin) => ( 
            //.map iterates over the coins array and renders a CoinCard for each coin
              <CoinCard
                key={coin.id}
                coin={coin}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div> {/* end of coin-items div */}

        </section>
    )
}

export default CoinCollection