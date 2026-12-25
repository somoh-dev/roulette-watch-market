import { observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import "../wheelStyle.css";

export const WheelView = observer(({ model, presenter, resultMessage, inputAmount, triggerUpdate }) => {
  const resultTimer = useRef(null);

  // Sync input amount with model changes
  useEffect(() => {
    // Keep the input mirrored with MobX state even when other presenters change it
    presenter.syncInputWithModel();
    triggerUpdate();
  }, [model.betAmount, presenter, triggerUpdate]);

  // Cleanup timer on component unmount
  useEffect(() => {
    return () => { 
      if (resultTimer.current) clearTimeout(resultTimer.current); 
    };
  }, []);

  const showResult = () => {
    presenter.showResult();
    triggerUpdate();
    if (resultTimer.current) clearTimeout(resultTimer.current);
    resultTimer.current = setTimeout(() => {
      presenter.clearResultMessage();
      triggerUpdate();
    }, 2000); // Result message disappears after 2 seconds
  };

  const onTransitionEnd = (e) => {
    if (e.propertyName === "transform") {
      presenter.onSpinAnimationEnd();
      setTimeout(showResult, 0);
    }
  };

  const handleInput = (e) => {
    // Get value from input or clipboard
    let v = e.target.value ?? e.clipboardData?.getData("text") ?? "";
    presenter.handleInput(v);
    triggerUpdate();
    if (e.type === "paste") e.preventDefault();
  };

  return (
    <>
      {resultMessage && (
        <>
          {/* overlay sits outside wheel container so it can fade independently */}
          <div className="result-overlay">
            <div className={`result-text ${resultMessage.startsWith("WIN") ? "win" : "loss"}`}>{resultMessage}</div>
          </div>
        </>
      )}
      <div className="wheel-container">
        <div className="wheel-stage">
          <div className="pointer" />
          <div
            className={`wheel ${model.spinning ? "spinning" : ""}`}
            style={{ transform: `rotate(${model.renderAngle}deg)` }}
            onTransitionEnd={onTransitionEnd}
          />
        </div>
        <div className="controls">
          <label className="bet-field">
            <span>Bet (€)</span>
            <input
              className="bet-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={inputAmount}
              onKeyDown={e => {
                if (e.ctrlKey || e.metaKey) return;
                const allowed = ["Backspace","Delete","ArrowLeft","ArrowRight","Home","End","Tab","Enter"];
                if (allowed.includes(e.key)) return;
                if (!/^[0-9]$/.test(e.key)) e.preventDefault();
              }}
              onPaste={handleInput}
              onChange={handleInput}
              placeholder="Amount"
            />
          </label>
          <span className={`bet-wrap ${model.betType === "black" ? "bet-selected" : ""}`}>
            <button
              className="bet-button bet-black"
              disabled={model.spinning || !presenter.isBetValid}
              onClick={() => presenter.onBet("black")}
            >
              Bet Black
            </button>
          </span>
          <span className={`bet-wrap ${model.betType === "red" ? "bet-selected" : ""}`}>
            <button
              className="bet-button bet-red"
              disabled={model.spinning || !presenter.isBetValid}
              onClick={() => presenter.onBet("red")}
            >
              Bet Red
            </button>
          </span>
        </div>
      </div>
    </>
  );
});