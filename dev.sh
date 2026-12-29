#!/bin/zsh
cd "/Users/admin/Desktop/demo 1" || exit 1
export PATH="/Users/admin/Desktop/demo 1/.toolchain/node/bin:$PATH"
npm run dev -- --hostname localhost --port 3000
