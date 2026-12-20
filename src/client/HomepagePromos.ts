import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { Controller } from "./Controller";
import { GameView } from "./view";

/** Homepage promotion slot retained as an inert controller; advertising is disabled. */
@customElement("homepage-promos")
export class HomepagePromos extends LitElement implements Controller {
  public game: GameView;

  createRenderRoot() {
    return this;
  }

  init() {}

  tick() {}

  public show() {}

  public close() {}

  public spawnPhaseEnded() {}

  render() {
    return html``;
  }
}
