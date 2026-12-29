#!/bin/sh
# Baut das Testspiel. Braucht: sudo apt install gcc-arm-none-eabi
set -e
cd "$(dirname "$0")"
arm-none-eabi-gcc -mcpu=arm7tdmi -mthumb -mthumb-interwork -O2 -Wall -Wno-misleading-indentation -ffreestanding -fno-toplevel-reorder \
  -nostdlib -T gba.ld start.s main.c -lgcc -o /tmp/sternenfang.elf
arm-none-eabi-objcopy -O binary /tmp/sternenfang.elf ../../public/testspiele/sternenfang.gba
