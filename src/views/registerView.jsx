import { SuspenseView } from "./suspenseView"

export function RegisterView(props) {
    return (
        // full-page container used to center the registration card
        <div className="authPage">
            {/* registration card */}
            <div className="authCard">
                {/* showing loading overlay while auth request is running */}
                {props.loading && (
                    <div className="authLoading">
                        <SuspenseView loading={true} />
                    </div>
                )}

                {/* back button to return to login */}
                <button
                    className="authBack"
                    onClick={props.onGoToLoginClicked}
                    disabled={!!props.loading}
                >
                    ← Back to Login
                </button>

                <h2 className="authTitle">Create your account</h2>

                {/* email input */}
                <div className="authField">
                    <label className="authLabel">Email</label>
                    <input
                        className="authInput"
                        type="email"
                        value={props.email}
                        onChange={emailChangedACB}
                        placeholder="name@example.com"
                        disabled={props.loading}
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
                        disabled={props.loading}
                    />
                </div>

                {/* error message from Firebase auth */}
                {!!props.errorMessage && (
                    <div className="authError">
                        {props.errorMessage}
                    </div>
                )}

                {/* registration action */}
                <div className="authButtons">
                    <button
                        className="authButton authPrimary"
                        onClick={props.onSignUpClicked}
                        disabled={props.signUpDisabled}
                    >
                        Complete registration
                    </button>
                </div>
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
