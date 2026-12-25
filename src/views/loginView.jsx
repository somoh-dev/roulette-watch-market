import { SuspenseView } from "./suspenseView"

export function LoginView(props) {
    return (
        // full-page container used to center the login card
        <div className="authPage">
            {/* login card */}
            <div className="authCard">
                {/* showing loading overlay while auth request is running */}
                {props.loading && (
                    <div className="authLoading">
                        <SuspenseView loading={true} />
                    </div>
                )}

                <h1 className="authTitle">Roulette <span>&amp;</span> Watch Market</h1>
                <p className="authTagline">Spin the wheel, trade watches and climb from beginner to gold.</p>

                {!props.accountsEnabled && (
                    <p className="authNotice">
                        Demo mode: no Firebase keys are configured, so accounts are turned off. You can still play as a guest.
                    </p>
                )}

                {/* email input */}
                <div className="authField">
                    <label className="authLabel">Email</label>
                    <input
                        className="authInput"
                        type="email"
                        value={props.email}
                        onChange={emailChangedACB}
                        placeholder="name@example.com"
                        disabled={props.loading || !props.accountsEnabled}
                    />
                </div>

                {/* password input */}
                <div className="authField">
                    <label className="authLabel">Password</label>
                    <input
                        className="authInput"
                        type="password"
                        value={props.password}
                        onChange={passwordChangedACB}
                        placeholder="••••••••"
                        disabled={props.loading || !props.accountsEnabled}
                    />
                </div>

                {/* error message from Firebase auth */}
                {!!props.errorMessage && (
                    <div className="authError">
                        {props.errorMessage}
                    </div>
                )}

                {/* login actions */}
                <div className="authButtons">
                    <button
                        className="authButton authPrimary"
                        onClick={props.onSignInClicked}
                        disabled={props.signInDisabled}
                    >
                        Sign in
                    </button>

                    <button
                        className="authButton"
                        onClick={props.onGoToRegisterClicked}
                        disabled={!!props.loading || !props.accountsEnabled}
                    >
                        Create account
                    </button>
                </div>

                {/* visual divider between auth and guest mode */}
                <div className="authDivider" />

                {/* guest mode (no Firebase auth / no persistence) */}
                <button
                    className="authButton authGuest"
                    onClick={props.onContinueAsGuestClicked}
                >
                    Play as guest
                    <small>Your progress will not be saved</small>
                </button>
            </div>
        </div>
    )

    // forwarding email input changes to presenter
    function emailChangedACB(event) {
        props.onEmailChanged(event.target.value)
    }

    // forwarding password input changes to presenter
    function passwordChangedACB(event) {
        props.onPasswordChanged(event.target.value)
    }
}
