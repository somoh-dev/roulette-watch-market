import { resolvePromise } from "../resolvePromise";
import { BrandToFetch } from "../gameSource";
import { BRAND_TO_ID } from "../brandID.js";

function normalizeWatch(apiWatch) {
  // PRICE NORMALIZATION 
  let price = Number(apiWatch.priceInEuro);
  if (!Number.isFinite(price) || price <= 0) {
    const basePrice = 1000;
    const variance = (apiWatch.watchId % 20) * 500;
    price = basePrice + variance;
  }
  // ensure integer price
  price = Math.round(price);

  return {
    // identity
    id: apiWatch.watchId,

    // display info (
    brand: apiWatch.makeName || "Unknown Brand",
    model: apiWatch.modelName || "Unknown Model",
    // keep the original remote URL; the client will fetch via the image proxy
    image: apiWatch.url || null,

    // pricing 
    currentPrice: price,
    // preserve the initial normalized price so fluctuations can be scaled
    initialPrice: price,

    // details
    reference: apiWatch.reference || "—",
    year: apiWatch.yearProducedName || "—",
    movement: apiWatch.movementName || "—",

    // debugging
    _raw: apiWatch,
  };
}

        

export const model = {

  currentView: "wheel", // "wheel" | "market"

  showMarket() {
    this.currentView = "market";
    try { if (typeof window !== "undefined") window.location.hash = "/market"; } catch (_) {}
  },

    // start continuous fluctuation for all owned watches
    _startOwnedFluctuation: function () {
      const model = this;
      if (model._ownedFluctuationIntervalId) return; // already running

      function tick() {
        const list = model.market && Array.isArray(model.market.ownedWatches)
          ? model.market.ownedWatches
          : [];

        for (let i = 0; i < list.length; i++) {
          const watch = list[i];
          if (!watch) continue;

          // Determine a base for volatility: prefer the original normalized price
          // fall back to purchasePrice (for bought items) or currentPrice.
          const base = Number(watch.initialPrice ?? watch.purchasePrice ?? watch.currentPrice ?? 100);

          // Dramatic volatility as a fraction of the base price per tick
          // and a small upward bias so increases are slightly more likely.
          // e.g. volatility = 0.60 => up to ±60% per tick, bias = 0.15 => +15% tilt
          const volatility = 0.60;
          const bias = 0.02;

          // changePercent roughly uniform in [-volatility, +volatility], then biased
          let changePercent = (Math.random() - 0.5) * 2 * volatility + bias;
          // clamp to sensible bounds to avoid extreme catastrophic swings
          changePercent = Math.max(-0.95, Math.min(0.95, changePercent));

          const change = Math.round(base * changePercent);

          watch.currentPrice = Math.round(Math.max(100, Number(watch.currentPrice || 0) + change));
        }
      }

      // tick immediately then every second
      tick();
      model._ownedFluctuationIntervalId = setInterval(tick, 1000);
    },

    _stopOwnedFluctuation: function () {
      if (this._ownedFluctuationIntervalId) {
        clearInterval(this._ownedFluctuationIntervalId);
        this._ownedFluctuationIntervalId = null;
      }
    },

    _startPendingSalesTicker: function () {
      const model = this;
      if (model._pendingSalesIntervalId) return;
      model._pendingSaleTicker = Date.now();
      model._pendingSalesIntervalId = setInterval(function () {
        model._pendingSaleTicker = Date.now();
      }, 250);
    },

    _stopPendingSalesTicker: function () {
      if (this._pendingSalesIntervalId) {
        clearInterval(this._pendingSalesIntervalId);
        this._pendingSalesIntervalId = null;
        this._pendingSaleTicker = 0;
      }
    },

    showWheel() {
      this.currentView = "wheel";
      try { if (typeof window !== "undefined") window.location.hash = "/wheel"; } catch (_) {}
    },

    balance: 1000,
    betAmount: 200,
    betType: null, // "black" or "red"
    result: null, // "black" or "red"
    winnings: 0,

    // Wheel state for view/presenter
    spinning: false,
    targetAngle: 0, // 0-360 (where view should land)
    renderAngle: 0, // absolute angle used for CSS rotation
    // when a spin is in progress, keep a frozen balance snapshot to
    // avoid UI changes (avatar, etc.) while the wheel is spinning
    avatarFrozenBalance: null,

    // game state: null | 'won' | 'lost'
    gameState: null,

    searchResultsPromiseState: {},
    searchParams: {},
    currentWatchPromiseState: {},
    brandId: null,
    brandName: null,
    currentApiPage: 1,
    _ownedFluctuationIntervalId: null,


    // market data

    market: {
        selectedWatch: null,
        ownedWatches: [],

        pages: [], // array of pages, each page = array of 9 watches
        currentPageIndex: -1,
      hasMorePages: true,

        pendingSales: [],
        pendingSalesMeta: {},
    },
    _pendingSalesIntervalId: null,
    _pendingSaleTicker: 0,



    placeBet(amount, type) {
        if (this.spinning) throw new Error("Already spinning");
        // require integer bet amount
        if (!Number.isInteger(amount)) throw new Error("Invalid bet amount");
        if (amount > this.balance) throw new Error("Insufficient balance");
        if (amount <= 0) throw new Error("Bet must be positive");
        if (type !== "black" && type !== "red") throw new Error("Invalid bet type");

        this.betAmount = amount;
        this.betType = type;

        // draw the stake immediately; but keep a snapshot so UI can show
        // the previous balance while the spin is active
        this.avatarFrozenBalance = this.balance;
        this.balance -= amount;
        this._checkGameState();

        return this._spinWheel();
    },

    _spinWheel() {
        this.spinning = true;

        // Determine random offset (0-360)
        const angle = Math.random() * 360;

        // Trigger a visual spin by increasing the renderAngle by a few full turns
        const spins = 4 + Math.floor(Math.random() * 4); // 4-7 full rotations
        const finalAngle = this.renderAngle + spins * 360 + angle;
        this.renderAngle = finalAngle;

        // Compute actual landing position (0-360) from the absolute finalAngle
        const landing = ((finalAngle % 360) + 360) % 360;
        this.targetAngle = landing;

        // Map landing sectors to red/black (6 equal sectors alternating)
        // Use correctedLanding to invert direction if the image spins opposite
        const colors = ["red", "black", "red", "black", "red", "black"];
        const correctedLanding = (360 - landing) % 360;
        const sector = Math.floor(correctedLanding / 60) % 6;
        this.result = colors[sector];

        // don't apply winnings yet — wait until the spin finishes
        this.winnings = 0;

        return {
            result: this.result,
            targetAngle: landing,
            winnings: this.winnings,
        };
    },

    finishSpin() {
        // apply winnings only when the wheel has stopped
        const won = this.betType === this.result;

        // payout: stake + profit on win (stake was already deducted), nothing on loss
        const payout = won ? this.betAmount * 2 : 0;

        this.winnings = won ? payout : 0; // show net profit
        this.balance += payout;
        this.spinning = false;
        // clear the frozen snapshot when spin finishes
        this.avatarFrozenBalance = null;
        // clear the bet selection when the spin completes
        this.betType = null;
        this._checkGameState();
    },

    resetBet() {
        this.betType = null;
        this.winnings = 0;
    },

    // market logic

    selectWatch: function (watch) {
        this.market.selectedWatch = watch;
    },

    clearSelectedWatch: function () {
        this.market.selectedWatch = null;
    },

    buyWatch: function (watch) {
        if (!watch || watch.currentPrice == null) {
        throw new Error("Invalid watch");
        }

        const price = Number(watch.currentPrice);

        if (!Number.isFinite(price) || price <= 0) {
        throw new Error("Invalid watch price");
        }

        if (this.balance < price) {
        throw new Error("Insufficient balance");
        }

        this.balance -= price;

        // ---- ADD THIS BLOCK ----
        const risks = ["low", "medium", "high"];
        const riskType = risks[Math.floor(Math.random() * risks.length)];

        const ownedWatch = {
        ...watch,
        ownedId: `${watch.id}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
        riskType: riskType,
        purchasePrice: Number(watch.currentPrice),
        };
        

        this.market.ownedWatches.push(ownedWatch);
        // ensure owned watches fluctuate continuously
        this._startOwnedFluctuation();
        this._checkGameState();
},




    sellWatch(watchId) {
    const index = this.market.ownedWatches.findIndex(function CB(w) {
      return (w.ownedId && w.ownedId === watchId) || w.id === watchId;
    });

    if (index === -1) return;

    const watch = this.market.ownedWatches[index];
    const price = Number(watch.currentPrice);

    if (!Number.isFinite(price))
      throw new Error("Invalid sell price");

    this.balance += price;
    this.market.ownedWatches.splice(index, 1);
    // stop global fluctuation if no more owned watches
    if (!this.market.ownedWatches || this.market.ownedWatches.length === 0) {
      this._stopOwnedFluctuation();
    }
    this._checkGameState();
  },

    sellWatchDelayed(watchId, riskType) {
        const model = this;
        if (model.market.pendingSales.includes(watchId)) {
            return; // sale already is pending
        }

        // ensure watchId is truly a unique ownedId (should contain - as separator)
        // this prevents accidentally using raw watch.id when multiple watches share the same id
        const index = model.market.ownedWatches.findIndex(function CB(w) {
          return (w.ownedId && w.ownedId === watchId);
        });

        if (index === -1) return;

        const watch = model.market.ownedWatches[index];
        
        let delayMs = 0;
        if (riskType === "low") delayMs = 5000;
        else if (riskType === "medium") delayMs = 10000;
        else if (riskType === "high") delayMs = 15000;
        else throw new Error("Invalid risk type");

        model.market.pendingSales.push(watchId);
        model.market.pendingSalesMeta[watchId] = { start: Date.now(), delay: delayMs };
        model._startPendingSalesTicker();

        function finalizeSaleCB() {
            const finalPrice = Number(watch.currentPrice);
            if (!Number.isFinite(finalPrice)) return;

            // lookup using ownedId exclusively to ensure we remove the exact right watch
            const idx = model.market.ownedWatches.findIndex(function CB(w) {
              return w.ownedId && w.ownedId === watchId;
            });

            if (idx === -1) return;

            model.balance += finalPrice;
            model.market.ownedWatches.splice(idx, 1);

            model.market.pendingSales = model.market.pendingSales.filter(function CB(id) {
                return id !== watchId;
            });
            delete model.market.pendingSalesMeta[watchId];

            // if no more pending sales, stop the pending-sales ticker
            if (!model.market.pendingSales || model.market.pendingSales.length === 0) {
              model._stopPendingSalesTicker();
            }

            // if no owned watches left, stop global fluctuation
            if (!model.market.ownedWatches || model.market.ownedWatches.length === 0) {
              model._stopOwnedFluctuation();
            }

            model._checkGameState();
        }

        setTimeout(finalizeSaleCB, delayMs);
    },
    
    // market paging

    setMarketPage: function (watches) {
        this.market.pages.push(watches);
        this.market.currentPageIndex = this.market.pages.length - 1;
        this.market.selectedWatch = null;
},

    goToPreviousMarketPage: function () {
        if (this.market.currentPageIndex > 0) {
        this.market.currentPageIndex -= 1;
        this.market.selectedWatch = null;
        // re-enable Next page button if there are pages after the current index
        if (Array.isArray(this.market.pages) && this.market.currentPageIndex < this.market.pages.length - 1) {
          this.market.hasMorePages = true;
        }
     }
    },

    goToNextMarketPage: function () {
        if (this.market.currentPageIndex < this.market.pages.length - 1) {
            this.market.currentPageIndex += 1;
            this.market.selectedWatch = null;
        }
    },

    getCurrentMarketPage: function () {
        if (this.market.currentPageIndex === -1) return [];
        return this.market.pages[this.market.currentPageIndex];
    },

setBrandId(brandName) {
    this.brandName = brandName;
    this.brandId = BRAND_TO_ID[brandName] ?? null;
  // Reset paging state when brand changes so Next/Previous reflect new brand
  this.currentApiPage = 1;  // Reset to page 1 when brand changes
  this.market.pages = [];
  this.market.currentPageIndex = -1;
  this.market.selectedWatch = null;
  this.market.hasMorePages = true; // allow fetching for new brand
},

fetchNextPage() {
    if (!this.brandId) {
      return;
    }
    
    // Calculate next page
    const nextPage = this.currentApiPage;  // Current page to fetch
    
    const promise = BrandToFetch(this.brandId, nextPage);
    resolvePromise(promise, this.searchResultsPromiseState);
    
    const model = this;
    
    promise
      .then(function (data) {
        if (!data) return;
  
        let watches = null;
  
        if (Array.isArray(data)) {
          watches = data;
        } else if (Array.isArray(data.watches)) {
          watches = data.watches;
        } else if (Array.isArray(data.data)) {
          watches = data.data;
        }
  
        if (!Array.isArray(watches) || watches.length === 0) {
          // mark that there are no more pages for this brand
          model.market.hasMorePages = false;
          return;
        }

        const normalized = watches
          .slice(0, 9)
          .map(normalizeWatch);

        // Store the data and mark there may still be more pages
        model.setMarketPage(normalized);
        model.market.hasMorePages = true;
        
        // Increment for next fetch
        model.currentApiPage += 1;
      })
      .catch(function (error) {
        console.error("fetchNextPage error:", error); 
      }); 
},
    // Avatar
    // derive a simple avatar key from the current/avatar-frozen balance and ownership
    _getAvatarKey: function () {
      const bal = typeof this.avatarFrozenBalance !== "undefined" && this.avatarFrozenBalance != null
        ? this.avatarFrozenBalance
        : this.balance;

      const ownsAny = this.market && Array.isArray(this.market.ownedWatches) && this.market.ownedWatches.length > 0;

      if (bal >= 25000) return "gold";
      if (bal >= 10000) return "silver";
      if (bal >= 1000) return "bronze";
      if (bal > 0) return "placeholder";

      // bal is 0 or not positive — only show broke when exactly 0 and no owned watches
      if (bal === 0 && !ownsAny) return "broke";

      return "placeholder";
    },

    // check if the player has won or lost and set `gameState` accordingly
    _checkGameState: function () {
      // do not change game state while a spin is in progress; wait until
      // the wheel stops (finishSpin will call this again)
      if (this.spinning) return;

      const avatar = this._getAvatarKey();

      if (avatar === "gold") {
        this.gameState = "won";
        return;
      }

      if (avatar === "broke") {
        this.gameState = "lost";
        return;
      }

      this.gameState = null;
    },

    // reset the game to initial state for "Play again"
    resetGame: function () {
      this.balance = 1000;
      this.betAmount = 200;
      this.betType = null;
      this.result = null;
      this.winnings = 0;
      this.spinning = false;
      this.avatarFrozenBalance = null;
      this.market.ownedWatches = [];
      this.market.pendingSales = [];
      this.gameState = null;
      this.currentView = "wheel";
      // ensure fluctuations stop when resetting
      this._stopOwnedFluctuation();
      // navigating to wheel after reset
      try { if (typeof window !== "undefined") window.location.hash = "/wheel"; } catch (_) {}
    },

    // search logic

    setSearchQuery(query) {
        this.searchParams.text = query;
    },

    doBrandFetch(brandName) {
        const brandId = BRAND_TO_ID[brandName] ?? null;
        // Set brand and reset to page 1
        this.brandName = brandName;
        this.brandId = brandId;
        this.currentApiPage = 1;  // Reset to page 1 for new brand
        
        const promise = BrandToFetch(brandId, this.currentApiPage);
        resolvePromise(promise, this.searchResultsPromiseState);
    
        const model = this;
        promise
        .then(function (data) {
            if (!data) return;
      
            let watches = null;
      
            if (Array.isArray(data)) {
              watches = data;
            } else if (Array.isArray(data.watches)) {
              watches = data.watches;
            } else if (Array.isArray(data.data)) {
              watches = data.data;
            }
      
            if (!Array.isArray(watches) || watches.length === 0) {
              return;
            }
      
            const normalized = watches
              .slice(0, 9)
              .map(normalizeWatch);
            
            // Clear existing pages for new brand search
            model.market.pages = [];
            model.setMarketPage(normalized);
            
            // Increment for next fetch
            model.currentApiPage = 2;
          })
          .catch(function (error) {
            console.error("doBrandFetch error:", error); 
          }); 
    },


    setBrandName(brandName) {
        this.brandName = brandName;
    },

};

