import { observer } from "mobx-react-lite";
import { useMemo } from "react";
import { WatchCardView } from "../views/watchCardView";

// Wraps each card so the view only deals with callbacks and data
class WatchCardPresenterLogic {
  constructor(props) {
    this.props = props;
  }

  // ----- derived -----
  get watch() {
    // normalize undefined to empty object for the view
    return this.props.watch;
  }

  // ----- actions -----
  onSelect() {
    if (this.props.onSelectWatch) {
      this.props.onSelectWatch(this.watch);
    }
  }

  onBuy() {
    if (this.props.onBuyWatch) {
      this.props.onBuyWatch(this.watch);
    }
  }
}

export const WatchCardPresenter = observer(function WatchCardPresenter(props) {
  const presenter = useMemo(
    () => new WatchCardPresenterLogic(props),
    [props]
  );

  return (
    <WatchCardView
      watch={presenter.watch}
      balance={props.balance}
      onSelect={presenter.onSelect.bind(presenter)}
      onBuy={presenter.onBuy.bind(presenter)}
    />
  );
});