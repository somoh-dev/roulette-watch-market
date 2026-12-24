import { WatchGridPresenter } from "../presenters/watchGridPresenter";
import { SuspenseView } from "./suspenseView";
// search bar removed — market content centered in its place

export function MarketView(props) {
  // header houses the minimal brand selector used for fetching batches
  return (
    <div className="marketView">
      <div className="marketHeader" style={{ display: "flex", justifyContent: "center", gap: "0.75rem", alignItems: "center", marginBottom: "0.5rem" }}>
        <select
          value={props.brandName || ""}
          onChange={(e) => props.onTypeChangeACB && props.onTypeChangeACB(e.target.value)}
          style={{ padding: "0.4rem 0.6rem", fontSize: "1rem", borderRadius: "6px" }}
        >
          <option value="">Choose brand</option>
          {(props.watchBrands || []).map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>

        <button
          onClick={() => props.onSearchClickACB && props.onSearchClickACB()}
          style={{ padding: "0.45rem 0.8rem", fontSize: "1rem", borderRadius: "6px", background: "#1e6a87", color: "white", border: "none", cursor: "pointer" }}
        >
          Search
        </button>
      </div>

      {props.watches && props.watches.length > 0 ? (
        <div className="marketWatchGrid">
          <WatchGridPresenter
            watches={props.watches}
            onSelectWatch={props.onSelectWatch}
            onBuyWatch={props.onBuyWatch}
            promise={props.promise}
            error={props.error}
            data={props.data}
          />

          {/* paging */}
          {/* buttons reuse presenter logic so cached vs remote pagination feels the same */}
          <div style={{ marginTop: "20px", textAlign: "center" }}>
            <button
              onClick={props.onPreviousPage}
              disabled={!props.hasPreviousPage}
              style={{
                padding: "10px 20px",
                fontSize: "16px",
                backgroundColor: props.hasPreviousPage ? "#006699" : "#777777",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: props.hasPreviousPage ? "pointer" : "default",
                marginRight: "0.75rem",
              }}
            >
              Previous page
            </button>

            <button
              onClick={props.onNextPage}
              disabled={!props.hasNextPage}
              style={{
                padding: "10px 20px",
                fontSize: "16px",
                backgroundColor: props.hasNextPage ? "#006699" : "#777777",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: props.hasNextPage ? "pointer" : "default",
              }}
            >
              Next page
            </button>
          </div>
        </div>
      ) : (
        <div className="marketEmpty" style={{ color: "white" }}>No watches loaded yet</div>
      )}
    </div>
  );
}
