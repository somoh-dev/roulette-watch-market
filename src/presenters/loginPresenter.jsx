import { useState } from "react"
import { observer } from "mobx-react-lite"
import { signIn } from "../fireAuthentication.js"
import { ACCOUNTS_ENABLED } from "../demoMode.js"
import { LoginView } from "../views/loginView.jsx"

// Presenter logic class - handles login functionality only
class LoginPresenterLogic {
    constructor(model) {
        this.model = model
        // Local UI state for form inputs and status messages
        this.email = ""
        this.password = ""
        this.errorMessage = ""
        this.loading = false
    }

    // ----- State setters -----
    setEmail(value) {
        this.email = value
        this.clearError()
    }

    setPassword(value) {
        this.password = value
        this.clearError()
    }

    setErrorMessage(message) {
        this.errorMessage = message
    }

    setLoading(value) {
        this.loading = value
    }

    clearError() {
        this.errorMessage = ""
    }

    // ----- Derived state -----
    get signInDisabled() {
        return !ACCOUNTS_ENABLED || !this.email || !this.password || !!this.loading
    }

    // ----- Actions -----
    // Navigate to registration page
    onGoToRegister() {
        try {
            if (typeof window !== "undefined") {
                window.location.hash = "/register"
            }
        } catch (_) {}
    }

    // Signing in an existing user (Firebase email/password auth)
    // triggerUpdate ensures React re-renders when async operation completes (for error messages and loading state)
    onSignIn(triggerUpdate) {
        this.setLoading(true)
        this.clearError()

        const self = this
        signIn(this.email, this.password)
            .then(function signInSuccessACB() {
                // Leaving guest mode when a real user signs in
                self.model.guest = false
                // Routing handled by auth listener
            })
            .catch(function signInErrorACB(error) {
                self.setErrorMessage(error.message)
                // Triggering re-render to display error message (presenter state is not MobX-observable)
                if (triggerUpdate) triggerUpdate()
            })
            .finally(function signInDoneACB() {
                self.setLoading(false)
                // Triggering re-render to hide SuspenseView (presenter state is not MobX-observable)
                if (triggerUpdate) triggerUpdate()
            })
    }

    // Continuing without authentication (guest mode)
    onContinueAsGuest() {
        this.clearError()
        this.model.guest = true
        this.model.currentView = "wheel"
        try {
            if (typeof window !== "undefined") {
                window.location.hash = "/wheel"
            }
        } catch (_) {}
    }
}

export const LoginPresenter = observer(
    function LoginPresenterRender(props) {
        const model = props.model

        // Create presenter logic instance with useState to track its reactive properties
        const [presenter] = useState(() => new LoginPresenterLogic(model))
        const [, forceUpdate] = useState({})

        // Helper to trigger re-render when presenter state changes
        function triggerUpdate() {
            forceUpdate({})
        }

        // Wrapped callbacks that trigger React re-renders after updating presenter state
        function onEmailChangedACB(value) {
            presenter.setEmail(value)
            triggerUpdate()
        }

        function onPasswordChangedACB(value) {
            presenter.setPassword(value)
            triggerUpdate()
        }

        function onGoToRegisterClickedACB() {
            presenter.onGoToRegister()
            triggerUpdate()
        }

        function onSignInClickedACB() {
            presenter.onSignIn(triggerUpdate)
            triggerUpdate()
        }

        function onContinueAsGuestClickedACB() {
            presenter.onContinueAsGuest()
            triggerUpdate()
        }

        return (
            <LoginView
                email={presenter.email}
                password={presenter.password}
                errorMessage={presenter.errorMessage}
                loading={presenter.loading}
                signInDisabled={presenter.signInDisabled}
                accountsEnabled={ACCOUNTS_ENABLED}
                onEmailChanged={onEmailChangedACB}
                onPasswordChanged={onPasswordChangedACB}
                onSignInClicked={onSignInClickedACB}
                onGoToRegisterClicked={onGoToRegisterClickedACB}
                onContinueAsGuestClicked={onContinueAsGuestClickedACB}
            />
        )
    }
)
