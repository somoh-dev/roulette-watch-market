import { observer } from "mobx-react-lite";
import { useState, useMemo, useCallback } from "react";
import { WheelView } from "../views/wheelView";

// Presenter logic class (keeps methods grouped and testable)
export class WheelPresenterLogic {
    constructor(model) {
        this.model = model;
        this.resultMessage = null;
        this.inputAmount = String(model.betAmount ?? "");
    }

    // ----- Derived state -----
    get isBetValid() {
        const a = this.model.betAmount;
        return Number.isInteger(a) && a > 0 && a <= this.model.balance;
    }

    // ----- State setters -----
    setResultMessage(message) {
        this.resultMessage = message;
    }

    setInputAmount(amount) {
        this.inputAmount = amount;
    }

    clearResultMessage() {
        this.resultMessage = null;
    }

    // ----- Actions -----
    onBet(type) {
        return this.model.placeBet(this.model.betAmount, type);
    }

    onSpinAnimationEnd() {
        this.model.finishSpin();
    }

    onBetAmountChanged(amount) {
        // Presenter accepts integer amount or null; model stores integer value
        this.model.betAmount = Number.isInteger(amount) ? amount : null;
    }

    showResult() {
        // Overlay flashes WIN/LOSS with amount while the spin settles
        if (this.model.winnings > 0) {
            this.setResultMessage(`WIN: ${this.model.winnings} €`);
        } else {
            // Show the amount lost (which is the bet amount)
            const lostAmount = this.model.betAmount || 0;
            this.setResultMessage(`LOSS: ${lostAmount} €`);
        }
    }

    handleInput(value) {
        // Sanitize user input so we only accept digits, regardless of locale
        const sanitized = value.replace(/[^0-9]/g, "");
        this.setInputAmount(sanitized);
        const parsed = sanitized.length ? parseInt(sanitized, 10) : null;
        this.onBetAmountChanged(Number.isInteger(parsed) ? parsed : null);
    }

    // Sync input with model when model changes externally
    syncInputWithModel() {
        this.setInputAmount(String(this.model.betAmount ?? ""));
    }
}

// React component wrapper used by App.jsx
export const WheelPresenter = observer(function WheelPresenterRendering(props) {
    const presenter = useMemo(() => new WheelPresenterLogic(props.model), [props.model]);
    // Force update mechanism for non-MobX presenter state changes
    const [, forceUpdate] = useState({});

    const triggerUpdate = useCallback(() => {
        forceUpdate({});
    }, []);

    return (
        <WheelView
            model={props.model}
            presenter={presenter}
            resultMessage={presenter.resultMessage}
            inputAmount={presenter.inputAmount}
            triggerUpdate={triggerUpdate}
        />
    );
});