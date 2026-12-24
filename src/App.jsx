import "./App.css";
// presenters for routed main content
import { WheelPresenter } from "./presenters/wheelPresenter";
import { MarketPresenter } from "./presenters/marketPresenter";
import { WatchDetailsPresenter } from "./presenters/watchDetailsPresenter";
// auth/login + registration + shells
import { LoginPresenter } from "./presenters/loginPresenter";
import { RegisterPresenter } from "./presenters/registerPresenter";
import { SuspenseView } from "./views/suspenseView";
import { observer } from "mobx-react-lite";
import { SidebarPresenter } from "./presenters/sidebarPresenter";
import { AvatarPresenter } from "./presenters/avatarPresenter";
import { createHashRouter, RouterProvider, Navigate } from "react-router-dom";

const App = observer(function App(props) {
    const model = props.model;

    // waiting for Firebase to determine auth state on startup / refresh
    if (!model.authReady) {
        return <SuspenseView loading={true} />;
    }

    // Render auth routes when user is not logged in AND not in guest mode
    // Separate router for unauthenticated state with /login and /register routes
    if (!model.user && !model.guest) {
        const authRouter = createHashRouter([
            { path: "/", element: <Navigate to="/login" replace /> },
            { path: "/login", element: <LoginPresenter model={model} /> },
            { path: "/register", element: <RegisterPresenter model={model} /> },
            // redirect any other routes to login
            { path: "*", element: <Navigate to="/login" replace /> },
        ]);
        return <RouterProvider router={authRouter} />;
    }

    // define routes for the central panel (authenticated users)
    const router = createHashRouter([
        { path: "/", element: <WheelPresenter model={model} /> },
        { path: "/wheel", element: <WheelPresenter model={model} /> },
        { path: "/market", element: <MarketPresenter model={model} /> },
        { path: "/details", element: <WatchDetailsPresenter model={model} watch={model.market.selectedWatch} /> },
        // Redirect authenticated users away from auth routes to prevent accessing login/register when already logged in
        { path: "/login", element: <Navigate to="/wheel" replace /> },
        { path: "/register", element: <Navigate to="/wheel" replace /> },
    ]);

    return (
        <div className="app">

            <div className="sidebarPanel">
                <SidebarPresenter model={model} />
            </div>

            <div className={`app-main ${model.currentView === "market" ? "view-market" : "view-wheel"}`}>
                <RouterProvider router={router} />
            </div>

            <div className="avatarPanel">
                <AvatarPresenter model={model} />
            </div>
            
        </div>
    );
});

export default App;
