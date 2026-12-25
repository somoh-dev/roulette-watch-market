import { WatchCardPresenter } from "../presenters/watchCardPresenter";
import { SuspenseView } from "./suspenseView";

export function WatchGridView(props) {
  // Display SuspenseView while API fetch is in progress (promise exists but no data/error yet)
  if (props.promise && !props.data && !props.error) {
    return <SuspenseView promise={props.promise} error={props.error} data={props.data} />;
  }

  // guard: nothing loaded yet
  if (!props.watches || props.watches.length === 0) {
    return (
      <div className="watchGrid empty">
        No watches loaded yet
      </div>
    );
  }

  function renderWatchCB(watch) {
    // each tile stays dumb; presenter delivers data + callbacks
    return (
      <WatchCardPresenter
        key={watch.ownedId ?? watch.id}
        watch={watch}
        balance={props.balance}
        onSelectWatch={props.onSelectWatch}
        onBuyWatch={props.onBuyWatch}
      />
    );
  }

  // CSS grid handles layout; we just map in presenters
  return (
    <div className="watchGrid">
      {props.watches.map(renderWatchCB)}
    </div>
  );
}