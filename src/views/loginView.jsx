import { SuspenseView } from "./suspenseView"

export function LoginView(props) {
    return (
        // full-page container used to center the login card
        <div style={styles.page}>
            {/* login card */}
            <div style={styles.card}>
                {/* showing loading overlay while auth request is running */}
                {props.loading && (
                    <div style={styles.loadingOverlay}>
                        <SuspenseView loading={true} />
                    </div>
                )}

                <h2 style={styles.title}>Login</h2>

                {/* email input */}
                <div style={styles.field}>
                    <label style={styles.label}>Email</label>
                    <input
                        style={styles.input}
                        type="email"
                        value={props.email}
                        onChange={emailChangedACB}
                        placeholder="name@example.com"
                        disabled={props.loading}
                    />
                </div>

                {/* password input */}
                <div style={styles.field}>
                    <label style={styles.label}>Password</label>
                    <input
                        style={styles.input}
                        type="password"
                        value={props.password}
                        onChange={passwordChangedACB}
                        placeholder="••••••••"
                        disabled={props.loading}
                    />
                </div>

                {/* error message from Firebase auth */}
                {!!props.errorMessage && (
                    <div style={styles.error}>
                        {props.errorMessage}
                    </div>
                )}

                {/* login actions */}
                <div style={styles.buttonRow}>
                    <button
                        style={props.signInDisabled ? styles.disabledButton : styles.enabledButton}
                        onClick={props.onSignInClicked}
                        disabled={props.signInDisabled}
                    >
                        Sign in
                    </button>

                    <button
                        style={props.loading ? styles.disabledButton : styles.secondaryButton}
                        onClick={props.onGoToRegisterClicked}
                        disabled={!!props.loading}
                    >
                        Create account
                    </button>
                </div>

                {/* visual divider between auth and guest mode */}
                <div style={styles.divider} />

                {/* guest mode (no Firebase auth / no persistence) */}
                <button
                    style={styles.guestButton}
                    onClick={props.onContinueAsGuestClicked}
                >
                    Log in as guest (your game progress will not be saved)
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

const styles = {
    page: {
        // taking full viewport height so flex centering works vertically
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
    },
    card: {
        width: "100%",
        maxWidth: "420px",
        padding: "24px",
        borderRadius: "12px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
        background: "white",

        // shifting card slightly upwards to compensate for global layout spacing
        transform: "translateY(-150px)",
    },
    loadingOverlay: {
        position: "absolute",
        inset: 0,
        background: "rgba(255,255,255,0.8)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "12px",
        zIndex: 10,
    },
    title: {
        margin: "0 0 16px 0",
        fontSize: "22px",
    },
    field: {
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        marginBottom: "12px",
    },
    label: {
        fontSize: "14px",
        opacity: 0.8,
    },
    input: {
        padding: "10px 12px",
        borderRadius: "8px",
        border: "1px solid rgba(0,0,0,0.2)",
        fontSize: "14px",
        outline: "none",
    },
    error: {
        marginTop: "8px",
        marginBottom: "12px",
        padding: "10px 12px",
        borderRadius: "8px",
        background: "rgba(255,0,0,0.08)",
        border: "1px solid rgba(255,0,0,0.25)",
        fontSize: "14px",
    },
    buttonRow: {
        display: "flex",
        gap: "10px",
        marginTop: "8px",
    },
    enabledButton: {
        flex: 1,
        padding: "10px 12px",
        borderRadius: "10px",
        border: "1px solid rgba(0,0,0,0.2)",
        cursor: "pointer",
        fontWeight: 600,
        background: "transparent",
    },
    disabledButton: {
        flex: 1,
        padding: "10px 12px",
        borderRadius: "10px",
        border: "1px solid rgba(0,0,0,0.2)",
        cursor: "not-allowed",
        fontWeight: 600,
        background: "transparent",
        opacity: 0.45,
    },
    secondaryButton: {
        flex: 1,
        padding: "10px 12px",
        borderRadius: "10px",
        border: "1px solid rgba(0,0,0,0.2)",
        cursor: "pointer",
        fontWeight: 600,
        background: "transparent",
    },
    divider: {
        height: "1px",
        background: "rgba(0,0,0,0.12)",
        margin: "16px 0",
    },
    guestButton: {
        width: "100%",
        padding: "10px 12px",
        borderRadius: "10px",
        border: "1px solid rgba(0,0,0,0.2)",
        cursor: "pointer",
        background: "transparent",
        fontWeight: 600,
    },
}
