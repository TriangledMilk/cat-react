import goldCoinImage from './assets/gold_catcoin.png'
import silverCoinImage from './assets/silver_catcoin.png'
import './App.css'
import './coinCard.css'

// Added from LLM - date picker
// LLM added code - metal price
const purchaseDateFormatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeZone: 'UTC',
})
// LLM added code - metal price
// Added from LLM - date picker

const coinImages = {
    gold: goldCoinImage,
    silver: silverCoinImage,
}

// LLM added code - metal price
const cadPriceFormatter = new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'CAD',
})
// LLM added code - metal price

function CoinCard({ coin, onEdit, onDelete }) {
    // LLM added code - metal price
    const metalValueAtPurchase = coin.metal_price_at_purchase
        ? coin.AMW_toz * coin.metal_price_at_purchase.ask
        : null
    // LLM added code - metal price

    return (
        <article className="coin-item">

            <div className="coinImg">
                <img
                    className="coin-image"
                    src={coinImages[coin.gold_or_silver]}
                    alt={`${coin.gold_or_silver} coin: ${coin.name}`}
                />
            </div>{/* end of coinImg div */}

            <div className="coin-details">
                <div className="experience-heading">
                    <h3>{coin.name}</h3>
                    <span className="coin-count">
                        {coin.number} {coin.number === 1 ? 'coin' : 'coins'}
                    </span>
                </div>
                <p className="coin-type">
                    {coin.circulation_or_bullion.charAt(0).toUpperCase() + coin.circulation_or_bullion.slice(1)} · {coin.gold_or_silver.charAt(0).toUpperCase() + coin.gold_or_silver.slice(1)} · {coin.purity}
                </p>
                <p className="coin-run">Production run: {coin.production_run}</p>
                {/* Added from LLM - date picker */}
                {Number.isFinite(coin.purchase_date) && (
                    <p className="coin-specs">
                        Purchased: {purchaseDateFormatter.format(new Date(coin.purchase_date * 1000))}
                    </p>
                )}
                {/* Added from LLM - date picker */}
                {/* LLM added code - metal price */}
                {coin.metal_price_at_purchase && (
                    <>
                        {/* <p className="coin-specs">
                            Metal price at purchase (CAD / troy oz): {cadPriceFormatter.format(coin.metal_price_at_purchase.ask)}
                        </p>*/}
                        <p className="coin-specs">
                            Metal value at purchase (per coin): {cadPriceFormatter.format(metalValueAtPurchase)}
                        </p>
                    </>
                )}
                {/* LLM added code - metal price */}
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
            </div>
        </article>
    )
}

export default CoinCard