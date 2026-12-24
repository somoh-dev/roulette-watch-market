import loadingImage from "../assets/loading.svg";

export function SuspenseView(props) {
    const { promise, error, loading } = props;

    // Explicit loading flag (used for cases without a promise, e.g. Firebase auth on startup)
    if (loading) {
        return <img src={loadingImage} alt="loading..." />;
    }

    // Case 1: no promise
    if (!promise) {
        return <span>no data</span>;
    }

    // Case 2: promise exists AND error exists
    if (promise && error) {
        return <span>{error.toString()}</span>;
    }

    // Case 3: promise exists, no data or error
    return <img src={loadingImage} alt="loading..." />;
}
