ENTRY(_start)
MEMORY { rom : ORIGIN = 0x08000000, LENGTH = 32M
         ram : ORIGIN = 0x03000000, LENGTH = 31K }
SECTIONS {
  .text : { KEEP(*(.init)) *(.text*) KEEP(*(.sram_id)) *(.rodata*) . = ALIGN(4); } > rom
  _data_rom = LOADADDR(.data);
  .data : { _data_start = .; *(.data*) . = ALIGN(4); _data_end = .; } > ram AT > rom
  .bss (NOLOAD) : { _bss_start = .; *(.bss*) *(COMMON) . = ALIGN(4); _bss_end = .; } > ram
  /DISCARD/ : { *(.ARM*) *(.comment) *(.note*) }
}
