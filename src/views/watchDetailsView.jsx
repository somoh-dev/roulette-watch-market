import { useProxiedImage } from "../hooks/useProxiedImage";
import { formatMoney } from "../formatMoney.js";

export function WatchDetailsView(props) {
  const w = props.watch;
  const { src: imageSrc } = useProxiedImage(w && w.image);

  // ----- guard -----
  if (!w) {
    // center panel stays friendly when nothing is selected yet
    return (
      <div className="watchDetails">
        Select a watch to see details
      </div>
    );
  }

  // ----- ACBs -----
  function backACB() {
    props.onBack && props.onBack();
  }

  function buyACB() {
    props.onBuy && props.onBuy(w);
  }

  

  // ----- render -----
  // layout mirrors the card but with the extra metadata the API provides
  return (
    <div className="watchDetails">
      <button className="ghostButton" onClick={backACB}>← Back to market</button>

      <h2>
        {w.brand} {w.model}
      </h2>

      <img
        src={imageSrc || undefined}
        alt={`${w.brand} ${w.model}`}
        className="watchDetailImage"
      />

      <div className="watchDetailInfo">
        <div><strong>Reference:</strong> {w.reference || "—"}</div>
        <div><strong>Year:</strong> {w.year || "—"}</div>
        <div><strong>Movement:</strong> {w.movement || "—"}</div>
        <div>
          <strong>Price:</strong>{" "}
          {w.currentPrice != null
            ? `${formatMoney(w.currentPrice)} €`
            : "Not available"}
        </div>
      </div>

      <div className="watchDetailActions">
        <button
          className="primaryButton"
          onClick={buyACB}
          disabled={w.currentPrice == null || Number(w.currentPrice) > props.balance}
          title={Number(w.currentPrice) > props.balance ? "Your balance is too low" : undefined}
        >
          Buy
        </button>
      </div>
    </div>
  );
}

