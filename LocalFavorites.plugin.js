/**
 * @name LocalFavorites
 * @author darkocejkov
 * @version 0.7.0
 * @description Local shortcuts for Discord channels and direct messages.
 */

"use strict";

const NAME = "LocalFavorites";
const VIEW_CHANNEL = 1024n;
const CSS = `
#app-mount [data-local-favorites-covered] {
  opacity: 0 !important; pointer-events: none !important;
}
#local-favorites-rail {
  display: flex; justify-content: center; width: 100%; margin: 8px 0;
}
#local-favorites-rail-button {
  display: flex; align-items: center; justify-content: center;
  width: 48px; height: 48px; padding: 0; border: 0; border-radius: 16px;
  background: var(--background-secondary, var(--background-base-low, #2b2d31));
  color: var(--interactive-normal, var(--text-normal, #dbdee1));
  font: inherit; cursor: pointer;
}
#local-favorites-rail-button:hover,
#local-favorites-rail-button[aria-pressed="true"] {
  background: var(--background-modifier-selected, var(--background-modifier-hover, #404249));
  color: var(--interactive-active, var(--text-normal, #fff));
}
#local-favorites-rail-button:focus-visible {
  outline: 2px solid var(--focus-primary, #00a8fc); outline-offset: 2px;
}
#local-favorites-rail-button svg { width: 24px; height: 24px; }
#local-favorites-page {
  position: fixed; z-index: 20; display: flex; flex-direction: column;
  overflow: hidden;
  background: var(--background-secondary, var(--background-base-low, #2b2d31));
  color: var(--text-normal, var(--text-default, #dbdee1));
  font-family: var(--font-primary, inherit);
  font-size: 16px;
}
#local-favorites-page * { box-sizing: border-box; }
#local-favorites-page header {
  display: flex; align-items: center; gap: 6px; min-height: 48px; padding: 8px 12px;
  border-bottom: 1px solid var(--background-modifier-accent, #ffffff1a);
}
#local-favorites-page h1 { font-size: 16px; margin: 0; flex: 1; min-width: 0; }
#local-favorites-page .lf-content { overflow: auto; padding: 12px 8px; flex: 1; min-height: 0; }
#local-favorites-page h2 {
  font-size: 12px; font-weight: 600; color: var(--text-muted, #949ba4);
  margin: 16px 8px 8px;
}
#local-favorites-page .lf-help, #local-favorites-page .lf-detail {
  color: var(--text-muted, #949ba4); font-size: 13px;
}
#local-favorites-page .lf-help { padding: 0 8px; line-height: 1.5; }
#local-favorites-page .lf-row {
  border-radius: 4px; margin: 2px 0;
}
#local-favorites-page [draggable="true"] { cursor: grab; }
#local-favorites-page .lf-dragging { opacity: .45; }
#local-favorites-page .lf-drop-before { box-shadow: inset 0 2px var(--focus-primary, #00a8fc); }
#local-favorites-page .lf-drop-after { box-shadow: inset 0 -2px var(--focus-primary, #00a8fc); }
#local-favorites-page h2:focus-visible { outline: 2px solid var(--focus-primary, #00a8fc); }
#local-favorites-page .lf-row:focus-visible { outline: 2px solid var(--focus-primary, #00a8fc); }
#local-favorites-page .lf-channel { display: flex; align-items: center; }
#local-favorites-page .lf-channel .lf-open { flex: 1; min-width: 0; width: auto; }
#local-favorites-page button.lf-join {
  display: inline-flex; align-items: center; justify-content: center;
  flex: 0 0 32px; width: 32px; height: 36px; padding: 6px;
  color: var(--text-muted, #949ba4);
}
#local-favorites-page .lf-join svg { width: 20px; height: 20px; }
#local-favorites-page button.lf-join[aria-pressed="true"] { color: var(--text-positive, #23a55a); opacity: 1; }
#local-favorites-page .lf-open {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 7px 8px; text-align: left; background: transparent;
}
#local-favorites-page .lf-open[aria-current="page"] {
  background: var(--background-modifier-selected, #404249);
  color: var(--interactive-active, var(--text-normal, #fff));
}
#local-favorites-page .lf-name { flex: 1; min-width: 0; }
#local-favorites-page .lf-unread .lf-label {
  color: var(--interactive-active, var(--text-normal, #fff)); font-weight: 600;
}
#local-favorites-page .lf-badge {
  flex: 0 0 auto; min-width: 18px; height: 18px; padding: 0 5px;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 9px; font-size: 12px; font-weight: 700; line-height: 18px;
  background: var(--status-danger, var(--background-feedback-critical, #da373c));
  color: var(--white, #fff);
}
#local-favorites-page .lf-badge.lf-unread-dot {
  min-width: 8px; width: 8px; height: 8px; padding: 0;
  background: var(--interactive-active, var(--text-normal, #fff));
}
#local-favorites-page .lf-label, #local-favorites-page .lf-detail {
  display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
#local-favorites-page .lf-detail { font-size: 11px; margin-top: 2px; }
#local-favorites-page .lf-avatar, #local-favorites-page .lf-symbol {
  display: inline-flex; align-items: center; justify-content: center;
  width: 24px; height: 24px; flex: 0 0 24px; border-radius: 50%;
}
#local-favorites-page .lf-symbol { font-size: 18px; color: var(--text-muted, #949ba4); }
#local-favorites-page .lf-participants { margin: 0 0 8px 30px; }
#local-favorites-page .lf-participant {
  display: flex; align-items: center; gap: 8px; padding: 4px 8px;
  min-width: 0; color: var(--text-muted, #949ba4); font-size: 13px;
}
#local-favorites-page .lf-participant-name {
  flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
}
#local-favorites-page .lf-live {
  flex: 0 0 auto; border-radius: 4px; padding: 2px 4px;
  background: var(--status-danger, var(--background-feedback-critical, #da373c));
  color: var(--white, #fff); font-size: 10px; font-weight: 700; line-height: 1.2;
}
#local-favorites-page .lf-picker {
  padding: 8px; max-height: 50%; overflow: auto; flex-shrink: 0;
  border-bottom: 1px solid var(--background-modifier-accent, #ffffff1a);
}
#local-favorites-page input {
  width: 100%; padding: 8px; border: 0; border-radius: 4px; font: inherit;
  background: var(--background-tertiary, var(--background-base-lowest, #1e1f22));
  color: var(--text-normal, var(--text-default, #dbdee1));
}
#local-favorites-page button {
  font: inherit; color: var(--interactive-normal, #b5bac1);
  background: transparent; border: 0;
  border-radius: 4px; padding: 7px 10px; cursor: pointer;
}
#local-favorites-page button:hover { background: var(--background-modifier-hover, #404249); }
#local-favorites-page :is(button, input):focus-visible { outline: 2px solid var(--focus-primary, #00a8fc); outline-offset: -2px; }
#local-favorites-page button:disabled { opacity: .5; cursor: not-allowed; }
`;

const validId = (id) => typeof id === "string" && /^\d+$/.test(id);
const typeOf = (channel) => {
  if (!channel || !validId(channel.id)) return null;
  if ((channel.type === 1 || channel.type === 3) && !channel.guild_id) return "dm";
  if (!validId(channel.guild_id)) return null;
  if (channel.type === 0 || channel.type === 5) return "text";
  if (channel.type === 2) return "voice";
  return null;
};

class LocalFavorites {
  constructor() {
    this.api = new BdApi(NAME);
    this.unpatch = [];
    this.page = null;
    this.renderMarkup = null;
    this.subscriptions = [];
    this.active = false;
    this.onClick = this.onClick.bind(this);
    this.updatePosition = this.updatePosition.bind(this);
    this.onAccountChange = this.onAccountChange.bind(this);
    this.onHistoryChange = this.onHistoryChange.bind(this);
    this.syncRail = this.syncRail.bind(this);
    this.onStoreChange = this.onStoreChange.bind(this);
  }

  report(message, error) {
    this.api.Logger.error(message, error);
    this.api.UI.showToast(`${NAME}: ${message}`, {type: "error"});
  }

  start() {
    if (this.active) return;
    this.active = true;
    try {
      const webpack = BdApi.Webpack;
      this.channels = webpack.getStore("ChannelStore");
      this.users = webpack.getStore("UserStore");
      this.guilds = webpack.getStore("GuildStore");
      this.privateChannels = webpack.getStore("PrivateChannelStore");
      this.permissions = webpack.getStore("PermissionStore");
      this.selectedChannel = webpack.getStore("SelectedChannelStore");
      this.selectedVoice = webpack.getStore("SelectedVoiceChannelStore");
      this.voiceStates = webpack.getStore("VoiceStateStore");
      this.readStates = webpack.getStore("ReadStateStore");
      this.navigation = webpack.getByStrings("transitionTo -", {searchExports: true});
      this.voice = webpack.getByKeys("selectVoiceChannel");
      if (!this.channels?.getChannel || !this.users?.getCurrentUser) {
        throw new Error("Required Discord stores are unavailable.");
      }
      this.api.DOM.addStyle(NAME, CSS);
      if (typeof this.readStates?.hasUnread !== "function" ||
          typeof this.readStates?.getMentionCount !== "function") {
        this.report("Discord read-state support is unavailable; notification badges cannot be shown.");
      }
      for (const id of ["channel-context", "user-context", "gdm-context", "private-channel-context"]) {
        this.unpatch.push(this.api.ContextMenu.patch(id, (menu, props) => this.patchMenu(menu, props)));
      }
      document.addEventListener("click", this.onClick, true);
      window.addEventListener("resize", this.updatePosition);
      window.addEventListener("popstate", this.onHistoryChange);
      this.account = this.accountKey();
      this.users.addChangeListener?.(this.onAccountChange);
      for (const store of new Set([this.channels, this.users, this.guilds, this.permissions,
        this.selectedChannel, this.selectedVoice, this.voiceStates, this.readStates])) {
        if (typeof store?.addChangeListener !== "function" ||
            typeof store?.removeChangeListener !== "function") continue;
        store.addChangeListener(this.onStoreChange);
        this.subscriptions.push(() => store.removeChangeListener(this.onStoreChange));
      }
      this.railObserver = new window.MutationObserver((changes) => {
        if (changes.every((change) => this.page?.contains(change.target) || this.rail?.contains(change.target))) return;
        if (this.rail?.isConnected && this.home?.isConnected &&
            this.home.nextElementSibling === this.rail && !this.page) return;
        if (this.railPending !== undefined) return;
        this.railPending = setTimeout(() => {
          this.railPending = undefined;
          if (this.active) this.safely(() => {
            this.syncRail();
            if (this.page) this.updatePosition();
          });
        }, 50);
      });
      this.railObserver.observe(document.getElementById("app-mount"), {childList: true, subtree: true});
      this.syncRail();
      this.railTimeout = setTimeout(() => {
        if (!this.rail?.isConnected) this.report("Could not find the server list for the Favorites button.");
      }, 5000);
    } catch (error) {
      this.report("Could not start; Discord was left unchanged.", error);
      this.stop();
    }
  }

  stop() {
    this.active = false;
    clearTimeout(this.railPending);
    clearTimeout(this.railTimeout);
    clearTimeout(this.renderPending);
    this.renderPending = undefined;
    this.railPending = undefined;
    this.railObserver?.disconnect();
    this.railObserver = undefined;
    document.removeEventListener("click", this.onClick, true);
    window.removeEventListener("resize", this.updatePosition);
    window.removeEventListener("popstate", this.onHistoryChange);
    this.users?.removeChangeListener?.(this.onAccountChange);
    for (const unsubscribe of this.subscriptions.splice(0)) unsubscribe();
    for (const unpatch of this.unpatch.splice(0)) unpatch();
    this.close();
    this.rail?.remove();
    this.rail = null;
    this.home = null;
    this.api.DOM.removeStyle(NAME);
  }

  accountKey() {
    const id = this.users?.getCurrentUser()?.id;
    if (!validId(id)) throw new Error("Current account is unavailable.");
    return `favorites-${id}`;
  }

  read() {
    const data = this.api.Data.load(this.accountKey());
    if (data === undefined || data === null) return [];
    if (data.version !== 1 || !Array.isArray(data.items) ||
        !data.items.every((item) => item && validId(item.id) &&
          (item.kind === "dm" ? item.guildId === null :
            (item.kind === "text" || item.kind === "voice") && validId(item.guildId)) &&
          typeof item.id === "string")) {
      throw new Error("Saved favorites have an unsupported format. They were not changed.");
    }
    return data.items.map(({id, guildId, kind}) => ({id, guildId, kind}));
  }

  write(items) {
    this.api.Data.save(this.accountKey(), {version: 1, items});
  }

  safely(action) {
    try {
      action();
    } catch (error) {
      this.report(error instanceof Error ? error.message : "The action failed.", error);
    }
  }

  onAccountChange() {
    try {
      const current = this.accountKey();
      if (current === this.account) return;
      this.account = current;
      this.close();
    } catch (error) {
      this.close();
      this.report("Current account is unavailable; favorites were hidden.", error);
    }
  }

  onHistoryChange() {
    this.onStoreChange();
  }

  onStoreChange() {
    if (!this.page || this.renderPending !== undefined) return;
    this.renderPending = setTimeout(() => {
      this.renderPending = undefined;
      if (!this.active || !this.page) return;
      this.safely(() => {
        if (this.account !== this.accountKey()) return this.onAccountChange();
        this.updatePosition();
        this.render();
      });
    }, 50);
  }

  syncRail() {
    const icons = document.querySelectorAll('#app-mount [data-list-item-id="guildsnav___home"]');
    const home = icons.length === 1 ? icons[0].closest('[class*="listItem"]') : null;
    if (!home?.parentElement) {
      if (this.page) this.close();
      this.rail?.remove();
      this.home = null;
      return;
    }
    if (!this.rail) {
      if (document.getElementById("local-favorites-rail")) throw new Error("Another local Favorites button already exists.");
      this.rail = document.createElement("div");
      this.rail.id = "local-favorites-rail";
      const button = document.createElement("button");
      button.id = "local-favorites-rail-button";
      button.type = "button";
      button.title = "Local favorites";
      button.setAttribute("aria-label", "Local favorites");
      button.setAttribute("aria-pressed", "false");
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "1.8");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS(svg.namespaceURI, "path");
      path.setAttribute("d", "m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.2-5.7-3-5.7 3 1.1-6.2-4.5-4.4 6.3-.9z");
      svg.append(path);
      button.append(svg);
      button.addEventListener("click", () => this.open());
      this.rail.append(button);
    }
    this.home = home;
    if (home.nextElementSibling !== this.rail) home.after(this.rail);
  }

  channelFromProps(props) {
    if (typeOf(props?.channel)) return props.channel;
    if (validId(props?.user?.id)) {
      const id = this.privateChannels?.getDMFromUserId?.(props.user.id) ??
        this.channels.getDMFromUserId?.(props.user.id);
      return validId(id) ? this.channels.getChannel(id) : null;
    }
    return null;
  }

  patchMenu(menu, props) {
    this.safely(() => {
      const channel = this.channelFromProps(props);
      const kind = typeOf(channel);
      if (!kind || !Array.isArray(menu?.props?.children)) return;
      if (!this.describe({id: channel.id, guildId: channel.guild_id || null, kind}).available) return;
      if (menu.props.children.some((item) => item?.props?.id === "local-favorites-toggle")) return;
      const exists = this.read().some((item) => item.id === channel.id);
      const account = this.accountKey();
      menu.props.children.push(this.api.ContextMenu.buildItem({
        id: "local-favorites-toggle",
        label: exists ? "Remove from local favorites" : "Add to local favorites",
        action: () => this.safely(() => {
          if (account !== this.accountKey()) throw new Error("The account changed; reopen the menu.");
          if (!this.describe({id: channel.id, guildId: channel.guild_id || null, kind}).available) {
            throw new Error("This channel is no longer available.");
          }
          const current = this.read();
          const present = current.some((item) => item.id === channel.id);
          const next = present ? current.filter((item) => item.id !== channel.id) :
            [...current, {id: channel.id, guildId: kind === "dm" ? null : channel.guild_id, kind}];
          this.write(next);
          if (this.page) this.render();
        })
      }));
    });
  }

  onClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest("#local-favorites-page, #local-favorites-rail")) return;
    if (target.closest('[data-list-item-id^="guildsnav___"]')) {
      if (this.page) this.close();
    }
  }

  open() {
    try {
      this.read();
      const layout = this.layout();
      this.close();
      this.page = document.createElement("nav");
      this.page.id = "local-favorites-page";
      this.page.setAttribute("aria-label", "Local favorites");
      layout.app.append(this.page);
      this.updatePosition();
      this.render();
      this.rail?.querySelector("button")?.setAttribute("aria-pressed", "true");
      if (typeof window.ResizeObserver !== "undefined") {
        this.resizeObserver = new window.ResizeObserver(this.updatePosition);
        this.resizeObserver.observe(layout.app);
        this.resizeObserver.observe(layout.panels);
        if (layout.sidebar) this.resizeObserver.observe(layout.sidebar);
      }
    } catch (error) {
      this.close();
      this.report(error instanceof Error ? error.message : "Favorites could not open.", error);
    }
  }

  layout() {
    const app = document.getElementById("app-mount");
    const panels = [...document.querySelectorAll('#app-mount [class*="panels_"]')];
    const icon = document.querySelector('#app-mount [data-list-item-id="guildsnav___home"]');
    if (!app || panels.length !== 1 || !icon) {
      throw new Error("Discord's sidebar layout is unavailable; the page was not opened.");
    }
    const root = app.getBoundingClientRect();
    const panel = panels[0].getBoundingClientRect();
    const home = icon.getBoundingClientRect();
    const sidebars = [...app.querySelectorAll('[class*="sidebarList_"], [class*="privateChannels_"]')];
    const sidebar = sidebars.find((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width >= 100 && Math.abs(rect.right - panel.right) < 12 &&
        rect.top < panel.top && !element.contains(panels[0]);
    });
    const rail = icon.closest('nav[class*="guilds_"]');
    const left = sidebar?.getBoundingClientRect().left ?? rail?.getBoundingClientRect().right;
    if (root.width <= 0 || root.height <= 0 || !Number.isFinite(left) ||
        left < root.left || panel.right - left < 100 || panel.right >= root.right ||
        home.width <= 0 || home.top < root.top || panel.top - home.top <= 0) {
      throw new Error("Discord's sidebar dimensions are unavailable; the page was not opened.");
    }
    return {app, panels: panels[0], sidebar, left, top: home.top,
      width: panel.right - left, height: panel.top - home.top};
  }

  close() {
    if (this.favoriteMenu) {
      this.favoriteMenu = null;
      this.api.ContextMenu.close();
    }
    this.clearDrag();
    clearTimeout(this.renderPending);
    this.renderPending = undefined;
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.page?.remove();
    this.page = null;
    this.renderMarkup = null;
    this.restoreSidebar();
    this.pickerOpen = false;
    this.rail?.querySelector("button")?.setAttribute("aria-pressed", "false");
  }

  restoreSidebar() {
    if (!this.coveredSidebar) return;
    if (!this.sidebarWasInert) this.coveredSidebar.removeAttribute("inert");
    this.coveredSidebar.removeAttribute("data-local-favorites-covered");
    this.coveredSidebar = null;
  }

  updatePosition() {
    if (!this.page) return;
    let layout;
    try {
      layout = this.layout();
    } catch (error) {
      this.close();
      this.report("Discord's sidebar layout changed; favorites were closed.", error);
      return;
    }
    if (this.coveredSidebar !== layout.sidebar) {
      this.restoreSidebar();
      this.coveredSidebar = layout.sidebar;
      this.sidebarWasInert = layout.sidebar?.hasAttribute("inert");
      layout.sidebar?.setAttribute("inert", "");
      layout.sidebar?.setAttribute("data-local-favorites-covered", "");
    }
    Object.assign(this.page.style, {
      left: `${layout.left}px`, top: `${layout.top}px`,
      width: `${layout.width}px`, height: `${layout.height}px`
    });
  }

  button(label, action, disabled = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.disabled = disabled;
    button.addEventListener("click", () => this.safely(action));
    return button;
  }

  render() {
    if (!this.page || this.dragging) return;
    const focus = this.page.contains(document.activeElement) ? document.activeElement?.dataset.focus : null;
    const scroll = this.page.querySelector(".lf-content")?.scrollTop ?? 0;
    const account = this.accountKey();
    const items = this.read();
    const header = document.createElement("header");
    const title = document.createElement("h1");
    title.textContent = "Favorites";
    const add = this.control("+", "Add favorites", () => {
      this.pickerOpen = !this.pickerOpen;
      this.render();
      this.page?.querySelector("input")?.focus();
    });
    add.setAttribute("aria-expanded", String(!!this.pickerOpen));
    header.append(title, add, this.control("\u00d7", "Close favorites", () => this.close()));
    const content = document.createElement("div");
    content.className = "lf-content";
    if (!items.length) {
      const help = document.createElement("p");
      help.className = "lf-help";
      help.textContent = "Add channels and DMs with +, or right-click one in Discord and choose Add to local favorites.";
      content.append(help);
    }
    const selected = this.selectedChannel?.getChannelId?.() ??
      window.location.pathname.match(/^\/channels\/[^/]+\/(\d+)/)?.[1];
    for (const group of this.groups(items)) {
      const section = document.createElement("section");
      section.className = "lf-group";
      section.dataset.groupId = group.id;
      section.setAttribute("aria-label", group.name);
      const heading = document.createElement("h2");
      heading.textContent = group.name;
      heading.tabIndex = 0;
      heading.dataset.focus = `group-${group.id}`;
      heading.title = "Drag to reorder groups. Alt+Up or Alt+Down also moves this group.";
      this.bindDrag(heading, "group", group.id, account, section);
      section.append(heading);
      content.append(section);
      for (const item of group.items) {
      const {channel, available, name, detail} = this.describe(item);
      const row = document.createElement("div");
      row.className = "lf-row";
      row.dataset.channelId = item.id;
      this.bindDrag(row, "item", item.id, account);
      this.bindFavoriteMenu(row, item.id, account);
      const open = this.control("", `Open ${name}`, () => {
        this.assertAccount(account);
        const latest = this.describe(item);
        if (!latest.available) throw new Error("This favorite is no longer available.");
        if (typeof this.navigation !== "function") throw new Error("Discord navigation is unavailable.");
        this.navigation(`/channels/${item.guildId || "@me"}/${item.id}`);
        this.render();
      }, !available);
      open.className = "lf-open";
      if (selected === item.id) open.setAttribute("aria-current", "page");
      const connected = item.kind === "voice" && this.selectedVoice?.getVoiceChannelId?.() === item.id;
      const symbol = item.kind === "dm" ? this.avatar(this.users.getUser?.(channel?.recipients?.[0]), null) :
        item.kind === "voice" ? null : this.symbol("#");
      const text = document.createElement("span");
      text.className = "lf-name";
      const label = document.createElement("span");
      label.className = "lf-label";
      label.textContent = name;
      text.append(label);
      if (connected || !available) {
        const description = document.createElement("span");
        description.className = "lf-detail";
        description.textContent = connected ? "Connected" : detail;
        text.append(description);
      }
      open.title = `${name} - ${detail}`;
      if (symbol) open.append(symbol);
      open.append(text);
      if (available) this.appendNotifications(row, open, item, name);
      if (item.kind === "voice") {
        const channelRow = document.createElement("div");
        channelRow.className = "lf-channel";
        const join = this.control("", `Join ${name}`, () => {
          this.assertAccount(account);
          if (!this.describe(item).available) throw new Error("This favorite is no longer available.");
          if (this.selectedVoice?.getVoiceChannelId?.() === item.id) return;
          if (typeof this.voice?.selectVoiceChannel !== "function") throw new Error("Voice joining is unavailable.");
          this.voice.selectVoiceChannel(item.id);
        }, !available || connected || typeof this.voice?.selectVoiceChannel !== "function");
        join.className = "lf-join";
        join.title = connected ? `Connected to ${name}` : `Join ${name}`;
        join.setAttribute("aria-pressed", String(connected));
        join.append(this.speakerIcon());
        channelRow.append(join, open);
        row.append(channelRow);
      } else {
        row.append(open);
      }
      if (item.kind === "voice" && available) this.appendParticipants(row, item);
      section.append(row);
      }
    }
    const picker = this.pickerOpen ? this.picker() : null;
    const markup = header.outerHTML + (picker?.outerHTML || "") + content.outerHTML;
    if (this.renderMarkup === markup) return;
    this.renderMarkup = markup;
    this.page.replaceChildren(header, ...(picker ? [picker] : []), content);
    content.scrollTop = scroll;
    if (focus) [...this.page.querySelectorAll("[data-focus]")].find((node) => node.dataset.focus === focus)?.focus();
  }

  groups(items) {
    const groups = new Map();
    for (const item of items) {
      const id = item.guildId || "@me";
      if (!groups.has(id)) groups.set(id, {
        id,
        name: id === "@me" ? "Direct messages" : this.guilds?.getGuild?.(id)?.name || "Unavailable server",
        items: []
      });
      groups.get(id).items.push(item);
    }
    return [...groups.values()];
  }

  appendNotifications(row, open, item, name) {
    if (typeof this.readStates?.hasUnread !== "function" ||
        typeof this.readStates?.getMentionCount !== "function") return;
    const count = this.readStates.getMentionCount(item.id);
    const mentions = Number.isSafeInteger(count) && count > 0 ? count : 0;
    const unread = this.readStates.hasUnread(item.id) === true;
    if (!unread && !mentions) return;
    row.classList.add("lf-unread");
    const badge = document.createElement("span");
    badge.id = `local-favorites-notifications-${item.id}`;
    badge.className = mentions ? "lf-badge" : "lf-badge lf-unread-dot";
    const notification = mentions ? `${mentions} ${item.kind === "dm" ? "unread notification" : "mention"}${mentions === 1 ? "" : "s"}` :
      "Unread messages";
    badge.setAttribute("aria-label", `${name}: ${notification}`);
    badge.title = notification;
    if (mentions) badge.textContent = mentions > 99 ? "99+" : String(mentions);
    open.setAttribute("aria-describedby", badge.id);
    open.append(badge);
  }

  bindFavoriteMenu(row, id, account) {
    row.tabIndex = 0;
    row.dataset.focus = `favorite-${id}`;
    row.setAttribute("aria-haspopup", "menu");
    row.setAttribute("aria-keyshortcuts", "Shift+F10 Alt+ArrowUp Alt+ArrowDown");
    row.addEventListener("contextmenu", (event) => {
      if (event.target.closest?.(".lf-participants")) return;
      event.preventDefault();
      event.stopPropagation();
      this.safely(() => this.openFavoriteMenu(event, id, account));
    });
    row.addEventListener("keydown", (event) => {
      if (event.target.closest?.(".lf-participants") ||
          !(event.key === "ContextMenu" || event.shiftKey && event.key === "F10")) return;
      event.preventDefault();
      event.stopPropagation();
      const rect = row.getBoundingClientRect();
      row.dispatchEvent(new window.MouseEvent("contextmenu", {
        bubbles: true, cancelable: true, clientX: rect.left + 8, clientY: rect.top + 8
      }));
    });
  }

  openFavoriteMenu(event, id, account) {
    this.assertAccount(account);
    if (!this.active || !this.page || this.dragging) return;
    const items = this.read();
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    const group = items.filter((entry) => entry.guildId === item.guildId);
    const index = group.findIndex((entry) => entry.id === id);
    const action = (callback) => () => this.safely(() => {
      this.assertAccount(account);
      if (!this.active || !this.page) return;
      const current = this.read();
      const position = current.findIndex((entry) => entry.id === id);
      if (position < 0) return;
      callback(current, position);
      this.render();
    });
    const menu = this.api.ContextMenu.buildMenu([
      {id: "local-favorites-move-up", label: "Move up", disabled: index === 0,
        action: action((current, position) => this.move(position, -1))},
      {id: "local-favorites-move-down", label: "Move down", disabled: index === group.length - 1,
        action: action((current, position) => this.move(position, 1))},
      {type: "separator"},
      {id: "local-favorites-remove", label: "Remove from favorites", danger: true,
        action: action((current) => this.write(current.filter((entry) => entry.id !== id)))}
    ]);
    const token = {};
    this.favoriteMenu = token;
    try {
      this.api.ContextMenu.open(event, menu, {onClose: () => {
        if (this.favoriteMenu === token) this.favoriteMenu = null;
      }});
    } catch (error) {
      this.favoriteMenu = null;
      throw error;
    }
  }

  clearDropIndicators() {
    this.page?.querySelectorAll(".lf-drop-before, .lf-drop-after").forEach((element) => {
      element.classList.remove("lf-drop-before", "lf-drop-after");
    });
  }

  clearDrag() {
    this.dragging = null;
    this.clearDropIndicators();
    this.page?.querySelectorAll(".lf-dragging").forEach((element) => element.classList.remove("lf-dragging"));
  }

  bindDrag(source, type, id, account, target = source) {
    source.draggable = true;
    source.setAttribute("aria-keyshortcuts", "Alt+ArrowUp Alt+ArrowDown");
    source.addEventListener("dragstart", (event) => {
      event.stopPropagation();
      if (!event.dataTransfer || event.target.closest?.(".lf-participants")) {
        event.preventDefault();
        return;
      }
      this.safely(() => {
        this.assertAccount(account);
        event.dataTransfer.setData("application/x-local-favorites", type);
        event.dataTransfer.effectAllowed = "move";
        this.dragging = {type, id, account, groupId: source.closest(".lf-group")?.dataset.groupId};
        source.classList.add("lf-dragging");
      });
      if (!this.dragging) event.preventDefault();
    });
    source.addEventListener("dragend", () => {
      this.clearDrag();
      this.safely(() => this.render());
    });
    const placement = (event) => {
      const group = target.closest(".lf-group");
      const element = group && (this.dragging.type === "group" || this.dragging.groupId !== group.dataset.groupId) ?
        group : target;
      const rect = (element === target && type === "item" ?
        target.querySelector(".lf-channel, .lf-open") || target : element).getBoundingClientRect();
      return {element, after: event.clientY >= rect.top + rect.height / 2};
    };
    target.addEventListener("dragover", (event) => {
      if (!this.dragging) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
      this.clearDropIndicators();
      const position = placement(event);
      position.element.classList.add(position.after ? "lf-drop-after" : "lf-drop-before");
      const content = this.page?.querySelector(".lf-content");
      if (content) {
        const rect = content.getBoundingClientRect();
        if (event.clientY < rect.top + 28) content.scrollTop -= 12;
        else if (event.clientY > rect.bottom - 28) content.scrollTop += 12;
      }
    });
    target.addEventListener("dragleave", (event) => {
      if (event.relatedTarget && target.contains(event.relatedTarget)) return;
      this.clearDropIndicators();
    });
    target.addEventListener("drop", (event) => {
      if (!this.dragging) return;
      event.preventDefault();
      event.stopPropagation();
      const drag = this.dragging;
      this.safely(() => {
        try {
          this.reorder(drag, type, id, placement(event).after);
        } finally {
          this.clearDrag();
          this.render();
        }
      });
    });
    source.addEventListener("keydown", (event) => {
      if (!event.altKey || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      this.safely(() => {
        this.assertAccount(account);
        const delta = event.key === "ArrowUp" ? -1 : 1;
        const items = this.read();
        if (type === "item") {
          this.move(items.findIndex((item) => item.id === id), delta);
        } else {
          const groups = this.groups(items);
          const index = groups.findIndex((group) => group.id === id);
          if (index >= 0 && groups[index + delta]) {
            this.reorder({type, id, account}, "group", groups[index + delta].id, delta > 0);
            this.render();
          }
        }
      });
    });
  }

  reorder(drag, targetType, targetId, after) {
    this.assertAccount(drag.account);
    const groups = this.groups(this.read());
    const locate = (type, id) => groups.find((group) =>
      type === "group" ? group.id === id : group.items.some((item) => item.id === id));
    const from = locate(drag.type, drag.id);
    const to = locate(targetType, targetId);
    if (!from || !to) return;
    if (from === to) {
      if (drag.type !== "item" || drag.id === targetId) return;
      const index = from.items.findIndex((item) => item.id === drag.id);
      const [item] = from.items.splice(index, 1);
      const target = targetType === "group" ? after ? from.items.length : 0 :
        from.items.findIndex((item) => item.id === targetId) + (after ? 1 : 0);
      from.items.splice(target, 0, item);
    } else {
      groups.splice(groups.indexOf(from), 1);
      groups.splice(groups.indexOf(to) + (after ? 1 : 0), 0, from);
    }
    this.write(groups.flatMap((group) => group.items));
  }

  assertAccount(account) {
    if (account !== this.accountKey()) throw new Error("The account changed; reopen Favorites.");
  }

  control(label, accessible, action, disabled = false) {
    const button = this.button(label, action, disabled);
    button.setAttribute("aria-label", accessible);
    button.dataset.focus = accessible;
    return button;
  }

  symbol(text) {
    const symbol = document.createElement("span");
    symbol.className = "lf-symbol";
    symbol.textContent = text;
    symbol.setAttribute("aria-hidden", "true");
    return symbol;
  }

  speakerIcon() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", "M11 4 6 8H3v8h3l5 4V4ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14");
    svg.append(path);
    return svg;
  }

  avatar(user, guildId) {
    const fallback = this.symbol((user?.globalName || user?.username || "?").slice(0, 1));
    if (typeof user?.getAvatarURL !== "function") return fallback;
    let url;
    try {
      url = new URL(user.getAvatarURL(guildId || undefined, 32, false), window.location.origin);
    } catch {
      return fallback;
    }
    if (url.protocol !== "https:" ||
        !["cdn.discordapp.com", "media.discordapp.net", "cdn.discord.com"].includes(url.hostname)) return fallback;
    const image = document.createElement("img");
    image.className = "lf-avatar";
    image.draggable = false;
    image.alt = "";
    image.src = url.href;
    image.addEventListener("error", () => image.replaceWith(fallback), {once: true});
    return image;
  }

  describe(item) {
    const channel = this.channels.getChannel(item.id);
    let available = !!channel && typeOf(channel) === item.kind &&
      (item.kind === "dm" || channel.guild_id === item.guildId);
    if (available && item.kind !== "dm") {
      if (this.guilds?.getGuild && !this.guilds.getGuild(item.guildId)) available = false;
      available = available && typeof this.permissions?.can === "function" &&
        this.permissions.can(VIEW_CHANNEL, channel);
    }
    const recipients = available ? channel.recipients?.map((id) => {
      const user = this.users.getUser?.(id);
      return user?.globalName || user?.username;
    }).filter(Boolean).join(", ") : null;
    return {channel, available,
      name: available ? channel.name || recipients || "Direct message" : "Unavailable channel",
      detail: !available ? "Not currently available" : item.kind === "dm" ? "Direct message" :
        this.guilds?.getGuild?.(item.guildId)?.name || "Server"};
  }

  appendParticipants(row, item) {
    if (typeof this.voiceStates?.getVoiceStatesForChannel !== "function") return;
    const states = this.voiceStates.getVoiceStatesForChannel(item.id);
    if (!states || typeof states !== "object") return;
    const participants = document.createElement("div");
    participants.className = "lf-participants";
    participants.setAttribute("aria-label", "Voice participants");
    for (const state of Object.values(states)) {
      const id = state?.userId ?? state?.user_id;
      if (!validId(id)) continue;
      const user = this.users.getUser?.(id);
      if (!user) continue;
      const person = document.createElement("div");
      person.className = "lf-participant";
      const label = document.createElement("span");
      label.className = "lf-participant-name";
      label.textContent = user.globalName || user.username || "User";
      person.append(this.avatar(user, item.guildId), label);
      if ((state.selfStream ?? state.self_stream) === true) {
        const live = document.createElement("span");
        live.className = "lf-live";
        live.textContent = "LIVE";
        live.setAttribute("aria-label", `${label.textContent} is streaming`);
        live.title = "Screen sharing";
        person.append(live);
      }
      participants.append(person);
    }
    if (participants.childElementCount) row.append(participants);
  }

  picker() {
    const panel = document.createElement("div");
    panel.className = "lf-picker";
    const search = document.createElement("input");
    search.type = "search";
    search.placeholder = "Find a channel or DM";
    search.setAttribute("aria-label", "Find a channel or DM");
    search.dataset.focus = "favorite-search";
    search.value = this.search || "";
    const results = document.createElement("div");
    const account = this.accountKey();
    const update = () => {
      results.replaceChildren();
      const saved = new Set(this.read().map((item) => item.id));
      const query = search.value.toLocaleLowerCase().trim();
      const candidates = this.candidates().filter((channel) => !saved.has(channel.id))
        .map((channel) => ({channel, ...this.describe({id: channel.id, guildId: channel.guild_id || null, kind: typeOf(channel)})}))
        .filter((entry) => entry.available && `${entry.name} ${entry.detail}`.toLocaleLowerCase().includes(query));
      for (const entry of candidates.slice(0, 30)) {
        const button = this.control(`${entry.name} - ${entry.detail}`, `Add ${entry.name}`, () => {
          this.assertAccount(account);
          const item = {id: entry.channel.id, guildId: entry.channel.guild_id || null, kind: typeOf(entry.channel)};
          if (!this.describe(item).available) throw new Error("This channel is no longer available.");
          const current = this.read();
          if (!current.some((item) => item.id === entry.channel.id)) {
            this.write([...current, item]);
          }
          this.pickerOpen = false;
          this.render();
        });
        button.className = "lf-open";
        results.append(button);
      }
      if (!candidates.length) {
        const help = document.createElement("p");
        help.className = "lf-help";
        help.textContent = "No matching cached channels. You can also right-click a channel or DM in Discord to add it.";
        results.append(help);
      }
    };
    search.addEventListener("input", () => this.safely(() => {
      this.search = search.value;
      update();
    }));
    panel.append(search, results);
    update();
    return panel;
  }

  candidates() {
    const channels = new Map();
    const add = (values) => {
      if (!values || typeof values !== "object") return;
      for (const channel of Object.values(values)) if (typeOf(channel)) channels.set(channel.id, channel);
    };
    add(this.channels.getMutablePrivateChannels?.());
    const guilds = this.guilds?.getGuilds?.() || {};
    for (const id of Object.keys(guilds)) add(this.channels.getMutableGuildChannelsForGuild?.(id));
    const current = this.selectedChannel?.getChannelId?.();
    if (current) add([this.channels.getChannel(current)]);
    return [...channels.values()];
  }

  move(index, delta) {
    const items = this.read();
    if (!items[index] || ![-1, 1].includes(delta)) return;
    const guildId = items[index].guildId;
    let other = index + delta;
    while (items[other] && items[other].guildId !== guildId) other += delta;
    if (!items[other]) return;
    [items[index], items[other]] = [items[other], items[index]];
    this.write(items);
    this.render();
  }

  getSettingsPanel() {
    const panel = document.createElement("div");
    const text = document.createElement("p");
    text.textContent = "Click the Local favorites button above the server list. Right-click a channel or DM to add it. Favorites are saved locally for this account.";
    panel.append(text);
    return panel;
  }
}

module.exports = LocalFavorites;
