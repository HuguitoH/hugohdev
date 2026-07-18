# tui/

Go + Wish + Bubble Tea TUI for `ssh hugo.dev`.

**Status:** Planned

## Stack

- **Go** — compiled binary, no runtime dependencies
- **Wish** — SSH server framework (charm.sh)
- **Bubble Tea** — TUI framework (Elm architecture)

## Goal

A real SSH server that engineers can connect to:

```bash
ssh hugo.dev
```

The TUI will present the same portfolio data (projects, experience, contact) in a
terminal-native interface, served by the same API backend.

## References

- [Wish](https://github.com/charmbracelet/wish)
- [Bubble Tea](https://github.com/charmbracelet/bubbletea)
