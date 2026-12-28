import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { toast } from "sonner";
import App from "./App.jsx";
import "./index.css";
import { setUnauthorizedHandler, wakeApi } from "./lib/api";
import store from "./store";
import { signOut } from "./store/userSlice";

// Expired or revoked token: clear the session once; ProtectedRoute then redirects to /login.
setUnauthorizedHandler(() => {
  if (!store.getState().user.token) return;
  store.dispatch(signOut());
  toast.error("Your session has expired. Please sign in again.");
});

wakeApi();

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);
