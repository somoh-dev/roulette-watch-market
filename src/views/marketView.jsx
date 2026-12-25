import { WatchGridPresenter } from "../presenters/watchGridPresenter";
import { SuspenseView } from "./suspenseView";
// search bar removed — market content centered in its place

export function MarketView(props) {
  // header houses the minimal brand selector used for fetching batches
  return (
    <div className="marketView">
      <h1 className="marketTitle">Watch Market</h1>
      <div className="marketHeader">
        <select
          aria-label="Brand"
          value={props.brandName || ""}
          onChange={(e) => props.onTypeChangeACB && props.onTypeChangeACB(e.target.value)}
        >
          <option value="">Choose brand</option>
          {(props.watchBrands || []).map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>

        <button
          className="primaryButton"
          onClick={() => props.onSearchClickACB && props.onSearchClickACB()}
          disabled={!props.brandName}
        >
          Search
        </button>
      </div>

      {props.watches && props.watches.length > 0 ? (
        <div className="marketWatchGrid">
          <WatchGridPresenter
            watches={props.watches}
            balance={props.balance}
            onSelectWatch={props.onSelectWatch}
            onBuyWatch={props.onBuyWatch}
            promise={props.promise}
            error={props.error}
            data={props.data}
          />

          {/* paging */}
          {/* buttons reuse presenter logic so cached vs remote pagination feels the same */}
          <div className="marketPaging">
            <button
              className="ghostButton"
              onClick={props.onPreviousPage}
              disabled={!props.hasPreviousPage}
            >
              Previous page
            </button>

            <button
              className="ghostButton"
              onClick={props.onNextPage}
              disabled={!props.hasNextPage}
            >
              Next page
            </button>
          </div>
        </div>
      ) : (
        <div className="marketEmpty">
          {props.promise && !props.data && !props.error ? (
            <SuspenseView loading={true} />
          ) : props.error ? (
            "The watches could not be loaded. Please try again."
          ) : (
            "Choose a brand and press Search to see watches."
          )}
        </div>
      )}
    </div>
  );
}
