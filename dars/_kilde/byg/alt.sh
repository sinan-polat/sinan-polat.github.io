#!/bin/bash
# Hele byggerækkefølgen. Stop ved første fejl.
set -e
cd /home/claude/dars-src
python3 build.py > /tmp/byg.txt 2>&1 || { tail -20 /tmp/byg.txt; exit 1; }
grep "ULIGE\|FEJL\|REGEL\|kort [0-9]" /tmp/byg.txt || true
python3 drill.py > /tmp/drill.txt 2>&1 || { tail -20 /tmp/drill.txt; exit 1; }
cd /home/claude/work && python3 kildesider.py > /tmp/sider.txt 2>&1; grep "^FEJL\|findes ikke" /tmp/sider.txt || true
cd /home/claude/dars-src && python3 kildefil.py | tail -2
python3 udgiv.py
