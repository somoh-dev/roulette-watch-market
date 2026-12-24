import { observer } from "mobx-react-lite";
import { useEffect } from "react";

export const AvatarView = observer(function AvatarView(props) {
    const presenter = props.presenter;

    useEffect(() => {
        presenter.handleBalanceChange(props.triggerUpdate);
    }, [presenter.balance, presenter, props.triggerUpdate]);

    const src = presenter.getAvatarImage();
    const formattedBalance = presenter.formatMoney(presenter.balance);
    const nextGoalAmount = presenter.nextGoalAmount;
    const hasOwned = presenter.ownsAny;
    const gameState = presenter.gameState;
    const label = presenter.userLabel || "guest";
    const fontSizeRem = presenter.userLabelFontSize;
    const bal = presenter.avatarBalance;

    return (
        <div className="avatarView">
            <div className="avatarImageWrapper">
                <img
                    src={src}
                    alt="User Avatar"
                    className="avatarImage"
                />
            </div>

            <div
                className="avatarUserLabel"
                aria-label="user-email"
                style={{ fontSize: `${fontSizeRem}rem`, whiteSpace: "normal", wordBreak: "break-word", textAlign: "center", lineHeight: 1.2 }}
            >
                {label}
            </div>

            <div
                className={`balanceAmount ${props.animClass}`}
                style={{ marginTop: "0.5rem", fontSize: "clamp(1.5rem, 2vw, 2.5rem)" }}
            >
                {formattedBalance} €
                <span
                    className="balanceTriangle"
                    style={{
                        fontSize: "1.1em",
                        color:
                            props.triangle === "triangle-up"
                                ? "#2ecc40"
                                : props.triangle === "triangle-down"
                                    ? "#e74c3c"
                                    : "transparent",
                        opacity: props.triangleVisible ? 1 : 0,
                        transition: props.triangleVisible
                            ? "opacity 240ms cubic-bezier(.4,1.6,.6,1) 0ms"
                            : "opacity 960ms cubic-bezier(.4,1.6,.6,1) 300ms",
                    }}
                >
                    {props.triangle === "triangle-up"
                        ? "▲"
                        : props.triangle === "triangle-down"
                            ? "▼"
                            : "▲"}
                </span>
            </div>

            {nextGoalAmount !== null && !(bal === 0 && !hasOwned) && gameState !== "won" && (
                nextGoalAmount > 0 ? (
                    <div className="avatarNextGoal">
                        Next Goal: {presenter.formatMoney(nextGoalAmount)} €
                    </div>
                ) : (
                    <div className="avatarNextGoal">
                        Next Goal: Max level
                    </div>
                )
            )}

            <button
                className="avatarSignOut"
                onClick={signOutACB}
            >
                Sign out
            </button>
            {(gameState === "lost" || gameState === "won") && (
                <div className="result-overlay">
                    <div className="result-text" role="dialog" aria-live="assertive">
                        <div style={{ marginBottom: "1rem", fontSize: "1.1rem" }}>
                            {gameState === "lost" ? "Game Over, you went broke." : "Congratulations! You have gambled your way to freedom."}
                        </div>
                        <button onClick={presenter.onPlayAgain.bind(presenter)} style={{ padding: "0.6rem 0.9rem", fontWeight: 700 }}>Play again</button>
                    </div>
                </div>
            )}
        </div>
    );

    // forwarding sign out event to presenter
    function signOutACB() {
        presenter.onSignOut();
    }
});
