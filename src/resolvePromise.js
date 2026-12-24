export function resolvePromise(prms, promiseState) {
    // handle null/undefined promise

    if (!prms) {
        promiseState.data = null;
        promiseState.error = null;
        promiseState.loading = false;
        promiseState.lastPromise = null;
        promiseState.promise = null;
        return;
    }

    // reset state and track loading
    promiseState.data = null;
    promiseState.error = null;
    promiseState.loading = true;
    promiseState.lastPromise = prms;
    promiseState.promise = prms;

    
    function dataACB(result) {
        if (prms !== promiseState.lastPromise) return;
        promiseState.data = result;
        promiseState.error = null;
        promiseState.loading = false;
    }

    function errorACB(err){
        if (prms !== promiseState.lastPromise) return;
        promiseState.data = null;
        promiseState.error = err;
        promiseState.loading = false;
    }

    prms.then(dataACB).catch(errorACB);
}
