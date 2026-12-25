import { observer } from "mobx-react-lite";
import { useState, useMemo, useCallback } from "react";
import { AvatarView } from "../views/avatarView";
import { formatMoney } from "../formatMoney.js";
import { signOutUser } from "../fireAuthentication.js"; // Firebase sign-out logic
import avatarGold from "../assets/avatar_gold.svg";
import avatarSilver from "../assets/avatar_silver.svg";
import avatarBronze from "../assets/avatar_bronze.svg";
import avatarPlaceholder from "../assets/avatar_placeholder.svg";
import avatarBroke from "../assets/avatar_broke.svg";

class AvatarPresenterLogic {
    constructor(model) {
        this.model = model;
        // Animation state
        this.animClass = "";
        this.triangle = "";
        this.triangleVisible = false;
        this.prevBalance = model.balance;
    }

    // ----- Animation state setters -----
    setAnimClass(value) {
        this.animClass = value;
    }

    setTriangle(value) {
        this.triangle = value;
    }

    setTriangleVisible(value) {
        this.triangleVisible = value;
    }

    setPrevBalance(value) {
        this.prevBalance = value;
    }

    // ----- Business logic methods -----
    formatMoney(value) {
        return formatMoney(value);
    }

    getAvatarImage() {
        const bal = this.avatarBalance;
        const hasOwned = this.ownsAny;

        if (bal >= 25000) return avatarGold;
        if (bal >= 10000) return avatarSilver;
        if (bal >= 1000) return avatarBronze;
        if (bal > 0) return avatarPlaceholder;
        // bal is 0 or not a positive number
        // only show broke avatar when balance is exactly 0 AND the user owns no watches
        if (bal === 0 && !hasOwned) return avatarBroke;
        return avatarPlaceholder;
    }

    // ----- Derived state -----
    get balance() {
        // show the current balance immediately so the stake is reflected
        // in the UI as soon as the bet is placed
        return this.model.balance;
    }

    get userLabel() {
        if (this.model.user && this.model.user.email) return this.model.user.email;
        return this.model.guest ? "guest" : "";
    }

    // balance snapshot used for avatar image selection while spinning
    get avatarBalance() {
        if (this.model.spinning && this.model.avatarFrozenBalance != null) {
            return this.model.avatarFrozenBalance;
        }
        return this.model.balance;
    }

    get ownsAny() {
        return (
            this.model.market &&
            Array.isArray(this.model.market.ownedWatches) &&
            this.model.market.ownedWatches.length > 0
        );
    }
    
    get gameState() {
        return this.model.gameState;
    }

    get avatarKey() {
        // reuse model helper if available
        if (typeof this.model._getAvatarKey === "function") return this.model._getAvatarKey();
        // fallback: simple mapping
        const bal = this.model.avatarFrozenBalance != null ? this.model.avatarFrozenBalance : this.model.balance;
        if (bal >= 25000) return "gold";
        if (bal >= 10000) return "silver";
        if (bal >= 1000) return "bronze";
        if (bal > 0) return "placeholder";
        const ownsAny = this.model.market && Array.isArray(this.model.market.ownedWatches) && this.model.market.ownedWatches.length > 0;
        if (bal === 0 && !ownsAny) return "broke";
        return "placeholder";
    }

    get nextGoalAmount() {
        // Compute next goal for leveling
        const bal = this.avatarBalance;
        if (typeof bal !== "number") return null;
        
        if (bal < 1000) return 1000 - bal;
        else if (bal < 10000) return 10000 - bal;
        else if (bal < 25000) return 25000 - bal;
        else return 0; // already max
    }

    // name of the current level and how far (0-100) the player is towards the next one
    get levelName() {
        // follows the image, so the text and the avatar always show the same level
        const names = {
            [avatarGold]: "Gold",
            [avatarSilver]: "Silver",
            [avatarBronze]: "Bronze",
            [avatarPlaceholder]: "Beginner",
            [avatarBroke]: "Broke",
        };
        return names[this.getAvatarImage()];
    }

    get goalProgress() {
        const bal = this.avatarBalance;
        if (bal >= 25000) return 100;
        const [from, to] = bal < 1000 ? [0, 1000] : bal < 10000 ? [1000, 10000] : [10000, 25000];
        return Math.max(0, Math.round(((bal - from) / (to - from)) * 100));
    }

    // ----- Actions -----
    onPlayAgain() {
        this.model.resetGame();
    }

    onSignOut() {
        // handling sign-out through Firebase authentication
        // auth state changes are handled globally via onAuthStateChanged
        this.model.guest = false; // ensuring we return to login mode after sign out
        this.model.currentView = "wheel";

        // guest sign-out never triggers Firebase callbacks, so align the hash manually
        if (!this.model.user) {
            try {
                if (typeof window !== "undefined") {
                    window.location.hash = "/login";
                }
            } catch (_) {}
        }

        signOutUser().catch(function signOutErrorACB(error) {
            console.error("Sign out failed:", error);
        });
    }

    // Animation logic - called when balance changes
    handleBalanceChange(triggerUpdate) {
        // Animate balance increase with green arrow
        if (this.balance > this.prevBalance) {
            this.setAnimClass("balance-up");
            this.setTriangle("triangle-up");
            this.setTriangleVisible(true);
            
            setTimeout(() => {
                this.setAnimClass("");
                triggerUpdate();
            }, 200);
            
            setTimeout(() => {
                this.setTriangleVisible(false);
                triggerUpdate();
            }, 240 + 300);
            
            setTimeout(() => {
                this.setTriangle("");
                triggerUpdate();
            }, 240 + 300 + 960);
        }
        // Animate balance decrease with red arrow
        else if (this.balance < this.prevBalance) {
            this.setAnimClass("balance-down");
            this.setTriangle("triangle-down");
            this.setTriangleVisible(true);
            
            setTimeout(() => {
                this.setAnimClass("");
                triggerUpdate();
            }, 200);
            
            setTimeout(() => {
                this.setTriangleVisible(false);
                triggerUpdate();
            }, 240 + 300);
            
            setTimeout(() => {
                this.setTriangle("");
                triggerUpdate();
            }, 240 + 300 + 960);
        }

        this.setPrevBalance(this.balance);
        triggerUpdate();
    }
}

export const AvatarPresenter = observer(function AvatarPresenter(props) {
    const presenter = useMemo(
        function createPresenter() {
            return new AvatarPresenterLogic(props.model);
        },
        [props.model]
    );

    const [, forceUpdate] = useState({});

    const triggerUpdate = useCallback(() => {
        forceUpdate({});
    }, []);

    return (
        <AvatarView
            presenter={presenter}
            animClass={presenter.animClass}
            triangle={presenter.triangle}
            triangleVisible={presenter.triangleVisible}
            triggerUpdate={triggerUpdate}
        />
    );
});
