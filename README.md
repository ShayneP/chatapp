# TCP Chat (Node)

This fun app lets you chat with your friends over a local network. Run the
server, then connect as many clients as you like — messages typed in any client
are broadcast to all the others.

## Running

```sh
npm run server     # starts the server on localhost:8080
npm run client     # in a separate terminal; run several to simulate a room
```

Type a line and press Enter to send. Open three or four client terminals to see
how it behaves with a real "room" of users.

---

## User-reported bugs (symptoms to investigate)

> Real-sounding reports from "users." Each maps to one or more concrete defects
> in the code. Reproduce first, then explain *why*.

- **The whole server crashes when someone disconnects.** One person's laptop went
  to sleep / they force-quit the client, and the *entire* server died with a
  stack trace — kicking everyone off. *(Try: connect two clients, `kill -9` one,
  then send from the other.)*
- **The client crashes with a stack trace if the server isn't running.** Expected
  a friendly "couldn't connect" message instead.
- **It says "Connected" even when it isn't.** The client prints "Connected to TCP
  Chat Server" immediately, before any connection is actually established.
- **I see my own messages echoed back** as incoming `New Message!` lines.
- **Long messages arrive split in half, or two quick messages get glued
  together.** Looks like there's no notion of a "message" — the client just
  prints whatever bytes show up. *(Try: paste a very long line, or fire two short
  messages back-to-back.)*
- **When one client disconnects, the next message from anyone else doesn't reach
  the remaining clients.** Smells like a stale-connection issue on the server.
- **The server seems to leak.** After a long session with people coming and
  going, it's holding far more connections than are actually online.
- **If the server dies, clients don't notice.** No "disconnected" message — the
  prompt just sits there, and the next thing I type throws.
- **Can't connect from another machine on the LAN.** The README says "over a
  local network", but a peer on the same Wi-Fi gets `Connection refused`.
- **No way to point the client at a different host/port** without editing source.
- **Incoming messages clobber what I'm typing.** A message arriving mid-typing
  mangles my input line and I have to guess what I'd written.
- **The `New Message!` prefix on every line is noisy**, and **there's no way to
  tell who sent what** — everyone is anonymous.
- **Ctrl-C on the server doesn't shut down cleanly** — connected clients aren't
  notified.
- **A misbehaving client can hurt everyone** — there's no limit on message size or
  rate, and no filtering of control characters.

---

## How to approach it

1. **Reproduce before fixing.** Run a server and 3–4 clients in separate
   terminals. Most bugs only show up with multiple clients and with
   disconnects/abrupt exits (`Ctrl-C`, `kill -9`, closing a terminal).
2. **Where to look first:**
   - `src/server/index.js` — what happens to the `clients` array when a socket
     closes or errors? Who handles a socket `'error'` event? What does
     `client.write()` do to a socket that's already gone?
   - Think about **what a `'data'` event actually delivers** over TCP.
   - `src/client/index.js` — what guarantees that "Connected" is true? What
     happens on `ECONNREFUSED`? On server death?
3. **Useful background:** in Node, an unhandled `'error'` event on a stream is
   *thrown* and crashes the process. TCP is a byte stream — one `write` does not
   equal one `'data'` event.
4. **Fixing:** prioritize the crashes and data-loss bugs (error handling,
   client cleanup, framing) before the polish (prefix, usernames, redraw).
   Discuss trade-offs out loud — e.g. newline framing vs length-prefix framing,
   echo-to-self as a product choice vs a bug.

## Wishlist (out of scope unless time permits)

- [ ] Usernames
- [ ] Timestamps on messages
- [ ] Authentication / TLS
