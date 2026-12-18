import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { Provider } from "react-redux";
import { store } from "./store/store.js";
import {QueryClient,QueryClientProvider} from "@tanstack/react-query";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={QueryClinet}>
    <App/>
  </QueryClientProvider>
)
