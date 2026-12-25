import { observer } from "mobx-react-lite";
import { useMemo } from "react";
import { WatchGridView } from "../views/watchGridView";

// Keeps the grid unaware of MobX internals
class WatchGridPresenterLogic {
  constructor(props) {
    this.props = props;
  }

  // ----- derived -----
  get watches() {
    // default to empty list so the view renders its guard state
    return this.props.watches || [];
  }

  // ----- actions -----
  onSelectWatch(watch) {
    if (this.props.onSelectWatch) {
      this.props.onSelectWatch(watch);
    }
  }

  onBuyWatch(watch) {
    if (this.props.onBuyWatch) {
      this.props.onBuyWatch(watch);
    }
  }
}

export const WatchGridPresenter = observer(function WatchGridPresenter(props) {
  const presenter = useMemo(
    () => new WatchGridPresenterLogic(props),
    [props]
  );

  return (
    <WatchGridView
      watches={presenter.watches}
      balance={props.balance}
      onSelectWatch={presenter.onSelectWatch.bind(presenter)}
      onBuyWatch={presenter.onBuyWatch.bind(presenter)}
      promise={props.promise}
      error={props.error}
      data={props.data}
    />
  );
});