import { observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useEffect } from "react";
import { MarketView } from "../views/marketView";
import { brands } from "../brandID.js"; // Add this import

// Coordinates market pagination, selection, and brand fetches for the view
class MarketPresenterLogic {
  constructor(model) {
    this.model = model;
  }

  // derived state
  get currentPage() {
    // ensures the view always receives an array
    return this.model.getCurrentMarketPage();
  }

  get selectedWatch() {
    return this.model.market.selectedWatch;
  }

  get isBuying() {
    return false;
  }

  // Add these three getters for search functionality
  get watchBrands() {
    return brands;
  }

  get searchText() {
    return this.model.searchParams.text || "";
  }

  get brandName() {
    return this.model.brandName || "";
  }

  // Exposes promise state for SuspenseView loading indicators in the view
  get searchResultsPromiseState() {
    return this.model.searchResultsPromiseState || {};
  }

  get hasNextPage() {
    // prefer cached pages before triggering another API request
    const pages = this.model.market && Array.isArray(this.model.market.pages) ? this.model.market.pages : [];
    const currentIndex = Number.isInteger(this.model.market.currentPageIndex) ? this.model.market.currentPageIndex : -1;
    const hasCachedNext = currentIndex >= 0 && currentIndex < pages.length - 1;
    return hasCachedNext || !!(this.model.market && this.model.market.hasMorePages);
  }

  get hasPreviousPage() {
    return this.model.market && Number.isInteger(this.model.market.currentPageIndex) && this.model.market.currentPageIndex > 0;
  }

  //user actions
  onSelectWatch(watch) {
    // drives the shared details route so wheel/market stay in sync
    this.model.selectWatch(watch);
    // navigating to details
    try { if (typeof window !== 'undefined') window.location.hash = '/details'; } catch (_) {}
  }

  onBack() {
    this.model.showWheel();
  }

  onBuyWatch(watch) {
    this.model.buyWatch(watch);
  }

  onNewPage() {
    this.model.fetchNewMarketPage();
  }

  onPreviousPage() {
    this.model.goToPreviousMarketPage();
  }

  // Preserve "load more watches" behavior from attached version
  onNextPage() {
    // If we already have a cached next page, just advance to it locally.
    const pages = this.model.market && Array.isArray(this.model.market.pages) ? this.model.market.pages : [];
    const currentIndex = Number.isInteger(this.model.market.currentPageIndex) ? this.model.market.currentPageIndex : -1;
    if (currentIndex >= 0 && currentIndex < pages.length - 1) {
      this.model.goToNextMarketPage();
      return;
    }

    // otherwise trigger a network fetch for the next page
    this.model.fetchNextPage();
  }

  // Add these three methods for search functionality
  onTextChange(newText) {
    this.model.setSearchQuery(newText);
  }

  onTypeChange(newType) {
    // model's API exposes `setBrandId(brandName)` - call it to set brandId used by fetchNextPage
    if (typeof this.model.setBrandId === "function") {
      this.model.setBrandId(newType);
    } else {
      // fallback if model provides a different setter
      this.model.setBrandName && this.model.setBrandName(newType);
    }
  }

  onSearchClick() {
    const brand = this.model.brandName;
    this.model.doBrandFetch(brand);
  }
}

export const MarketPresenter = observer(function MarketPresenter(props) {
  const presenter = useMemo(function createPresenter() {
    return new MarketPresenterLogic(props.model);
  }, [props.model]);

  useEffect(
    function () {
      if (props.model.market.currentPageIndex === -1) {
        // initial mount behaves like a button click so paging logic stays identical
        presenter.onNextPage();
      }
    },
    [presenter, props.model]
  );

  return (
    <MarketView
      model={props.model}
      balance={props.model.balance}
      watches={presenter.currentPage}
      selectedWatch={presenter.selectedWatch}
      isBuying={presenter.isBuying}
      onSelectWatch={presenter.onSelectWatch.bind(presenter)}
      onBuyWatch={presenter.onBuyWatch.bind(presenter)}
      onBack={presenter.onBack.bind(presenter)}
      onNextPage={presenter.onNextPage.bind(presenter)}
      onPreviousPage={presenter.onPreviousPage.bind(presenter)}
      hasPreviousPage={presenter.hasPreviousPage}
      hasNextPage={presenter.hasNextPage}
      // Reintroduce brand selector props (no free-text search)
      watchBrands={presenter.watchBrands}
      brandName={presenter.brandName}
      onTypeChangeACB={presenter.onTypeChange.bind(presenter)}
      onSearchClickACB={presenter.onSearchClick.bind(presenter)}
      // Add promise state for loading indicator
      promise={presenter.searchResultsPromiseState.promise}
      error={presenter.searchResultsPromiseState.error}
      data={presenter.searchResultsPromiseState.data}
    />
  );
});
