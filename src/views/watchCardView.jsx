import { observer } from "mobx-react-lite";
import { useProxiedImage } from "../hooks/useProxiedImage";
import { SuspenseView } from "./suspenseView";
import { formatMoney } from "../formatMoney.js";

export const WatchCardView = observer(function WatchCardView(props) {
  const w = props.watch;
  // the model refuses the purchase anyway, this only shows it on the button
  const tooExpensive = props.balance != null && Number(w.currentPrice) > props.balance;

  // useProxiedImage hook provides loading state for individual watch images
  const { src: imageSrc, loading, error } = useProxiedImage(w && w.image);

  // ----- ACBs -----
  function selectACB() {
    props.onSelect && props.onSelect(w);
  }

  function buyACB() {
    props.onBuy && props.onBuy(w);
  }

  function sellACB() {
    props.onSell && props.onSell(w);
  }



  // ----- render -----
  return (
    <div className="watchCard">
      <div className="watchImageContainer">
        {/* Show SuspenseView while image is loading, then display image once loaded */}
        {loading && !imageSrc ? (
          <SuspenseView loading={loading} />
        ) : (
          <img
            src={imageSrc || undefined}
            alt={`${w.brand} ${w.model}`}
            className="watchImage"
          />
        )}
      </div>

      <div className="watchInfo">
        <div className="watchName">
          <span className="watchBrand">{w.brand}</span> {w.model}
        </div>

        <div className="watchPriceRow">
          <div className="watchPrice">
            {w.currentPrice != null
              ? `${formatMoney(w.currentPrice)} €`
              : "Price not available"}
          </div>

          {typeof w.purchasePrice !== "undefined" && w.purchasePrice !== null && w.currentPrice != null && (
            // highlight current gain/loss relative to the purchase price
            (() => {
              const diff = Number(w.currentPrice) - Number(w.purchasePrice);
              const isPositive = diff > 0;
              const cls = isPositive ? "watchDiff positive" : "watchDiff negative";
              const sign = isPositive ? "+" : ""; // zero or negative show without +
              return (
                <div className={cls}>
                  {`${sign}${formatMoney(diff)} €`}
                </div>
              );
            })()
          )}
        </div>

        {w.riskType && (
          <div className={`watchRisk ${w.riskType}`}>
            {w.riskType} risk
          </div>
        )}

        {(() => {
          // pending bar shows the async sell timer inching forward so the player knows when funds arrive
          const hasPending = props.pendingMeta && props.pendingMeta.start && typeof props.pendingMeta.delay === 'number';
          const now = props.pendingTicker || Date.now();
          const start = hasPending ? props.pendingMeta.start : 0;
          const delay = hasPending ? props.pendingMeta.delay : 1;
          const elapsed = hasPending ? Math.max(0, now - start) : 0;
          const pct = hasPending ? Math.min(100, Math.round((elapsed / delay) * 100)) : 0;
          const cls = hasPending ? "pendingProgress active" : "pendingProgress";
          return (
            <div className={cls}>
              <div className="pendingProgressBar" style={{ width: `${pct}%` }} />
            </div>
          );
        })()}
      </div>

      <div className="watchActions">
        <button onClick={selectACB}>
          Details
        </button>

        {props.onSell && (
          <button className="cardPrimary" onClick={sellACB} disabled={!!props.pendingMeta}>
            {props.pendingMeta ? "Selling…" : "Sell"}
          </button>
        )}
          
    

        {props.onBuy && (
          <button
            className="cardPrimary"
            onClick={buyACB}
            disabled={w.currentPrice == null || tooExpensive}
            title={tooExpensive ? "Your balance is too low" : undefined}
          >
            Buy
          </button>
        )}
      </div>
      
    </div>
  );
});
