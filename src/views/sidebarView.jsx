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
            <h3>Your Watches</h3>

            <div className="watchList">
                {(props.watches || []).map(renderWatch)}
            </div>

            {inMarket ? (
                <button className="backButton" onClick={backToWheelACB}>
                    ← BACK TO WHEEL
                </button>
            ) : (
                <button
                    className={"buyMoreButton" + (props.spinning ? " disabled" : "")}
                    onClick={props.spinning ? undefined : buyMoreACB}
                    disabled={props.spinning}
                    title={props.spinning ? "Cannot buy while wheel is spinning" : "Buy watches"}
                >
                    BUY WATCHES
                </button>
            )}
          </div>
  );
}

