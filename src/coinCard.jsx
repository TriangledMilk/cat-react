import './App.css'

function CoinCard({ coin, onEdit, onDelete }) {
    return (
        <article className="coin-item">
            <div className="experience-heading">
                <h3>{coin.name}</h3>
                <span className="coin-count">
                    {coin.number} {coin.number === 1 ? 'coin' : 'coins'}
                </span>
            </div>
            <p className="coin-type">
                {coin.circulation_or_bullion} · {coin.gold_or_silver} · purity{' '}
                {coin.purity}
            </p>
            <p className="coin-run">Production run: {coin.production_run}</p>
            <p className="coin-description">{coin.description}</p>
            <p className="coin-specs">
                Weight: {coin.weight_g.toFixed(2)} g · {coin.weight_toz.toFixed(5)} troy
                oz
            </p>
            <p className="coin-specs">
                Actual metal weight: {coin.AMW_toz.toFixed(5)} troy oz
            </p>

            <div className="coin-actions">

                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => onEdit(coin)}
                >
                    Edit
                </button>

                
                <button
                    type="button"
                    className="delete-button"
                    onClick={() => onDelete(coin)}
                >
                    Delete
                </button>
                
            </div>
        </article>
    )
}

export default CoinCard