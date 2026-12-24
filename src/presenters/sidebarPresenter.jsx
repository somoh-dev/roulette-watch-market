import { observer } from "mobx-react-lite";
import { useMemo } from "react";
import { SidebarView } from "../views/sidebarView";


// Keeps sidebar-specific data transformations and actions in one place
class SidebarPresenterLogic {
    constructor(model) {
        this.model = model;
    }

    // ----- derived state -----

    get ownedWatches() {
        // clones array so MobX changes retrigger observers without mutating props
        return this.model.market.ownedWatches.slice();
    }

    get pendingSalesMeta() {
        return this.model.market.pendingSalesMeta || {};
    }

    get pendingTicker() {
        return this.model._pendingSaleTicker || 0;
    }

    get currentView() {
        return this.model.currentView;
    }

    get spinning() {
        return !!this.model.spinning;
    }

    // ----- user actions -----

    onSelectWatch(watch) {
        // selects a watch and routes the center panel to details view
        this.model.selectWatch(watch);
        // navigating to details
        try { if (typeof window !== 'undefined') window.location.hash = '/details'; } catch (_) {}
    }

    onSellWatch(watch) {
        if (!watch || !watch.id) return;

        const riskType = watch.riskType;

        if (!riskType) {
            throw new Error("Watch has no riskType");
        }

        const id = watch.ownedId ?? watch.id;
        this.model.sellWatchDelayed(id, riskType);

    }

    onBuyMore() {
        // switches main content to the market view
        this.model.showMarket();
    }

    onBackToWheel() {
        // returns to the wheel when player is browsing the market
        this.model.showWheel();
    }
}

// ----- React wrapper -----

export const SidebarPresenter = observer(function SidebarPresenter(props) {
    const presenter = useMemo(
        function createPresenterCB() {
            return new SidebarPresenterLogic(props.model);
        },
        [props.model]
    );

    return (
        <SidebarView
            watches={presenter.ownedWatches}
            pendingSalesMeta={presenter.pendingSalesMeta}
            pendingTicker={presenter.pendingTicker}
            currentView={presenter.currentView}
            spinning={presenter.spinning}
            onBackToWheel={presenter.onBackToWheel.bind(presenter)}
            onSelectWatch={presenter.onSelectWatch.bind(presenter)}
            onSellWatch={presenter.onSellWatch.bind(presenter)}
            onBuyMore={presenter.onBuyMore.bind(presenter)}
        />
    );
});
