import { useState } from "react"
import { observer } from "mobx-react-lite"
import { signUp } from "../fireAuthentication.js"
import { ACCOUNTS_ENABLED } from "../demoMode.js"
import { RegisterView } from "../views/registerView.jsx"

// Presenter logic class for registration
class RegisterPresenterLogic {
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
    get signUpDisabled() {
        return !ACCOUNTS_ENABLED || !this.email || !this.password || !!this.loading
    }

    // ----- Actions -----
    // Navigate back to login page
    onGoToLogin() {
        try {
            if (typeof window !== "undefined") {
                window.location.hash = "/login"
            }
        } catch (_) {}
    }

    // Creating a new user account (Firebase email/password auth)
    // triggerUpdate ensures React re-renders when async operation completes (for error messages and loading state)
    onSignUp(triggerUpdate) {
        this.setLoading(true)
        this.clearError()

        const self = this
        signUp(this.email, this.password)
            .then(function signUpSuccessACB() {
                // Leaving guest mode when a new account is created
                self.model.guest = false
                // Navigate to login after successful registration
                // Routing handled by auth listener will redirect to wheel
            })
            .catch(function signUpErrorACB(error) {
                self.setErrorMessage(error.message)
                // Triggering re-render to display error message (presenter state is not MobX-observable)
                if (triggerUpdate) triggerUpdate()
            })
            .finally(function signUpDoneACB() {
                self.setLoading(false)
                // Triggering re-render to hide SuspenseView (presenter state is not MobX-observable)
                if (triggerUpdate) triggerUpdate()
            })
    }
}

export const RegisterPresenter = observer(
    function RegisterPresenterRender(props) {
        const model = props.model

        // Create presenter logic instance
        const [presenter] = useState(() => new RegisterPresenterLogic(model))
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

        function onGoToLoginClickedACB() {
            presenter.onGoToLogin()
        }

        function onSignUpClickedACB() {
            presenter.onSignUp(triggerUpdate)
            triggerUpdate()
        }

        return (
            <RegisterView
                email={presenter.email}
                password={presenter.password}
                errorMessage={presenter.errorMessage}
                loading={presenter.loading}
                signUpDisabled={presenter.signUpDisabled}
                onEmailChanged={onEmailChangedACB}
                onPasswordChanged={onPasswordChangedACB}
                onSignUpClicked={onSignUpClickedACB}
                onGoToLoginClicked={onGoToLoginClickedACB}
            />
        )
    }
)
