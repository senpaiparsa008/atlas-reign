import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { Controller } from "../../Controller";
import { GameView } from "../../view";

/** In-game promotion slot retained as an inert controller; advertising is disabled. */
@customElement("in-game-promo")
export class InGamePromo extends LitElement implements Controller {
  public game: GameView;

  createRenderRoot() {
    return this;
  }

  init() {}

  tick() {}

  hideAd() {}

  render() {
    return html``;
  }
}
