import { render } from "solid-js/web";
import App from "./App";
import "./style.css";

const raiz = document.getElementById("root");
if (raiz) {
  render(() => <App />, raiz);
}
