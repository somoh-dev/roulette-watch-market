import { observer } from "mobx-react-lite";
import { useMemo } from "react";
import { WatchDetailsView } from "../views/watchDetailsView";

// Centralizes derived helpers for the details drawer
class WatchDetailsPresenterLogic {
  constructor(model, watch) {
    this.model = model;
    this.watch = watch;
  }

  // ----- derived state -----

  get isOwned() {
    // guards against re-buying the same watch while browsing the market
    return this.model.market.ownedWatches.some(
      w => w.id === this.watch?.id
    );
  }

  get canBuy() {
    const price = Number(this.watch?.priceInEuro);
    return (
      !this.isOwned &&
      !Number.isNaN(price) &&
      price > 0 &&
      this.model.balance >= price
      
    );
  }

  // ----- actions -----

  onBuy() {
    this.model.buyWatch(this.watch);
  }

  onBack() {
    this.model.clearSelectedWatch();
    // navigating back to market
    try { if (typeof window !== 'undefined') window.location.hash = '/market'; } catch (_) {}
  }
}

export const WatchDetailsPresenter = observer(function WatchDetailsPresenter(props) {
  const presenter = useMemo(
    () => new WatchDetailsPresenterLogic(props.model, props.watch),
    [props.model, props.watch]
  );

  return (
    <WatchDetailsView
      watch={props.watch}
      balance={props.model.balance}
      isOwned={presenter.isOwned}
      canBuy={presenter.canBuy}
      onBuy={presenter.onBuy.bind(presenter)}
      onBack={presenter.onBack.bind(presenter)}
    />
  );
});