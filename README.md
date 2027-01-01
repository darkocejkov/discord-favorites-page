# Discord Favorites Page
this is a FREE 100% FREE NO PAYWALL favorites page. not paywalled behind nitro. 
fuck nitro, this is what some tokens and inspiration can do.


Discord Favorites Page is an experimental BetterDiscord plugin that stores shortcuts
to accessible text channels, voice channels, and DMs on this device. It is
separate from Discord's built-in Favorites and does not unlock or sync it.
The plugin appears as **LocalFavorites** in BetterDiscord to preserve existing
installations and saved favorites.

![Demo of the Favorites sidebar with channels, voice participants, DMs, and notification badges](assets/screenshot.png)

*Demo rendered with fictional users and messages.*

## Installation

Download [`LocalFavorites.plugin.js`](https://github.com/darkocejkov/discord-favorites-page/raw/refs/heads/main/LocalFavorites.plugin.js)
and place it in your BetterDiscord plugins folder. On Windows, this is
`%APPDATA%\BetterDiscord\plugins`. Enable **LocalFavorites** in BetterDiscord's
plugin settings.

## Usage

Right-click a channel or DM and choose **Add to local favorites**. Select
the **Local favorites** star above the server list to open the Favorites sidebar.
It replaces the channel-list column only. Selecting a DM or channel opens
Discord's native conversation on the right, while Favorites stays on the left.
Your current voice call and Discord's bottom-left controls are left intact.

Use **+** to search cached accessible channels from joined servers and cached
DMs. If a conversation is not cached, open it in Discord and use its context
menu. Voice favorites show cached participants, with a **LIVE** badge for
confirmed screen sharing. Click the **speaker icon** to join voice; click the
channel name to open its chat without joining. The speaker turns green when
connected. No automatic join occurs.

Favorites show an unread dot or a numbered mention/DM-notification badge from
Discord's read-state store. Counts above 99 display as **99+**; the tooltip and
accessible description retain the full count. Badges update when messages arrive
or Discord marks a conversation read, including voice-channel chats. The plugin
does not mark messages read itself or change notification settings.

Voice and text favorites from the same server appear together under its name.
DMs have their own **Direct messages** group. Drag a row to reorder favorites
within a group at any time. Drag a group heading to
reorder whole groups. Dropping a row into another group moves its entire group,
so a server's channels never get split apart or reassigned. The drop line shows
the insertion position. Focus a row's button or a group heading and press
**Alt+Up/Down** for keyboard reordering. Changes are saved locally.

Right-click a favorite row for **Move up**, **Move down**, or **Remove from favorites**.
These actions also work for unavailable favorites. Focus a row or its button and
press **Shift+F10** or the **Menu** key to open the same menu with the keyboard.
The **Close favorites** button or choosing a server restores the
normal sidebar.

The plugin uses the installed theme's CSS variables. The server-rail placement,
page layout and context menus depend on Discord internals. If the sidebar
layout cannot be identified, the plugin leaves it unchanged and displays an
error.
Server favorites require Discord's channel-permission store to be available;
an unknown permission state is not treated as permission to show a channel.

Favorites are stored per account in BetterDiscord's local plugin data, without
encryption. Disabling the plugin leaves that data intact. No message content is
stored. Discord and BetterDiscord updates may break the integration.

## Development

Run `npm install` and `npm run check`. The installable file is
`LocalFavorites.plugin.js`; no build step is required.

Client modifications are unsupported by Discord and may carry account or
compatibility risk.
