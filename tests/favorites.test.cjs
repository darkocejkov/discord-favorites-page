"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {JSDOM} = require("jsdom");

function setup(path = "/channels/@me") {
  const dom = new JSDOM('<div id="app-mount"><nav class="rail guilds_test"><div class="listItem_test"><div data-list-item-id="guildsnav___home"></div></div><div class="server-list"></div></nav><div class="sidebarList_test"></div><div class="panels_test"></div><main></main><main></main></div>', {url: `https://discord.com${path}`});
  global.window = dom.window;
  global.document = dom.window.document;
  global.Element = dom.window.Element;
  const rect = (left, top, right, bottom) => ({left, top, right, bottom, width: right - left, height: bottom - top});
  document.getElementById("app-mount").getBoundingClientRect = () => rect(0, 0, 1200, 800);
  document.querySelector(".panels_test").getBoundingClientRect = () => rect(72, 700, 320, 800);
  document.querySelector(".sidebarList_test").getBoundingClientRect = () => rect(72, 32, 320, 700);
  document.querySelector(".rail").getBoundingClientRect = () => rect(0, 32, 72, 800);
  document.querySelector('[data-list-item-id="guildsnav___home"]').getBoundingClientRect = () => rect(16, 32, 64, 80);
  const data = new Map();
  const menus = new Map();
  const contextMenus = [];
  let closedMenus = 0;
  const navigated = [];
  const joined = [];
  const toasts = [];
  const channels = {
    "10": {id: "10", guild_id: "99", type: 0, name: "general"},
    "11": {id: "11", guild_id: "99", type: 2, name: "voice"},
    "12": {id: "12", type: 1, recipients: ["44"]},
    "13": {id: "13", guild_id: "99", type: 0, name: "updates"},
    "14": {id: "14", type: 1, name: "Other DM", recipients: ["45"]},
    "20": {id: "20", guild_id: "98", type: 0, name: "other-text"},
    "21": {id: "21", guild_id: "98", type: 2, name: "other-voice"}
  };
  let account = "1";
  let selected = path.match(/\/(\d+)$/)?.[1];
  const listeners = new Set();
  const voiceListeners = new Set();
  const voiceStates = {};
  const notifications = {};
  const readListeners = new Set();
  const stores = {
    ChannelStore: {
      getChannel: (id) => channels[id],
      getMutablePrivateChannels: () => Object.fromEntries(Object.entries(channels).filter(([, channel]) => !channel.guild_id)),
      getMutableGuildChannelsForGuild: (id) => Object.fromEntries(Object.entries(channels).filter(([, channel]) => channel.guild_id === id)),
      addChangeListener: (callback) => listeners.add(callback),
      removeChangeListener: (callback) => listeners.delete(callback)
    },
    UserStore: {getCurrentUser: () => ({id: account}), getUser: () => ({username: "Friend"})},
    GuildStore: {getGuild: (id) => id === "99" ? {name: "Server"} : id === "98" ? {name: "Other server"} : null,
      getGuilds: () => ({"99": {name: "Server"}, "98": {name: "Other server"}})},
    PrivateChannelStore: {getDMFromUserId: () => "12"},
    PermissionStore: {can: (permission) => {
      assert.equal(typeof permission, "bigint");
      return (permission & 1024n) === 1024n;
    }},
    SelectedChannelStore: {getChannelId: () => selected},
    SelectedVoiceChannelStore: {getVoiceChannelId: () => null},
    ReadStateStore: {
      hasUnread: (id) => notifications[id]?.unread ?? false,
      getMentionCount: (id) => notifications[id]?.mentions ?? 0,
      addChangeListener: (callback) => readListeners.add(callback),
      removeChangeListener: (callback) => readListeners.delete(callback)
    },
    VoiceStateStore: {
      getVoiceStatesForChannel: (id) => voiceStates[id],
      addChangeListener: (callback) => voiceListeners.add(callback),
      removeChangeListener: (callback) => voiceListeners.delete(callback)
    }
  };
  const api = {
    Data: {load: (key) => data.get(key), save: (key, value) => data.set(key, structuredClone(value))},
    DOM: {addStyle() {}, removeStyle() {}},
    Logger: {error() {}},
    UI: {showToast: (message) => toasts.push(message)},
    ContextMenu: {
      patch: (id, callback) => { menus.set(id, callback); return () => menus.delete(id); },
      buildItem: (props) => props,
      buildMenu: (items) => items,
      open: (event, items, config) => contextMenus.push({event, items, config}),
      close: () => { closedMenus++; contextMenus.at(-1)?.config.onClose(); }
    }
  };
  global.BdApi = class {
    constructor() { return api; }
    static Webpack = {
      getStore: (name) => stores[name],
      getByStrings: () => (path) => {
        navigated.push(path);
        selected = path.split("/").at(-1);
        dom.window.history.pushState(null, "", path);
      },
      getByKeys: (key) => key === "selectVoiceChannel" ? {selectVoiceChannel: (id) => joined.push(id)} :
        key === "VIEW_CHANNEL" ? {VIEW_CHANNEL: 1024n} : null
    };
  };
  const Plugin = require("../LocalFavorites.plugin.js");
  const plugin = new Plugin();
  plugin.start();
  const open = () => document.getElementById("local-favorites-rail-button").click();
  const add = (channel, menuId = "channel-context") => {
    const menu = {props: {children: []}};
    menus.get(menuId)(menu, {channel});
    assert.equal(menu.props.children.length, 1);
    menu.props.children[0].action();
  };
  return {plugin, dom, data, menus, contextMenus, closedMenus: () => closedMenus,
    channels, stores, voiceStates, notifications, readListeners, listeners, voiceListeners,
    navigated, joined, toasts, add, open, setAccount: (id) => {account = id;}};
}

test("adds and removes channels and DMs independently per account", () => {
  const s = setup();
  s.add(s.channels["10"]);
  s.add(s.channels["11"]);
  s.add(s.channels["12"], "private-channel-context");
  s.open();
  assert.deepEqual(s.plugin.read().map((x) => x.id), ["10", "11", "12"]);
  assert.match(document.querySelector("#local-favorites-page").textContent, /Friend/);
  s.add(s.channels["10"]);
  assert.deepEqual(s.plugin.read().map((x) => x.id), ["11", "12"]);
  s.setAccount("2");
  assert.deepEqual(s.plugin.read(), []);
  s.plugin.onAccountChange();
  assert.equal(document.querySelector("#local-favorites-page"), null);
  s.plugin.stop();
  assert.equal(s.menus.size, 0);
});

test("the speaker icon joins voice without navigating; the channel name opens chat without joining", () => {
  const s = setup();
  s.add(s.channels["11"]);
  s.open();
  let row = document.querySelector(".lf-row");
  const join = row.querySelector(".lf-join");
  assert.ok(join.querySelector("svg"));
  assert.equal(join.getAttribute("aria-label"), "Join voice");
  assert.equal(join.closest(".lf-open"), null);
  assert.equal(row.querySelector(".lf-actions"), null);
  assert.equal(row.textContent.includes("\u266b"), false);
  join.querySelector("path").dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
  assert.deepEqual(s.joined, ["11"]);
  assert.deepEqual(s.navigated, []);
  row.querySelector(".lf-open").click();
  assert.deepEqual(s.navigated, ["/channels/99/11"]);
  assert.ok(document.querySelector("#local-favorites-page"));
  assert.equal(document.querySelector('.lf-open[aria-current="page"]').getAttribute("aria-label"), "Open voice");
  s.plugin.stop();
});

test("unavailable favorites are preserved and remain removable", () => {
  const s = setup();
  s.add(s.channels["10"]);
  s.open();
  delete s.channels["10"];
  s.plugin.render();
  const row = document.querySelector(".lf-row");
  assert.match(row.textContent, /Unavailable channel/);
  assert.equal(row.querySelector("button").disabled, true);
  row.dispatchEvent(new window.MouseEvent("contextmenu", {bubbles: true, cancelable: true}));
  s.contextMenus.at(-1).items.find((item) => item.id === "local-favorites-remove").action();
  assert.deepEqual(s.plugin.read(), []);
  s.plugin.stop();
});

test("rejects malformed saved data instead of overwriting it", () => {
  const s = setup("/channels/99/10");
  s.data.set("favorites-1", {version: 42, items: []});
  const menu = {props: {children: []}};
  s.menus.get("channel-context")(menu, {channel: s.channels["10"]});
  assert.equal(menu.props.children.length, 0);
  assert.deepEqual(s.data.get("favorites-1"), {version: 42, items: []});
  assert.match(s.toasts.at(-1), /unsupported format/);
  s.plugin.stop();
});

test("a menu opened for another account cannot change its favorites", () => {
  const s = setup();
  const menu = {props: {children: []}};
  s.menus.get("user-context")(menu, {user: {id: "44"}});
  s.setAccount("2");
  menu.props.children[0].action();
  assert.equal(s.data.size, 0);
  assert.match(s.toasts.at(-1), /account changed/);
  s.plugin.stop();
});

test("leaves Discord alone when the sidebar cannot be identified", () => {
  const s = setup("/channels/99/10");
  document.querySelector(".panels_test").remove();
  s.open();
  assert.equal(document.querySelector("#local-favorites-page"), null);
  assert.match(s.toasts.at(-1), /sidebar layout is unavailable/);
  s.plugin.stop();
});

test("reorders and cleans up the page", () => {
  const s = setup();
  s.add(s.channels["10"]);
  s.add(s.channels["11"]);
  s.plugin.move(1, -1);
  assert.deepEqual(s.plugin.read().map((x) => x.id), ["11", "10"]);
  s.plugin.stop();
  assert.equal(document.querySelector("#local-favorites-page"), null);
});

test("dedicated rail button opens above the server list without hijacking Home", () => {
  const s = setup("/channels/@me/12");
  const home = document.querySelector(".listItem_test");
  const rail = document.getElementById("local-favorites-rail");
  assert.equal(home.nextElementSibling, rail);
  assert.equal(rail.nextElementSibling.className, "server-list");
  assert.equal(document.querySelector("#local-favorites-page"), null);
  s.open();
  const page = document.querySelector("#local-favorites-page");
  assert.ok(page);
  assert.equal(page.style.left, "72px");
  assert.equal(page.style.top, "32px");
  assert.equal(page.style.width, "248px");
  assert.equal(page.style.height, "668px");
  assert.equal(document.querySelector(".sidebarList_test").hasAttribute("inert"), true);
  assert.equal(document.querySelector(".sidebarList_test").hasAttribute("data-local-favorites-covered"), true);
  assert.equal(document.querySelector("#local-favorites-rail-button").getAttribute("aria-pressed"), "true");
  home.querySelector('[data-list-item-id]').click();
  assert.equal(document.querySelector("#local-favorites-page"), null);
  s.open();
  assert.ok(document.querySelector('[aria-label="Add favorites"]'));
  window.dispatchEvent(new window.PopStateEvent("popstate"));
  assert.ok(document.querySelector("#local-favorites-page"));
  s.plugin.stop();
  assert.equal(document.getElementById("local-favorites-rail"), null);
  assert.equal(document.querySelector(".sidebarList_test").hasAttribute("inert"), false);
  assert.equal(document.querySelector(".sidebarList_test").hasAttribute("data-local-favorites-covered"), false);
  assert.equal(s.listeners.size, 0);
  assert.equal(s.voiceListeners.size, 0);
});

test("restores the button after Discord remounts the server rail", async () => {
  const s = setup("/channels/99/10");
  const old = document.querySelector(".rail");
  const replacement = old.cloneNode(false);
  const home = document.createElement("div");
  home.className = "listItem_new";
  home.innerHTML = '<div data-list-item-id="guildsnav___home"></div>';
  replacement.append(home, document.createElement("div"));
  old.replaceWith(replacement);
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(home.nextElementSibling.id, "local-favorites-rail");
  assert.equal(document.querySelectorAll("#local-favorites-rail").length, 1);
  s.plugin.stop();
});

test("selecting a DM preserves favorites and the existing chat and call controls", () => {
  const s = setup("/channels/99/11");
  const chat = document.querySelector("main");
  const controls = document.querySelector(".panels_test");
  s.add(s.channels["12"]);
  s.open();
  document.querySelector('.lf-row[data-channel-id="12"] .lf-open').click();
  assert.deepEqual(s.navigated, ["/channels/@me/12"]);
  assert.deepEqual(s.joined, []);
  assert.ok(document.querySelector("#local-favorites-page"));
  assert.equal(document.querySelector("main"), chat);
  assert.equal(document.querySelector(".panels_test"), controls);
  assert.equal(controls.hasAttribute("inert"), false);
  s.plugin.stop();
});

test("voice participants render from cached stores and refresh without moving keyboard focus", async () => {
  const s = setup();
  s.add(s.channels["11"]);
  s.voiceStates["11"] = {"44": {userId: "44"}};
  s.open();
  const open = document.querySelector('.lf-open[aria-label="Open voice"]');
  open.focus();
  assert.match(document.querySelector(".lf-participants").textContent, /Friend/);
  delete s.voiceStates["11"];
  for (const listener of s.listeners) listener();
  await new Promise((resolve) => setTimeout(resolve, 70));
  assert.equal(document.querySelector(".lf-participants"), null);
  assert.equal(document.activeElement.getAttribute("aria-label"), "Open voice");
  s.plugin.stop();
});

test("the plus picker adds cached DMs and accessible channels from joined servers", () => {
  const s = setup();
  s.open();
  document.querySelector('[aria-label="Add favorites"]').click();
  document.querySelector('[aria-label="Add Friend"]').click();
  assert.deepEqual(s.plugin.read(), [{id: "12", guildId: null, kind: "dm"}]);
  document.querySelector('[aria-label="Add favorites"]').click();
  document.querySelector('[aria-label="Add general"]').click();
  assert.deepEqual(s.plugin.read().map((item) => item.id), ["12", "10"]);
  s.plugin.stop();
});

test("sidebar remounts during DM navigation preserve the Favorites list", async () => {
  const s = setup();
  s.open();
  const sidebar = document.querySelector(".sidebarList_test");
  const replacement = sidebar.cloneNode(false);
  replacement.className = "privateChannels_test";
  replacement.removeAttribute("inert");
  replacement.getBoundingClientRect = sidebar.getBoundingClientRect;
  sidebar.replaceWith(replacement);
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.ok(document.querySelector("#local-favorites-page"));
  assert.equal(sidebar.hasAttribute("inert"), false);
  assert.equal(replacement.hasAttribute("inert"), true);
  s.plugin.stop();
  assert.equal(replacement.hasAttribute("inert"), false);
});

test("the picker excludes inaccessible channels and rechecks access before adding", () => {
  const s = setup();
  s.open();
  document.querySelector('[aria-label="Add favorites"]').click();
  const stale = document.querySelector('[aria-label="Add general"]');
  s.stores.PermissionStore.can = () => false;
  stale.click();
  assert.deepEqual(s.plugin.read(), []);
  s.plugin.render();
  assert.equal(document.querySelector('[aria-label="Add general"]'), null);
  assert.ok(document.querySelector('[aria-label="Add Friend"]'));
  s.plugin.stop();
});

test("a render failure restores the native sidebar instead of leaving a blank overlay", () => {
  const s = setup();
  s.add(s.channels["10"]);
  s.stores.PermissionStore.can = () => { throw new Error("Permission check failed"); };
  s.open();
  assert.equal(document.querySelector("#local-favorites-page"), null);
  assert.equal(document.querySelector(".sidebarList_test").hasAttribute("inert"), false);
  assert.match(s.toasts.at(-1), /Permission check failed/);
  s.plugin.stop();
});

test("irrelevant store changes do not replace buttons while a user interacts", async () => {
  const s = setup();
  s.add(s.channels["12"]);
  s.open();
  const button = document.querySelector('[aria-label="Open Friend"]');
  for (const listener of s.listeners) listener();
  await new Promise((resolve) => setTimeout(resolve, 70));
  assert.equal(document.querySelector('[aria-label="Open Friend"]'), button);
  s.plugin.stop();
});

test("connected and unavailable voice channels cannot be joined again from their icons", () => {
  const s = setup();
  s.add(s.channels["11"]);
  s.stores.SelectedVoiceChannelStore.getVoiceChannelId = () => "11";
  s.open();
  let join = document.querySelector(".lf-join");
  assert.equal(join.disabled, true);
  assert.equal(join.getAttribute("aria-pressed"), "true");
  join.click();
  assert.deepEqual(s.joined, []);
  s.stores.SelectedVoiceChannelStore.getVoiceChannelId = () => null;
  delete s.channels["11"];
  s.plugin.render();
  join = document.querySelector(".lf-join");
  assert.equal(join.disabled, true);
  join.click();
  assert.deepEqual(s.joined, []);
  s.plugin.stop();
});

test("voice participants show LIVE only for confirmed streaming and update when streams change", async () => {
  const s = setup();
  s.add(s.channels["11"]);
  s.voiceStates["11"] = {
    "44": {userId: "44", selfStream: true},
    "45": {user_id: "45", self_stream: true},
    "46": {userId: "46", selfStream: false},
    "47": {userId: "47"},
    "48": {userId: "48", selfStream: "true"}
  };
  s.open();
  const streaming = () => [...document.querySelectorAll(".lf-participant")].map((row) => !!row.querySelector(".lf-live"));
  assert.deepEqual(streaming(), [true, true, false, false, false]);
  assert.equal(document.querySelector(".lf-live").getAttribute("aria-label"), "Friend is streaming");
  s.voiceStates["11"]["44"].selfStream = false;
  s.voiceStates["11"]["46"].selfStream = true;
  assert.ok(s.voiceListeners.size > 0);
  for (const listener of s.voiceListeners) listener();
  await new Promise((resolve) => setTimeout(resolve, 70));
  assert.deepEqual(streaming(), [false, true, true, false, false]);
  assert.deepEqual(s.joined, []);
  s.plugin.stop();
  assert.equal(s.voiceListeners.size, 0);
});

test("speaker clicks recheck account and channel access before joining", () => {
  const s = setup();
  s.add(s.channels["11"]);
  s.open();
  const join = document.querySelector(".lf-join");
  s.stores.PermissionStore.can = () => false;
  join.click();
  assert.deepEqual(s.joined, []);
  assert.match(s.toasts.at(-1), /no longer available/);
  s.stores.PermissionStore.can = () => true;
  s.setAccount("2");
  join.click();
  assert.deepEqual(s.joined, []);
  assert.match(s.toasts.at(-1), /account changed/);
  s.plugin.stop();
});

function dragEvent(target, type, clientY = -1) {
  const event = new window.Event(type, {bubbles: true, cancelable: true});
  Object.defineProperties(event, {
    dataTransfer: {value: {setData() {}, effectAllowed: "", dropEffect: ""}},
    clientY: {value: clientY}
  });
  target.dispatchEvent(event);
  return event;
}

function drag(source, target, after = false) {
  dragEvent(source, "dragstart");
  dragEvent(target, "dragover", after ? 1 : -1);
  dragEvent(target, "drop", after ? 1 : -1);
  dragEvent(source, "dragend");
}

test("groups mixed text and voice favorites by server while keeping DMs separate", () => {
  const s = setup();
  for (const id of ["10", "20", "12", "11", "21", "14"]) s.add(s.channels[id]);
  const saved = structuredClone(s.plugin.read());
  s.open();
  const groups = [...document.querySelectorAll(".lf-group")];
  assert.deepEqual(groups.map((group) => group.querySelector("h2").textContent), ["Server", "Other server", "Direct messages"]);
  assert.deepEqual(groups.map((group) => [...group.querySelectorAll(".lf-row")].map((row) => row.dataset.channelId)),
    [["10", "11"], ["20", "21"], ["12", "14"]]);
  assert.deepEqual(s.plugin.read(), saved);
  s.plugin.stop();
});

test("rows drag before or after other channel types at any time and persist without navigation or joining", () => {
  const s = setup();
  for (const id of ["10", "11", "13"]) s.add(s.channels[id]);
  s.open();
  const row = (id) => document.querySelector(`.lf-row[data-channel-id="${id}"]`);
  assert.equal(document.querySelector('[aria-label="Manage favorites"]'), null);
  assert.equal(row("11").draggable, true);
  drag(row("11"), row("10"));
  assert.deepEqual(s.plugin.read().map((item) => item.id), ["11", "10", "13"]);
  drag(row("11"), row("13"), true);
  assert.deepEqual(s.plugin.read().map((item) => item.id), ["10", "13", "11"]);
  s.plugin.close();
  s.open();
  assert.deepEqual([...document.querySelectorAll(".lf-row")].map((row) => row.dataset.channelId), ["10", "13", "11"]);
  assert.deepEqual(s.joined, []);
  assert.deepEqual(s.navigated, []);
  s.plugin.stop();
});

test("dragging group headings or moving across groups keeps server membership intact", () => {
  const s = setup();
  for (const id of ["10", "11", "20", "21", "12", "14"]) s.add(s.channels[id]);
  s.open();
  const section = (id) => document.querySelector(`.lf-group[data-group-id="${id}"]`);
  drag(section("98").querySelector("h2"), section("99"));
  assert.deepEqual(s.plugin.read().map((item) => item.id), ["20", "21", "10", "11", "12", "14"]);
  drag(document.querySelector('.lf-row[data-channel-id="10"]'), document.querySelector('.lf-row[data-channel-id="20"]'));
  assert.deepEqual(s.plugin.read().map((item) => item.id), ["10", "11", "20", "21", "12", "14"]);
  assert.deepEqual([...section("99").querySelectorAll(".lf-row")].map((row) => row.dataset.channelId), ["10", "11"]);
  drag(document.querySelector('.lf-row[data-channel-id="14"]'), document.querySelector('.lf-row[data-channel-id="12"]'));
  assert.deepEqual(s.plugin.read().filter((item) => item.kind === "dm").map((item) => item.id), ["14", "12"]);
  s.plugin.stop();
});

test("store updates do not replace rows during a drag and cancelled drags do not save", async () => {
  const s = setup();
  s.add(s.channels["11"]);
  s.open();
  const row = document.querySelector(".lf-row");
  const before = structuredClone(s.plugin.read());
  dragEvent(row, "dragstart");
  s.voiceStates["11"] = {"44": {userId: "44", selfStream: true}};
  for (const listener of s.voiceListeners) listener();
  await new Promise((resolve) => setTimeout(resolve, 70));
  assert.equal(document.querySelector(".lf-row"), row);
  assert.equal(document.querySelector(".lf-live"), null);
  dragEvent(row, "dragend");
  assert.ok(document.querySelector(".lf-live"));
  assert.deepEqual(s.plugin.read(), before);
  assert.equal(s.plugin.dragging, null);
  s.plugin.stop();
});

test("drops reject other accounts and external drags without changing favorites", () => {
  const s = setup();
  s.add(s.channels["10"]);
  s.add(s.channels["11"]);
  s.open();
  const rows = document.querySelectorAll(".lf-row");
  assert.equal(dragEvent(rows[1], "drop").defaultPrevented, false);
  dragEvent(rows[0], "dragstart");
  s.setAccount("2");
  dragEvent(rows[1], "drop");
  assert.deepEqual(s.plugin.read(), []);
  s.setAccount("1");
  assert.deepEqual(s.plugin.read().map((item) => item.id), ["10", "11"]);
  assert.match(s.toasts.at(-1), /account changed/);
  s.plugin.stop();
});

test("Alt+Arrow keys reorder rows and server groups without entering Manage mode", () => {
  const s = setup();
  for (const id of ["10", "11", "20"]) s.add(s.channels[id]);
  s.open();
  document.querySelector('[aria-label="Open voice"]').dispatchEvent(new window.KeyboardEvent("keydown", {
    key: "ArrowUp", altKey: true, bubbles: true, cancelable: true
  }));
  assert.deepEqual(s.plugin.read().map((item) => item.id), ["11", "10", "20"]);
  document.querySelector('.lf-group[data-group-id="98"] h2').dispatchEvent(new window.KeyboardEvent("keydown", {
    key: "ArrowUp", altKey: true, bubbles: true, cancelable: true
  }));
  assert.deepEqual(s.plugin.read().map((item) => item.id), ["20", "11", "10"]);
  s.plugin.stop();
});

test("drop indicators mark group boundaries for cross-group drags and clean up on close", () => {
  const s = setup();
  for (const id of ["10", "11", "20"]) s.add(s.channels[id]);
  s.open();
  const row = document.querySelector('.lf-row[data-channel-id="10"]');
  const target = document.querySelector('.lf-row[data-channel-id="20"]');
  dragEvent(row, "dragstart");
  dragEvent(target, "dragover");
  assert.equal(document.querySelector(".lf-drop-before"), target.closest(".lf-group"));
  const saved = structuredClone(s.plugin.read());
  s.plugin.close();
  assert.equal(s.plugin.dragging, null);
  assert.deepEqual(s.plugin.read(), saved);
  s.open();
  assert.equal(document.querySelector(".lf-dragging, .lf-drop-before, .lf-drop-after"), null);
  s.plugin.stop();
});

test("voice participants cannot start a channel drag and drops use the latest saved items", () => {
  const s = setup();
  for (const id of ["10", "11"]) s.add(s.channels[id]);
  s.voiceStates["11"] = {"44": {userId: "44"}};
  s.open();
  assert.equal(dragEvent(document.querySelector(".lf-participant"), "dragstart").defaultPrevented, true);
  assert.equal(s.plugin.dragging, null);
  dragEvent(document.querySelector('.lf-row[data-channel-id="11"]'), "dragstart");
  s.add(s.channels["13"]);
  dragEvent(document.querySelector('.lf-row[data-channel-id="10"]'), "drop");
  assert.deepEqual(s.plugin.read().map((item) => item.id), ["11", "10", "13"]);
  s.plugin.stop();
});

test("right-click manages text, voice, and DM favorites without opening chat or joining voice", () => {
  const s = setup();
  for (const id of ["10", "11", "12"]) s.add(s.channels[id]);
  s.open();
  assert.equal(document.querySelector('[aria-label="Manage favorites"], .lf-actions'), null);
  for (const id of ["10", "11", "12"]) {
    const row = document.querySelector(`.lf-row[data-channel-id="${id}"]`);
    const event = new window.MouseEvent("contextmenu", {bubbles: true, cancelable: true});
    row.querySelector(".lf-open").dispatchEvent(event);
    assert.equal(event.defaultPrevented, true);
    s.contextMenus.at(-1).items.find((item) => item.id === "local-favorites-remove").action();
    assert.equal(s.plugin.read().some((item) => item.id === id), false);
  }
  assert.deepEqual(s.joined, []);
  assert.deepEqual(s.navigated, []);
  s.plugin.close();
  s.open();
  assert.equal(document.querySelector(".lf-row"), null);
  s.plugin.stop();
});

test("context-menu movement respects server groups and uses current saved positions", () => {
  const s = setup();
  for (const id of ["10", "20", "11", "13", "12"]) s.add(s.channels[id]);
  s.open();
  const menu = (id) => {
    document.querySelector(`.lf-row[data-channel-id="${id}"]`).dispatchEvent(
      new window.MouseEvent("contextmenu", {bubbles: true}));
    return s.contextMenus.at(-1).items;
  };
  assert.equal(menu("10").find((item) => item.id === "local-favorites-move-up").disabled, true);
  assert.equal(menu("12").filter((item) => item.id?.startsWith("local-favorites-move-")).every((item) => item.disabled), true);
  const up = menu("13").find((item) => item.id === "local-favorites-move-up");
  s.plugin.move(4, -1);
  s.plugin.move(3, -1);
  up.action();
  assert.deepEqual(s.plugin.read().filter((item) => item.guildId === "99").map((item) => item.id), ["13", "10", "11"]);
  assert.equal(s.plugin.read().find((item) => item.id === "20").guildId, "98");
  s.plugin.stop();
});

test("keyboard shortcuts open a favorite menu, including on an unavailable row", () => {
  const s = setup();
  s.add(s.channels["10"]);
  s.open();
  document.querySelector(".lf-open").dispatchEvent(new window.KeyboardEvent("keydown", {
    key: "F10", shiftKey: true, bubbles: true, cancelable: true
  }));
  assert.equal(s.contextMenus.length, 1);
  delete s.channels["10"];
  s.plugin.render();
  document.querySelector(".lf-row").dispatchEvent(new window.KeyboardEvent("keydown", {
    key: "ContextMenu", bubbles: true, cancelable: true
  }));
  assert.equal(s.contextMenus.length, 2);
  s.contextMenus.at(-1).items.find((item) => item.id === "local-favorites-remove").action();
  assert.deepEqual(s.plugin.read(), []);
  s.plugin.stop();
});

test("stale favorite menu actions cannot modify another account or run after disabling", () => {
  const s = setup();
  s.add(s.channels["10"]);
  s.open();
  document.querySelector(".lf-row").dispatchEvent(new window.MouseEvent("contextmenu", {bubbles: true}));
  const remove = s.contextMenus.at(-1).items.find((item) => item.id === "local-favorites-remove").action;
  s.setAccount("2");
  remove();
  assert.deepEqual(s.plugin.read(), []);
  assert.match(s.toasts.at(-1), /account changed/);
  s.setAccount("1");
  s.plugin.stop();
  assert.equal(s.closedMenus(), 1);
  remove();
  assert.deepEqual(s.plugin.read().map((item) => item.id), ["10"]);
});

test("text, voice chat, and DM favorites show unread and counted notification badges", () => {
  const s = setup();
  for (const id of ["10", "11", "12", "13"]) s.add(s.channels[id]);
  s.notifications["10"] = {unread: true};
  s.notifications["11"] = {unread: true, mentions: 2};
  s.notifications["12"] = {mentions: 123};
  s.open();
  const row = (id) => document.querySelector(`.lf-row[data-channel-id="${id}"]`);
  assert.ok(row("10").querySelector(".lf-unread-dot"));
  assert.equal(row("11").querySelector(".lf-badge").textContent, "2");
  assert.equal(row("12").querySelector(".lf-badge").textContent, "99+");
  assert.match(row("12").querySelector(".lf-badge").getAttribute("aria-label"), /123 unread notifications/);
  assert.equal(row("12").querySelector(".lf-open").getAttribute("aria-describedby"),
    row("12").querySelector(".lf-badge").id);
  assert.equal(row("13").querySelector(".lf-badge"), null);
  assert.deepEqual(s.navigated, []);
  assert.deepEqual(s.joined, []);
  s.plugin.stop();
});

test("read-state events update and clear badges while preserving focus and favorites", async () => {
  const s = setup();
  s.add(s.channels["10"]);
  s.open();
  const saved = structuredClone(s.plugin.read());
  document.querySelector(".lf-open").focus();
  s.notifications["10"] = {unread: true, mentions: 1};
  for (const listener of s.readListeners) listener();
  await new Promise((resolve) => setTimeout(resolve, 70));
  assert.equal(document.querySelector(".lf-badge").textContent, "1");
  assert.equal(document.activeElement.getAttribute("aria-label"), "Open general");
  s.notifications["10"] = {};
  for (const listener of s.readListeners) listener();
  await new Promise((resolve) => setTimeout(resolve, 70));
  assert.equal(document.querySelector(".lf-badge, .lf-unread"), null);
  assert.equal(document.querySelector(".lf-open").hasAttribute("aria-describedby"), false);
  assert.deepEqual(s.plugin.read(), saved);
  s.plugin.stop();
  assert.equal(s.readListeners.size, 0);
});

test("unavailable favorites and invalid counts do not show fabricated notifications", () => {
  const s = setup();
  for (const id of ["10", "11", "12", "13", "14", "20"]) s.add(s.channels[id]);
  for (const [id, mentions] of [["10", -1], ["11", NaN], ["12", "4"], ["13", 1.5], ["14", Infinity]]) {
    s.notifications[id] = {mentions};
  }
  s.notifications["20"] = {mentions: 5, unread: true};
  delete s.channels["20"];
  s.open();
  assert.equal(document.querySelector(".lf-badge"), null);
  s.plugin.readStates = null;
  s.plugin.render();
  assert.ok(document.querySelector(".lf-row"));
  s.plugin.stop();
});

test("read-state changes during dragging are applied after drag ends", async () => {
  const s = setup();
  s.add(s.channels["12"]);
  s.open();
  const row = document.querySelector(".lf-row");
  dragEvent(row, "dragstart");
  s.notifications["12"] = {unread: true, mentions: 3};
  for (const listener of s.readListeners) listener();
  await new Promise((resolve) => setTimeout(resolve, 70));
  assert.equal(document.querySelector(".lf-row"), row);
  assert.equal(document.querySelector(".lf-badge"), null);
  dragEvent(row, "dragend");
  assert.equal(document.querySelector(".lf-badge").textContent, "3");
  s.plugin.stop();
});
