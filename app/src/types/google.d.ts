interface GoogleAccountsId {
    initialize: (config: {
        client_id: string;
        callback: (response: { credential: string }) => void;
    }) => void;
    renderButton: (element: HTMLElement, config: object) => void;
    prompt: () => void;
}

interface GoogleAccounts {
    id: GoogleAccountsId;
}

interface Google {
    accounts: GoogleAccounts;
}

interface Window {
    google?: Google;
}

declare const google: Google;
