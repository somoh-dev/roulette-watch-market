import { WatchCardView } from "../views/watchCardView.jsx";

export function SidebarView(props) {

    function renderWatch(watch) {

        const key = watch.ownedId ?? watch.id;
        const pendingMeta = props.pendingSalesMeta && props.pendingSalesMeta[key];

        // delegate the heavy lifting to WatchCard so sidebar stays slim
        return (
            <WatchCardView
                key={key}
                watch={watch}
                pendingMeta={pendingMeta}
                pendingTicker={props.pendingTicker}
                onSelect={props.onSelectWatch}
                onSell={props.onSellWatch}
            />
        );
    }

    function backToWheelACB() {
        props.onBackToWheel && props.onBackToWheel();
    }

    function buyMoreACB() {
        props.onBuyMore &&  props.onBuyMore();
    }

    const inMarket = props.currentView === "market";

    // toggles between "buy" and "back" based on the active center panel
    return (
        <div className="sidebar">
            <h2>Your Watches</h2>

            <div className="watchList">
                {(props.watches || []).length === 0 && (
                    <p className="watchListEmpty">You do not own any watches yet. Buy one and sell it when the price is right.</p>
                )}
                {(props.watches || []).map(renderWatch)}
            </div>

            {inMarket ? (
                <button className="primaryButton" onClick={backToWheelACB}>
                    ← Back to wheel
                </button>
            ) : (
                <button
                    className={"primaryButton" + (props.spinning ? " disabled" : "")}
                    onClick={props.spinning ? undefined : buyMoreACB}
                    disabled={props.spinning}
                    title={props.spinning ? "Cannot buy while wheel is spinning" : "Buy watches"}
                >
                    Buy watches
                </button>
            )}
          </div>
  );
}

